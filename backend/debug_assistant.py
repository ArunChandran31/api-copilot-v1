"""
debug_assistant.py — Analyse API error strings and suggest fixes using Claude.
"""

import os
import json
import re
from typing import Dict, Any, Optional


def analyse_error(
    error: str,
    api_key: Optional[str] = None,
) -> Dict[str, str]:
    """
    Return {"issue": "...", "suggestion": "..."} for the given error string.
    Uses Claude when an API key is available; falls back to rule-based heuristics.
    """
    key = api_key or os.environ.get("ANTHROPIC_API_KEY", "")
    if key:
        return _analyse_with_claude(error, key)
    return _analyse_heuristic(error)


def _analyse_with_claude(error: str, api_key: str) -> Dict[str, str]:
    import anthropic

    client = anthropic.Anthropic(api_key=api_key)
    prompt = f"""You are a senior backend engineer helping debug API errors.

Error message: "{error}"

Return ONLY valid JSON (no markdown, no explanation) in this exact structure:
{{
  "issue": "concise one-sentence explanation of what is wrong",
  "suggestion": "concrete actionable fix or next debugging step"
}}"""

    message = client.messages.create(
        model="claude-sonnet-4-20250514",
        max_tokens=256,
        messages=[{"role": "user", "content": prompt}],
    )
    raw = message.content[0].text.strip()
    raw = re.sub(r"^```[a-z]*\n?", "", raw)
    raw = re.sub(r"\n?```$", "", raw)
    try:
        return json.loads(raw)
    except json.JSONDecodeError:
        return _analyse_heuristic(error)


def _analyse_heuristic(error: str) -> Dict[str, str]:
    """Rule-based fallback covering common HTTP/API error patterns."""
    e = error.lower()

    if "401" in e or "unauthorized" in e:
        return {
            "issue": "The request lacks valid authentication credentials.",
            "suggestion": "Include a valid Bearer token in the Authorization header: 'Authorization: Bearer <token>'.",
        }
    if "403" in e or "forbidden" in e:
        return {
            "issue": "The authenticated user does not have permission for this resource.",
            "suggestion": "Check the user's role/scope. Ensure the token has the required permissions or contact an admin.",
        }
    if "404" in e or "not found" in e:
        return {
            "issue": "The requested endpoint or resource was not found.",
            "suggestion": "Verify the URL path, check for typos, and confirm the resource exists in the database.",
        }
    if "422" in e or "unprocessable" in e or "validation" in e:
        return {
            "issue": "Request body failed server-side validation.",
            "suggestion": "Check the request payload against the API schema. Ensure all required fields are present and types match.",
        }
    if "500" in e or "internal server" in e:
        return {
            "issue": "The server encountered an unexpected error while processing the request.",
            "suggestion": "Check server logs for stack traces. Look for null pointer exceptions, DB connection failures, or unhandled edge cases.",
        }
    if "timeout" in e or "timed out" in e:
        return {
            "issue": "The request exceeded the allowed time limit.",
            "suggestion": "Optimise slow database queries, add appropriate indexes, or increase the timeout threshold if the operation is legitimately long-running.",
        }
    if "cors" in e or "cross-origin" in e:
        return {
            "issue": "The server is blocking the request due to a CORS policy violation.",
            "suggestion": "Add the client origin to the server's CORS allow-list and ensure OPTIONS preflight requests are handled correctly.",
        }
    if "connection refused" in e or "econnrefused" in e:
        return {
            "issue": "The client could not connect to the server — the service may be down.",
            "suggestion": "Verify the server is running, check the host/port configuration, and confirm firewall rules allow the connection.",
        }
    if "400" in e or "bad request" in e:
        return {
            "issue": "The server could not understand the request due to malformed syntax.",
            "suggestion": "Review the request URL, headers, and body. Ensure Content-Type is set correctly (e.g., application/json).",
        }

    return {
        "issue": f"An unexpected error occurred: {error[:200]}",
        "suggestion": (
            "1. Check server logs for a full stack trace. "
            "2. Reproduce with a minimal request. "
            "3. Verify network connectivity and environment variables."
        ),
    }
