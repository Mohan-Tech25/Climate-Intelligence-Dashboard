"""
services/ai_insights_service.py
--------------------------------
Generates the "AI Insights" panel. Deliberately implemented as an
explainable rule-engine rather than a black-box call, for two reasons:
1) It requires zero external AI API key, so the project runs anywhere.
2) Rule-based reasoning over live data is exactly the kind of "insight
   generation" backend interviewers ask you to design -- clear inputs,
   clear thresholds, clear outputs. It's easy to swap in a real LLM
   call later (see the `generate_llm_insights` stub) without touching
   the route or frontend contract.
"""

from utils.logger import get_logger

logger = get_logger(__name__)

# Thresholds are intentionally named constants -- no magic numbers.
HIGH_TEMP_DEVIATION_C = 4.0
HIGH_HUMIDITY_PCT = 75
STRONG_WIND_KMH = 35
HIGH_APPARENT_TEMP_C = 38
HEAVY_PRECIPITATION_MM = 5


class AIInsightsService:

    def generate_insights(self, cities_data: list[dict], stats: dict) -> list[dict]:
        insights = []
        valid_cities = [c for c in cities_data if "temperature" in c]
        avg_temp = stats.get("average_temperature")

        for city in valid_cities:
            insights.extend(self._insights_for_city(city, avg_temp))

        if not insights:
            insights.append({
                "city": "Global",
                "message": "All tracked cities are currently within normal climate ranges.",
                "severity": "info",
                "trend": "stable",
                "recommendation": "No action needed. Continue routine monitoring.",
            })

        return insights

    def _insights_for_city(self, city: dict, avg_temp: float | None) -> list[dict]:
        out = []
        name = city["location"]
        temp = city.get("temperature")
        humidity = city.get("humidity")
        wind = city.get("wind_speed")
        apparent = city.get("feels_like")
        precip = city.get("precipitation")

        if temp is not None and avg_temp is not None and (temp - avg_temp) >= HIGH_TEMP_DEVIATION_C:
            out.append({
                "city": name,
                "message": f"{name} temperature is significantly above the global average "
                           f"({temp}°C vs {avg_temp}°C).",
                "severity": "warning",
                "trend": "rising",
                "recommendation": "Monitor for heat-related risk; consider cooling advisories.",
            })

        if humidity is not None and humidity >= HIGH_HUMIDITY_PCT:
            out.append({
                "city": name,
                "message": f"Humidity in {name} is elevated at {humidity}%.",
                "severity": "info",
                "trend": "rising",
                "recommendation": "Expect muggy conditions; air quality may feel heavier.",
            })

        if wind is not None and wind >= STRONG_WIND_KMH:
            out.append({
                "city": name,
                "message": f"Strong winds detected in {name} at {wind} km/h.",
                "severity": "warning",
                "trend": "volatile",
                "recommendation": "Secure loose outdoor structures; flight delays possible.",
            })

        if apparent is not None and apparent >= HIGH_APPARENT_TEMP_C:
            out.append({
                "city": name,
                "message": f"{name} has a high apparent (\"feels like\") temperature of {apparent}°C.",
                "severity": "critical",
                "trend": "rising",
                "recommendation": "Limit prolonged outdoor exposure during peak hours.",
            })

        if precip is not None and precip >= HEAVY_PRECIPITATION_MM:
            out.append({
                "city": name,
                "message": f"{name} is experiencing heavy precipitation ({precip} mm).",
                "severity": "warning",
                "trend": "active",
                "recommendation": "Monitor local flood advisories.",
            })

        return out

    def generate_llm_insights(self, cities_data: list[dict]):
        """
        Stub for swapping in a real LLM-generated insights call
        (e.g. the Anthropic API) later without changing the route
        contract. Left intentionally unimplemented -- the project
        spec requires zero required API keys to run out of the box.
        """
        raise NotImplementedError(
            "Wire this up to an LLM provider if you want generative (vs. rule-based) insights."
        )


ai_insights_service = AIInsightsService()
