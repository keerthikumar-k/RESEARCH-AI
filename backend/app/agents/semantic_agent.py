import hashlib
import json
import os
import re
from pathlib import Path
from typing import List

import numpy as np

_model = None
_model_attempted = False
_store: list = []
_store_path = Path(__file__).resolve().parent.parent / "data" / "vector_store.json"
_store_path.parent.mkdir(parents=True, exist_ok=True)


def _load_store():
    global _store
    if os.path.exists(_store_path):
        with open(_store_path, "r", encoding="utf-8") as handle:
            _store = json.load(handle)
    else:
        _store = []


def _save_store():
    with open(_store_path, "w", encoding="utf-8") as handle:
        json.dump(_store, handle, indent=2)


def _normalize_text(text: str) -> str:
    return " ".join((text or "").lower().split())


def _get_model():
    global _model, _model_attempted
    if not _model_attempted:
        _model_attempted = True
        try:
            from sentence_transformers import SentenceTransformer
            _model = SentenceTransformer("all-MiniLM-L6-v2")
        except Exception:
            _model = None
    return _model


def embed_text(text: str) -> list:
    model = _get_model()
    if model is not None:
        try:
            return model.encode(text).tolist()
        except Exception:
            pass

    # Fallback: Feature hashing + n-gram term frequency embedding
    normalized = _normalize_text(text)
    words = re.findall(r'\w+', normalized)
    vec = np.zeros(64, dtype=float)
    if not words:
        return vec.tolist()

    for word in words:
        h = int(hashlib.md5(word.encode('utf-8')).hexdigest(), 16) % 64
        vec[h] += 1.0

    # Also include 2-grams
    for i in range(len(words) - 1):
        bigram = f"{words[i]}_{words[i+1]}"
        h = int(hashlib.md5(bigram.encode('utf-8')).hexdigest(), 16) % 64
        vec[h] += 0.5

    norm = np.linalg.norm(vec)
    if norm > 0:
        vec = vec / norm
    return vec.tolist()


def clear_vector_store():
    global _store
    _store = []
    if os.path.exists(_store_path):
        try:
            os.remove(_store_path)
        except Exception:
            pass


def index_publication(pub_id: str, text: str, metadata: dict):
    global _store
    if not _store:
        _load_store()
    embedding = embed_text(text)
    _store = [entry for entry in _store if entry["id"] != pub_id]
    _store.append({"id": pub_id, "embedding": embedding, "metadata": metadata})
    _save_store()



def semantic_search(query_text: str, n_results: int = 15) -> list:
    global _store
    if not _store:
        _load_store()
    if not _store:
        return []
    query_emb = np.array(embed_text(query_text))
    scores: List[dict] = []
    for entry in _store:
        emb = np.array(entry["embedding"])
        sim = float(np.dot(query_emb, emb) / (np.linalg.norm(query_emb) * np.linalg.norm(emb) + 1e-9))
        scores.append({"chroma_id": entry["id"], "similarity": round(sim, 4), "metadata": entry["metadata"]})
    scores.sort(key=lambda x: x["similarity"], reverse=True)
    return scores[:n_results]

