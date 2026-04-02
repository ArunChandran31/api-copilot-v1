"""
rag.py — Sentence-Transformer embeddings + FAISS vector store for API search.
"""

from typing import List, Dict, Any, Optional
import numpy as np

# Lazy imports so the module loads even before heavy deps are installed
_model = None
_index = None
_api_store: List[Dict[str, Any]] = []


def _get_model():
    global _model
    if _model is None:
        from sentence_transformers import SentenceTransformer
        _model = SentenceTransformer("all-MiniLM-L6-v2")
    return _model


def build_index(apis: List[Dict[str, Any]]) -> None:
    """
    Encode each API entry and store in a FAISS flat L2 index.
    Call this every time a new file is uploaded.
    """
    global _index, _api_store
    import faiss

    _api_store = apis
    model = _get_model()

    texts = [
        f"{api['method']} {api['endpoint']} — {api['description']}"
        for api in apis
    ]
    embeddings = model.encode(texts, convert_to_numpy=True).astype("float32")

    dim = embeddings.shape[1]
    _index = faiss.IndexFlatL2(dim)
    _index.add(embeddings)


def query_index(query: str, top_k: int = 1) -> Optional[Dict[str, Any]]:
    """
    Find the most relevant API for a natural-language query.
    Returns a structured dict or None if the index is empty.
    """
    if _index is None or not _api_store:
        return None

    model = _get_model()
    q_vec = model.encode([query], convert_to_numpy=True).astype("float32")
    distances, indices = _index.search(q_vec, top_k)

    idx = int(indices[0][0])
    if idx < 0 or idx >= len(_api_store):
        return None

    api = _api_store[idx]
    usage = (
        f"Send a {api['method']} request to {api['endpoint']}. "
        f"{api['description']}."
    )
    return {
        "endpoint": api["endpoint"],
        "method": api["method"],
        "description": api["description"],
        "usage": usage,
    }


def get_api_by_endpoint(endpoint: str, method: Optional[str] = None) -> Optional[Dict[str, Any]]:
    """Direct lookup by endpoint path (and optionally method)."""
    for api in _api_store:
        ep_match = api["endpoint"].lower() == endpoint.lower()
        method_match = (method is None) or (api["method"].upper() == method.upper())
        if ep_match and method_match:
            return api
    # Partial match fallback
    for api in _api_store:
        if endpoint.lower() in api["endpoint"].lower():
            if method is None or api["method"].upper() == method.upper():
                return api
    return None


def is_index_ready() -> bool:
    return _index is not None and len(_api_store) > 0
