import os, tempfile
os.environ["DATABASE_URL"] = f"sqlite:///{tempfile.mkdtemp()}/t.db"; os.environ["OPENROUTER_API_KEY"] = ""
from fastapi.testclient import TestClient
from app import main, graph
c = TestClient(main.app)
T = "The Impact of Artificial Intelligence on the Future of Education in Bangladesh"
def test_health(): assert c.get("/health").json() == {"status": "ok"}
def test_validation(): assert c.post("/api/research/start", json={"topic": "x"}).status_code == 422
def test_missing_key_fails_gracefully():
    pid = c.post("/api/research/start", json={"topic": T}).json()["id"]
    s = c.get(f"/api/research/{pid}/status").json()
    assert s["status"] == "failed" and "OPENROUTER_API_KEY" in s["error"]
    assert c.get(f"/api/research/{pid}/report").status_code == 409
    assert c.get("/api/research/999/status").status_code == 404
def test_pipeline_with_stubbed_io(monkeypatch):
    # STUBS: verifies orchestration, citation stripping and exports only. Not real research output.
    def fake(p):
        if p.startswith("PLAN"): return '{"objectives":["o"],"questions":["q1","q2"]}'
        if p.startswith("ANALYZE"): return '{"findings":[{"question":"q1","finding":"f","sources":[1]}],"contradictions":[],"gaps":[]}'
        return "## Executive Summary\nClaim [1]. Bogus [99].\n## Conclusion\nDone."
    rec = lambda kind: (lambda q, n=5: [dict(kind=kind, title=f"{kind} {q}", url=f"http://x/{kind}{q}", abstract="a" * 80, authors="A B", year="2024", doi="", venue="V")])
    monkeypatch.setattr(graph, "llm", fake); monkeypatch.setattr(graph.search, "fetch_text", lambda u: "")
    for n in ("ddg", "openalex", "crossref", "arxiv"): monkeypatch.setattr(graph.search, n, rec(n))
    pid = c.post("/api/research/start", json={"topic": T}).json()["id"]
    assert c.get(f"/api/research/{pid}/status").json()["status"] == "complete"
    md = c.get(f"/api/research/{pid}/report?style=ieee").json()["markdown"]
    assert "[99]" not in md and "Claim [1]" in md and "## References" in md
    assert c.get(f"/api/research/{pid}/export/pdf").content[:4] == b"%PDF"
    assert c.get(f"/api/research/{pid}/export/docx").content[:2] == b"PK"
    assert len(c.get(f"/api/research/{pid}/sources").json()) >= 1
    assert any(h["id"] == pid for h in c.get("/api/research/history").json())
