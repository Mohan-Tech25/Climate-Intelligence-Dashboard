"""
app.py
------
Application factory + entry point. Using `create_app()` (rather than a
module-level `app = Flask(__name__)`) is the standard Flask pattern for
testability -- you can spin up multiple isolated app instances in tests
with different config, and it keeps blueprint registration explicit and
centralized in one place.
"""

from flask import Flask
from flask_cors import CORS

from config import config
from routes.climate_routes import climate_bp
from utils.response import error_response
from utils.logger import get_logger

logger = get_logger(__name__)


def create_app() -> Flask:
    app = Flask(__name__)
    app.config["JSON_SORT_KEYS"] = False

    CORS(app, resources={r"/api/*": {"origins": config.CORS_ORIGINS}})

    app.register_blueprint(climate_bp)

    @app.errorhandler(404)
    def not_found(_e):
        return error_response("Endpoint not found", code="NOT_FOUND", status_code=404)

    @app.errorhandler(405)
    def method_not_allowed(_e):
        return error_response("Method not allowed", code="METHOD_NOT_ALLOWED", status_code=405)

    @app.errorhandler(500)
    def internal_error(_e):
        logger.exception("Unhandled server error")
        return error_response("Internal server error", code="INTERNAL_ERROR", status_code=500)

    @app.route("/")
    def index():
        return {
            "service": "Climate Intelligence Dashboard API",
            "status": "running",
            "endpoints": [
                "/api/health", "/api/live", "/api/cities",
                "/api/statistics", "/api/summary", "/api/insights",
            ],
        }

    return app


app = create_app()

if __name__ == "__main__":
    logger.info("Starting Climate Intelligence Dashboard API on port %s", config.PORT)
    app.run(host="0.0.0.0", port=config.PORT, debug=config.DEBUG)
