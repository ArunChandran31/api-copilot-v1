"""
main.py — FastAPI application for API Copilot Lite.
Run with: uvicorn main:app --reload
"""

from fastapi import FastAPI, UploadFile, File, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional
import os

from parser import parse_api_json
from rag import build_index, query_index, get_api_by_endpoint, is_index_ready
from test_generator import generate_test_cases
from debug_assistant import analyse_error

app = FastAPI(
    title="API Copilot Lite",
    description="AI-powered API understanding and test generation tool.",
    version="1.0.0",
)

# ── CORS ────────────────────────────────────────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],          # Restrict in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── In-memory state ──────────────────────────────────────────────────────────
_uploaded_apis = []


# ── Request / Response models ────────────────────────────────────────────────
class QueryRequest(BaseModel):
    query: str


class DebugRequest(BaseModel):
    error: str


# ── Endpoints ────────────────────────────────────────────────────────────────

@app.get("/", tags=["Health"])
def root():
    return {"status": "ok", "message": "API Copilot Lite is running."}


@app.post("/upload", tags=["Ingestion"])
async def upload_apis(file: UploadFile = File(...)):
    """
    Upload a JSON file containing API definitions.
    The file is parsed, validated, and indexed for RAG queries.
    """
    global _uploaded_apis

    if not file.filename.endswith(".json"):
        raise HTTPException(status_code=400, detail="Only .json files are accepted.")

    raw = await file.read()
    try:
        apis = parse_api_json(raw)
    except ValueError as e:
        raise HTTPException(status_code=422, detail=str(e))

    _uploaded_apis = apis

    # Build FAISS index
    try:
        build_index(apis)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to build search index: {e}")

    return {
        "message": f"Successfully ingested {len(apis)} API endpoint(s).",
        "endpoints": [f"{a['method']} {a['endpoint']}" for a in apis],
    }


@app.post("/query", tags=["RAG"])
def query_apis(body: QueryRequest):
    """
    Answer a natural-language question about the uploaded APIs.
    """
    if not is_index_ready():
        raise HTTPException(
            status_code=400,
            detail="No APIs indexed yet. Please upload a JSON file first.",
        )

    result = query_index(body.query)
    if result is None:
        raise HTTPException(status_code=404, detail="No matching API found.")

    return result


@app.get("/testcases", tags=["Testing"])
def get_test_cases(
    endpoint: str = Query(..., description="API endpoint path, e.g. /login"),
    method: str = Query("GET", description="HTTP method, e.g. POST"),
):
    """
    Generate structured test cases for a specific endpoint.
    """
    api = get_api_by_endpoint(endpoint, method)
    if api is None:
        # If not in the index, still generate using provided info
        description = f"{method.upper()} {endpoint}"
    else:
        description = api.get("description", f"{method.upper()} {endpoint}")

    api_key = os.environ.get("ANTHROPIC_API_KEY", "")
    cases = generate_test_cases(
        endpoint=endpoint,
        method=method.upper(),
        description=description,
        api_key=api_key,
    )
    return {
        "endpoint": endpoint,
        "method": method.upper(),
        "test_cases": cases,
    }


@app.post("/debug", tags=["Debug"])
def debug_error(body: DebugRequest):
    """
    Analyse an API error string and return issue + suggestion.
    """
    if not body.error.strip():
        raise HTTPException(status_code=400, detail="'error' field must not be empty.")

    api_key = os.environ.get("ANTHROPIC_API_KEY", "")
    result = analyse_error(body.error, api_key=api_key)
    return result
