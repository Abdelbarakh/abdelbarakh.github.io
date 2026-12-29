"""Regression checks for the published dictionaries (stdlib only)."""
import json
import re
from pathlib import Path
ROOT = Path(__file__).resolve().parents[1]
LANGS = "ar de fr es pt-BR zh-CN ja ko hi tr".split()
TOKENS = re.compile(r"\b(?:MRR@\d+|Recall@\d+|MiniLM|RAG|RBAC|API|X-API-Key|TF-IDF|n8n|OpenAI|Qdrant|FastAPI|ms)\b")
for lang in LANGS:
    d = json.loads((ROOT / "lab/i18n" / (lang+".json")).read_text())
    t = d["translations"]
    assert d["language"] == lang and d["source_count"] == len(t)
    assert "API" in t["API key"], (lang, t["API key"])
    assert t["X-API-Key"] == "X-API-Key"
    assert t["69.33 ms"] == "69.33 ms" and t["5.00 ms"] == "5.00 ms"
    for source, value in t.items():
        assert all(token in value for token in TOKENS.findall(source)), (lang, source, value)
        if re.fullmatch(r"\d+(?:\.\d+)? ms", source):
            assert source == value
    if lang == "de":
        assert not any("politischen Entscheidungen" in v or "lokalen Rennen" in v for v in t.values())
        assert all("Sieben" not in v for k,v in t.items() if "Six synthetic queries" in k)
    print("PASS", lang, len(t), "entries")
