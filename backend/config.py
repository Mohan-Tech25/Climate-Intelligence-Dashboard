"""
config.py
---------
Centralized application configuration.

Why this exists:
Enterprise apps never hardcode URLs, secrets, or tunables inside business logic.
Everything environment-specific lives here, sourced from environment variables,
with sane local-dev defaults. This is what lets the exact same codebase run
locally, in CI, and in production (Railway/Render/etc.) without code changes.
"""

import os
from dotenv import load_dotenv

load_dotenv()


class Config:
    """Base configuration shared by all environments."""

    # --- Flask core ---
    DEBUG: bool = os.getenv("FLASK_DEBUG", "False").lower() == "true"
    PORT: int = int(os.getenv("PORT", 5000))

    # --- CORS ---
    # Comma-separated origins -> list. Falls back to '*' only in local dev.
    _raw_origins = os.getenv("CORS_ORIGINS", "*")
    CORS_ORIGINS = [o.strip() for o in _raw_origins.split(",")] if _raw_origins != "*" else "*"

    # --- Open-Meteo (unchanged upstream API, per project requirements) ---
    OPEN_METEO_BASE_URL: str = os.getenv(
        "OPEN_METEO_BASE_URL", "https://api.open-meteo.com/v1/forecast"
    )
    OPEN_METEO_AIR_QUALITY_URL: str = os.getenv(
        "OPEN_METEO_AIR_QUALITY_URL", "https://air-quality-api.open-meteo.com/v1/air-quality"
    )

    # --- Caching ---
    # Open-Meteo is free but rate-sensitive; a short in-memory TTL cache
    # keeps the dashboard snappy on refresh/auto-refresh without hammering
    # the upstream API on every browser tab.
    CACHE_TTL_SECONDS: int = int(os.getenv("CACHE_TTL_SECONDS", 60))

    # --- Cities tracked by the dashboard ---
    CITIES = [
        {"name": "New York", "country": "USA", "lat": 40.7128, "lon": -74.0060},
        {"name": "London", "country": "UK", "lat": 51.5074, "lon": -0.1278},
        {"name": "Tokyo", "country": "Japan", "lat": 35.6762, "lon": 139.6503},
        {"name": "Sydney", "country": "Australia", "lat": -33.8688, "lon": 151.2093},
        {"name": "Dubai", "country": "UAE", "lat": 25.2048, "lon": 55.2708},
        {"name": "Paris", "country": "France", "lat": 48.8566, "lon": 2.3522},
        {"name": "Sao Paulo", "country": "Brazil", "lat": -23.5505, "lon": -46.6333},
        {"name": "Nairobi", "country": "Kenya", "lat": -1.2921, "lon": 36.8219},
        {"name": "Mumbai", "country": "India", "lat": 19.0760, "lon": 72.8777},
        {"name": "Moscow", "country": "Russia", "lat": 55.7558, "lon": 37.6176},
        {"name": "Mexico City", "country": "Mexico", "lat": 19.4326, "lon": -99.1332},
        {"name": "Cape Town", "country": "South Africa", "lat": -33.9249, "lon": 18.4241},
        {"name": "Toronto", "country": "Canada", "lat": 43.6532, "lon": -79.3832},
        {"name": "Singapore", "country": "Singapore", "lat": 1.3521, "lon": 103.8198},
        {"name": "Beijing", "country": "China", "lat": 39.9042, "lon": 116.4074},
        {"name": "Buenos Aires", "country": "Argentina", "lat": -34.6037, "lon": -58.3816},
        {"name": "Cairo", "country": "Egypt", "lat": 30.0444, "lon": 31.2357},
    ]

    # --- Logging ---
    LOG_LEVEL: str = os.getenv("LOG_LEVEL", "INFO")


config = Config()
