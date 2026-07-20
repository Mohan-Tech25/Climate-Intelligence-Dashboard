"""
utils/logger.py
----------------
One place to configure logging so every module gets a consistently
formatted logger via `get_logger(__name__)`, instead of ad-hoc print()
statements scattered through the codebase.
"""

import logging
import sys
from config import config


def get_logger(name: str) -> logging.Logger:
    logger = logging.getLogger(name)

    if not logger.handlers:
        handler = logging.StreamHandler(sys.stdout)
        formatter = logging.Formatter(
            fmt="%(asctime)s | %(levelname)-8s | %(name)s | %(message)s",
            datefmt="%Y-%m-%d %H:%M:%S",
        )
        handler.setFormatter(formatter)
        logger.addHandler(handler)
        logger.setLevel(getattr(logging, config.LOG_LEVEL, logging.INFO))
        logger.propagate = False

    return logger
