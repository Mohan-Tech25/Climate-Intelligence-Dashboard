"""
routes/climate_routes.py
--------------------------
HTTP layer only. Routes parse/validate input, call the service layer,
and shape the response envelope. No business logic or HTTP calls to
Open-Meteo happen here -- that's the whole point of separating routes
from services.

Endpoints:
    GET /api/live?lat=&lon=&label=   -> single-point live snapshot
    GET /api/cities                  -> live snapshot for all tracked cities
    GET /api/statistics              -> aggregated stats across cities
    GET /api/summary                 -> dashboard header summary
    GET /api/insights                -> AI-generated climate insights
    GET /api/health                  -> liveness probe
"""

from flask import Blueprint, request

from config import config
from services.climate_service import climate_service, ClimateServiceError
from services.ai_insights_service import ai_insights_service
from utils.response import success_response, error_response
from utils.logger import get_logger

logger = get_logger(__name__)

climate_bp = Blueprint("climate", __name__, url_prefix="/api")


@climate_bp.route("/health", methods=["GET"])
def health():
    return success_response({"status": "ok", "service": "climate-intelligence-api"})


@climate_bp.route("/live", methods=["GET"])
def live():
    try:
        lat = float(request.args.get("lat", 40.7128))
        lon = float(request.args.get("lon", -74.0060))
        label = request.args.get("label", "current")
    except (TypeError, ValueError):
        return error_response("lat/lon must be valid numbers", code="BAD_REQUEST", status_code=400)

    try:
        snapshot = climate_service.get_live_snapshot(lat, lon, label)
        cached = snapshot.pop("_cached", False)
        return success_response(snapshot, cached=cached)
    except ClimateServiceError as exc:
        return error_response(str(exc), code="UPSTREAM_ERROR", status_code=502)
    except Exception:
        logger.exception("Unexpected error in /live")
        return error_response("Unexpected server error", code="INTERNAL_ERROR", status_code=500)


@climate_bp.route("/cities", methods=["GET"])
def cities():
    try:
        data = climate_service.get_cities_snapshot()
        return success_response(data)
    except Exception:
        logger.exception("Unexpected error in /cities")
        return error_response("Unexpected server error", code="INTERNAL_ERROR", status_code=500)


@climate_bp.route("/statistics", methods=["GET"])
def statistics():
    try:
        cities_data = climate_service.get_cities_snapshot()
        stats = climate_service.get_statistics(cities_data)
        return success_response(stats)
    except ClimateServiceError as exc:
        return error_response(str(exc), code="NO_DATA", status_code=502)
    except Exception:
        logger.exception("Unexpected error in /statistics")
        return error_response("Unexpected server error", code="INTERNAL_ERROR", status_code=500)


@climate_bp.route("/summary", methods=["GET"])
def summary():
    try:
        cities_data = climate_service.get_cities_snapshot()
        stats = climate_service.get_statistics(cities_data)
        summary_data = climate_service.get_summary(cities_data, stats)
        return success_response(summary_data)
    except ClimateServiceError as exc:
        return error_response(str(exc), code="NO_DATA", status_code=502)
    except Exception:
        logger.exception("Unexpected error in /summary")
        return error_response("Unexpected server error", code="INTERNAL_ERROR", status_code=500)


@climate_bp.route("/insights", methods=["GET"])
def insights():
    try:
        cities_data = climate_service.get_cities_snapshot()
        stats = climate_service.get_statistics(cities_data)
        insights_data = ai_insights_service.generate_insights(cities_data, stats)
        return success_response(insights_data)
    except ClimateServiceError as exc:
        return error_response(str(exc), code="NO_DATA", status_code=502)
    except Exception:
        logger.exception("Unexpected error in /insights")
        return error_response("Unexpected server error", code="INTERNAL_ERROR", status_code=500)
