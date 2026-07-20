"""
utils/response.py
------------------
Every endpoint in the API returns the SAME envelope shape, whether it
succeeds or fails. This is a small thing that senior interviewers notice
immediately: it means the frontend never has to guess the shape of an
error vs. a success response, and new endpoints can't accidentally drift
into inconsistent formats.

Success:
{
  "success": true,
  "data": {...},
  "meta": {"timestamp": "...", "cached": false}
}

Error:
{
  "success": false,
  "error": {"code": "UPSTREAM_ERROR", "message": "..."},
  "meta": {"timestamp": "..."}
}
"""

from datetime import datetime, timezone
from flask import jsonify


def _now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


def success_response(data, status_code: int = 200, cached: bool = False, extra_meta: dict | None = None):
    meta = {"timestamp": _now_iso(), "cached": cached}
    if extra_meta:
        meta.update(extra_meta)
    payload = {"success": True, "data": data, "meta": meta}
    return jsonify(payload), status_code


def error_response(message: str, code: str = "INTERNAL_ERROR", status_code: int = 500):
    payload = {
        "success": False,
        "error": {"code": code, "message": message},
        "meta": {"timestamp": _now_iso()},
    }
    return jsonify(payload), status_code
