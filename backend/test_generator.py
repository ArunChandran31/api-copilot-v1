"""
test_generator.py — Generate structured test cases for API endpoints using Claude.
"""

import os
import json
import re
from typing import Dict, Any, Optional


def generate_test_cases(
    endpoint: str,
    method: str,
    description: str,
    api_key: Optional[str] = None,
) -> Dict[str, str]:
    """
    Use Claude to generate structured test cases.
    Falls back to deterministic templates if no API key is available.
    """
    key = api_key or os.environ.get("ANTHROPIC_API_KEY", "")

    if key:
        return _generate_with_claude(endpoint, method, description, key)
    return _generate_template(endpoint, method, description)


def _generate_with_claude(endpoint: str, method: str, description: str, api_key: str) -> Dict[str, str]:
    import anthropic

    client = anthropic.Anthropic(api_key=api_key)
    prompt = f"""You are an API testing expert. Generate exactly 4 test cases for the following API endpoint.

Endpoint: {method} {endpoint}
Description: {description}

Return ONLY valid JSON (no markdown, no explanation) in this exact structure:
{{
  "valid": "describe a happy-path test case",
  "missing_fields": "describe a test case with required fields omitted",
  "invalid_data": "describe a test case with wrong data types or out-of-range values",
  "unauthorized": "describe a test case without auth credentials"
}}"""

    message = client.messages.create(
        model="claude-sonnet-4-20250514",
        max_tokens=512,
        messages=[{"role": "user", "content": prompt}],
    )
    raw = message.content[0].text.strip()
    # Strip markdown fences if present
    raw = re.sub(r"^```[a-z]*\n?", "", raw)
    raw = re.sub(r"\n?```$", "", raw)
    try:
        return json.loads(raw)
    except json.JSONDecodeError:
        return _generate_template(endpoint, method, description)


def _generate_template(endpoint: str, method: str, description: str) -> Dict[str, str]:
    """Deterministic fallback when no LLM key is available."""
    ep = endpoint.strip("/").replace("/", "_").upper() or "ENDPOINT"
    m = method.upper()

    body_hint = ""
    if m in ("POST", "PUT", "PATCH"):
        body_hint = " with a valid JSON body containing all required fields"
    elif m == "GET":
        body_hint = " with valid query parameters or path variables"

    return {
        "valid": (
            f"Send a valid {m} request to {endpoint}{body_hint}. "
            f"Expect HTTP 200/201. Verify response structure matches spec. "
            f"Purpose: {description}."
        ),
        "missing_fields": (
            f"Send a {m} request to {endpoint} with required fields intentionally omitted. "
            "Expect HTTP 400 Bad Request. Verify error message identifies the missing fields."
        ),
        "invalid_data": (
            f"Send a {m} request to {endpoint} with invalid data types "
            "(e.g., string where integer expected, negative IDs, excessively long strings). "
            "Expect HTTP 422 Unprocessable Entity."
        ),
        "unauthorized": (
            f"Send a {m} request to {endpoint} without any Authorization header or with an "
            "expired/invalid token. Expect HTTP 401 Unauthorized."
        ),
    }
