"""
parser.py — Parse and validate uploaded API JSON files.
"""

import json
from typing import List, Dict, Any


def parse_api_json(raw_bytes: bytes) -> List[Dict[str, Any]]:
    """
    Parse raw JSON bytes into a list of API endpoint dicts.
    Expected format:
    {
        "apis": [
            {
                "endpoint": "/login",
                "method": "POST",
                "description": "Authenticate user"
            }
        ]
    }
    Returns the list of API objects or raises ValueError on bad input.
    """
    try:
        data = json.loads(raw_bytes)
    except json.JSONDecodeError as e:
        raise ValueError(f"Invalid JSON: {e}")

    if not isinstance(data, dict):
        raise ValueError("JSON root must be an object with an 'apis' key.")

    if "apis" not in data:
        raise ValueError("Missing required key 'apis' in JSON.")

    apis = data["apis"]
    if not isinstance(apis, list):
        raise ValueError("'apis' must be a list.")

    validated = []
    for i, api in enumerate(apis):
        if not isinstance(api, dict):
            raise ValueError(f"API entry at index {i} must be an object.")
        endpoint = api.get("endpoint", "").strip()
        method = api.get("method", "GET").strip().upper()
        description = api.get("description", "").strip()
        if not endpoint:
            raise ValueError(f"API entry at index {i} is missing 'endpoint'.")
        validated.append({
            "endpoint": endpoint,
            "method": method,
            "description": description,
            # Preserve any extra fields the user included
            **{k: v for k, v in api.items() if k not in ("endpoint", "method", "description")}
        })

    return validated
