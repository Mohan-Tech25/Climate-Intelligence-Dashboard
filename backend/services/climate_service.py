"""
services/climate_service.py
----------------------------
All interaction with the Open-Meteo API lives here, isolated from Flask
routing concerns. This is the "service layer" in a classic layered
architecture (routes -> services -> external APIs), which is what makes
the codebase testable: you can unit-test `ClimateService` with mocked
HTTP calls without ever spinning up Flask.

Design notes:
- A tiny in-memory TTL cache avoids re-hitting Open-Meteo on every
  auto-refresh tick across multiple connected clients.
- Derived metrics (heat index, "feels like", severity) are computed here
  so the frontend stays a pure presentation layer.
"""

import time
import requests
from datetime import datetime, timezone

from config import config
from utils.logger import get_logger

logger = get_logger(__name__)


class _TTLCache:
    """Minimal thread-naive TTL cache. Good enough for a single Flask
    worker process; swap for Redis if horizontally scaling."""

    def __init__(self, ttl_seconds: int):
        self.ttl = ttl_seconds
        self._store: dict[str, tuple[float, dict]] = {}

    def get(self, key: str):
        entry = self._store.get(key)
        if not entry:
            return None
        expires_at, value = entry
        if time.time() > expires_at:
            del self._store[key]
            return None
        return value

    def set(self, key: str, value: dict):
        self._store[key] = (time.time() + self.ttl, value)


class ClimateServiceError(Exception):
    """Raised when upstream data cannot be retrieved or parsed."""


class ClimateService:
    def __init__(self):
        self._cache = _TTLCache(config.CACHE_TTL_SECONDS)

    # ---------------------------------------------------------------
    # Public API
    # ---------------------------------------------------------------

    def get_live_snapshot(self, lat: float, lon: float, label: str = "current") -> dict:
        """Fetch current weather + air quality (CO2) for a single point."""
        cache_key = f"live:{lat}:{lon}"
        cached = self._cache.get(cache_key)
        if cached:
            return {**cached, "_cached": True}

        weather = self._fetch_weather(lat, lon)
        air_quality = self._fetch_air_quality(lat, lon)

        snapshot = self._build_snapshot(label, lat, lon, weather, air_quality)
        self._cache.set(cache_key, snapshot)
        return {**snapshot, "_cached": False}

    def get_cities_snapshot(self) -> list[dict]:
        """Fetch live data for every tracked city."""
        results = []
        for city in config.CITIES:
            try:
                snap = self.get_live_snapshot(city["lat"], city["lon"], label=city["name"])
                snap["country"] = city["country"]
                results.append(snap)
            except ClimateServiceError as exc:
                logger.warning("Failed to fetch city %s: %s", city["name"], exc)
                results.append({
                    "location": city["name"],
                    "country": city["country"],
                    "error": str(exc),
                })
        return results

    def get_statistics(self, cities_data: list[dict]) -> dict:
        """Aggregate stats across all cities: highs, lows, averages."""
        valid = [c for c in cities_data if "temperature" in c]
        if not valid:
            raise ClimateServiceError("No valid city data available for statistics")

        temps = [c["temperature"] for c in valid]
        humidity = [c["humidity"] for c in valid]
        winds = [c["wind_speed"] for c in valid]
        co2_values = [c["co2"] for c in valid if c.get("co2") is not None]

        highest = max(valid, key=lambda c: c["temperature"])
        lowest = min(valid, key=lambda c: c["temperature"])

        return {
            "average_temperature": round(sum(temps) / len(temps), 1),
            "highest_temperature": {"value": highest["temperature"], "city": highest["location"]},
            "lowest_temperature": {"value": lowest["temperature"], "city": lowest["location"]},
            "average_humidity": round(sum(humidity) / len(humidity), 1),
            "average_wind_speed": round(sum(winds) / len(winds), 1),
            "average_co2": round(sum(co2_values) / len(co2_values), 1) if co2_values else None,
            "cities_tracked": len(valid),
        }

    def get_summary(self, cities_data: list[dict], stats: dict) -> dict:
        """A compact, dashboard-header-friendly summary."""
        return {
            "average_temperature": stats["average_temperature"],
            "highest_temperature": stats["highest_temperature"],
            "lowest_temperature": stats["lowest_temperature"],
            "average_humidity": stats["average_humidity"],
            "average_wind_speed": stats["average_wind_speed"],
            "average_co2": stats["average_co2"],
            "cities_tracked": stats["cities_tracked"],
            "last_updated": datetime.now(timezone.utc).isoformat(),
        }

    # ---------------------------------------------------------------
    # Internal helpers
    # ---------------------------------------------------------------

    def _fetch_weather(self, lat: float, lon: float) -> dict:
        params = {
            "latitude": lat,
            "longitude": lon,
            "current": "temperature_2m,relative_humidity_2m,apparent_temperature,"
                       "precipitation,wind_speed_10m,weather_code",
            "timezone": "auto",
        }
        try:
            resp = requests.get(config.OPEN_METEO_BASE_URL, params=params, timeout=10)
            resp.raise_for_status()
            return resp.json()
        except requests.RequestException as exc:
            logger.error("Open-Meteo weather request failed: %s", exc)
            raise ClimateServiceError(f"Weather upstream error: {exc}") from exc

    def _fetch_air_quality(self, lat: float, lon: float) -> dict | None:
        params = {
            "latitude": lat,
            "longitude": lon,
            "current": "carbon_dioxide",
        }
        try:
            resp = requests.get(config.OPEN_METEO_AIR_QUALITY_URL, params=params, timeout=10)
            resp.raise_for_status()
            return resp.json()
        except requests.RequestException as exc:
            # CO2 is a "nice to have" -- don't fail the whole request over it.
            logger.warning("Open-Meteo air quality request failed: %s", exc)
            return None

    def _build_snapshot(self, label: str, lat: float, lon: float, weather: dict, air_quality: dict | None) -> dict:
        current = weather.get("current", {})
        temperature = current.get("temperature_2m")
        humidity = current.get("relative_humidity_2m")
        wind_speed = current.get("wind_speed_10m")
        precipitation = current.get("precipitation")
        apparent_temp = current.get("apparent_temperature")
        weather_code = current.get("weather_code")

        co2 = None
        if air_quality:
            co2 = air_quality.get("current", {}).get("carbon_dioxide")

        heat_index = self._calculate_heat_index(temperature, humidity)

        return {
            "location": label,
            "latitude": lat,
            "longitude": lon,
            "temperature": temperature,
            "humidity": humidity,
            "wind_speed": wind_speed,
            "precipitation": precipitation,
            "feels_like": apparent_temp,
            "heat_index": heat_index,
            "co2": co2,
            "weather_status": self._weather_code_to_status(weather_code),
            "weather_code": weather_code,
            "timestamp": weather.get("current", {}).get("time"),
        }

    @staticmethod
    def _calculate_heat_index(temp_c: float | None, humidity: float | None) -> float | None:
        """NOAA-style heat index approximation (Celsius in/out)."""
        if temp_c is None or humidity is None:
            return None
        # Convert to Fahrenheit for the classic Rothfusz regression
        t = temp_c * 9 / 5 + 32
        r = humidity

        if t < 80:
            hi_f = t
        else:
            hi_f = (
                -42.379 + 2.04901523 * t + 10.14333127 * r
                - 0.22475541 * t * r - 0.00683783 * t * t
                - 0.05481717 * r * r + 0.00122874 * t * t * r
                + 0.00085282 * t * r * r - 0.00000199 * t * t * r * r
            )
        hi_c = (hi_f - 32) * 5 / 9
        return round(hi_c, 1)

    @staticmethod
    def _weather_code_to_status(code: int | None) -> str:
        """Maps WMO weather codes (used by Open-Meteo) to a human label."""
        if code is None:
            return "Unknown"
        mapping = {
            0: "Clear Sky", 1: "Mainly Clear", 2: "Partly Cloudy", 3: "Overcast",
            45: "Fog", 48: "Depositing Rime Fog",
            51: "Light Drizzle", 53: "Moderate Drizzle", 55: "Dense Drizzle",
            61: "Slight Rain", 63: "Moderate Rain", 65: "Heavy Rain",
            71: "Slight Snow", 73: "Moderate Snow", 75: "Heavy Snow",
            80: "Rain Showers", 81: "Moderate Showers", 82: "Violent Showers",
            95: "Thunderstorm", 96: "Thunderstorm w/ Hail", 99: "Severe Thunderstorm",
        }
        return mapping.get(code, "Variable Conditions")


climate_service = ClimateService()
