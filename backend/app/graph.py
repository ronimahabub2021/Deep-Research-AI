import json, re, logging
from typing import TypedDict, List, Dict
import requests
from langgraph.graph import StateGraph, START, END
from . import search, config
from .db import Session, Project, Task, Source, Finding, Report
log = logging.getLogger("research")
class LLMError(Exception): pass
class State(TypedDict, total=False):
    pid: int; topic: str; objectives: List[str]; questions: List[str]; raw: List[Dict]; sources: List[Dict]; analysis: dict; body: str
def llm(prompt):
    if not config.OPENROUTER_API_KEY:
        raise LLMError("OPENROUTER_API_KEY is not set. Copy .env.example to .env and add your key.")
    r = requests.post("https://openrouter.ai/api/v1/chat/completions", timeout=180,
        headers={"Authorization": f"Bearer {config.OPENROUTER_API_KEY}"},
        json={"model": config.OPENROUTER_MODEL, "messages": [{"role": "system", "content": "You are a careful research assistant. Use only the evidence provided. Never invent sources."}, {"role": "user", "content": prompt}]})
    if r.status_code == 429: raise LLMError("OpenRouter rate limit reached. Retry later or change OPENROUTER_MODEL.")
    if r.status_code >= 400: raise LLMError(f"OpenRouter error {r.status_code}: {r.text[:200]}")
    return r.json()["choices"][0]["message"]["content"]
def jparse(t):
    m = re.search(r"\{.*\}", t, re.S)
    try: return json.loads(m.group(0))
    except Exception: raise LLMError("Model returned invalid JSON. Try another OPENROUTER_MODEL.")
def mark(pid, name, status, detail=""):
    with Session() as s:
        s.get(Project, pid).stage = name
        t = s.query(Task).filter_by(project_id=pid, name=name).first() or Task(project_id=pid, name=name)
        t.status, t.detail = status, detail; s.add(t); s.commit()
def stage(name):
    def deco(fn):
        def run(st):
            mark(st["pid"], name, "running")
            out = fn(st); mark(st["pid"], name, "done", out.pop("_d", "")); return out
        run.stage = name; return run
    return deco
def _try(fn, *a):
    try: return fn(*a), None
    except Exception as e: log.warning("%s failed: %s", fn.__name__, e); return [], f"{fn.__name__}: {e}"
@stage("planning")
def plan(st):
    d = jparse(llm(f'PLAN: For the research topic "{st["topic"]}" return JSON {{"objectives":[3-4 strings],"questions":[4-6 specific research questions]}}.'))
    return {"objectives": d["objectives"], "questions": d["questions"], "_d": f'{len(d["questions"])} questions'}
@stage("web_search")
def web(st):
    res, errs = [], []
    for q in st["questions"][:5]:
        r, e = _try(search.ddg, q, 4); res += r; e and errs.append(e)
    return {"raw": res, "_d": f"{len(res)} web results" + (f"; errors: {errs[:2]}" if errs else "")}
@stage("academic_search")
def academic(st):
    res, errs = list(st["raw"]), []
    for q in [st["topic"]] + st["questions"][:3]:
        for fn in (search.openalex, search.crossref, search.arxiv):
            r, e = _try(fn, q, 4); res += r; e and errs.append(e)
    return {"raw": res, "_d": f"{len(res)} total candidates" + (f"; {len(errs)} API errors, e.g. {errs[0]}" if errs else "")}
@stage("extraction")
def extract(st):
    seen, out = set(), []
    for r in st["raw"]:
        key = (r["doi"] or r["url"] or re.sub(r"\W", "", r["title"].lower()))
        if not r["title"] or key in seen: continue
        seen.add(key); out.append(r)
    for r in [x for x in out if x["kind"] == "web"][:8]:
        r["content"] = _try(search.fetch_text, r["url"])[0] or ""
    return {"sources": out, "_d": f"{len(out)} unique sources"}
@stage("validation")
def validate(st):
    ok = [r for r in st["sources"] if (r.get("url") or r["doi"]) and (len(r["abstract"]) > 40 or len(r.get("content", "")) > 80)]
    if not ok: raise RuntimeError("No usable sources were retrieved (check internet access and search API availability). No report was generated.")
    ok = ok[:25]
    with Session() as s:
        for i, r in enumerate(ok, 1):
            r["n"] = i; s.add(Source(project_id=st["pid"], n=i, kind=r["kind"], title=r["title"], authors=r["authors"], year=r["year"], venue=r["venue"], url=r["url"], doi=r["doi"], abstract=r["abstract"], content=r.get("content", "")))
        s.commit()
    return {"sources": ok, "_d": f"{len(ok)} sources kept"}
def _ev(st):
    return "\n".join(f'[{r["n"]}] {r["title"]} ({r["year"] or "n.d."}): {(r.get("content") or r["abstract"])[:600]}' for r in st["sources"])
@stage("analysis")
def analyze(st):
    d = jparse(llm(f'ANALYZE: Topic: {st["topic"]}\nQuestions: {st["questions"]}\nEvidence:\n{_ev(st)}\n\nReturn JSON {{"findings":[{{"question":str,"finding":str,"sources":[source numbers]}}],"contradictions":[str],"gaps":[str]}}. Use only the evidence; cite only listed numbers.'))
    with Session() as s:
        for f in d.get("findings", []):
            s.add(Finding(project_id=st["pid"], question=f.get("question", ""), text=f.get("finding", ""), source_ns=",".join(map(str, f.get("sources", [])))))
        s.commit()
    return {"analysis": d, "_d": f'{len(d.get("findings", []))} findings'}
@stage("report")
def report(st):
    body = llm(f'REPORT: Write a research report in Markdown on "{st["topic"]}". Use exactly these "## " headings in order: Executive Summary, Research Objectives, Methodology, Introduction, Detailed Findings, Comparative Analysis, Key Insights, Limitations, Conclusion, Recommendations. Cite claims only as [n] using the source numbers below. Do not write a References section. Do not state facts the evidence does not support; discuss contradictions and gaps. Objectives: {st["objectives"]}\nAnalysis: {json.dumps(st["analysis"])}\nSources searched: DuckDuckGo, OpenAlex, Crossref, arXiv; {len(st["sources"])} sources used.\nEvidence:\n{_ev(st)}')
    return {"body": body}
@stage("citation_check")
def cite(st):
    n, bad = len(st["sources"]), [0]
    def fix(m):
        raw = re.findall(r"\d+", m.group(1)); ids = [i for i in raw if 1 <= int(i) <= n]
        bad[0] += len(raw) - len(ids)
        return f'[{", ".join(ids)}]' if ids else ""
    body = re.sub(r"\[(\d+(?:\s*,\s*\d+)*)\]", fix, st["body"])
    with Session() as s: s.add(Report(project_id=st["pid"], body=body)); s.commit()
    return {"body": body, "_d": f"{bad[0]} invalid citation(s) removed"}
NODES = [plan, web, academic, extract, validate, analyze, report, cite]
def build():
    g = StateGraph(State)
    for f in NODES: g.add_node(f.stage, f)
    g.add_edge(START, NODES[0].stage)
    for a, b in zip(NODES, NODES[1:]): g.add_edge(a.stage, b.stage)
    g.add_edge(NODES[-1].stage, END)
    return g.compile()
def run_pipeline(pid):
    with Session() as s:
        p = s.get(Project, pid); p.status = "running"; topic = p.topic; s.commit()
    try:
        build().invoke({"pid": pid, "topic": topic})
        with Session() as s: s.get(Project, pid).status = "complete"; s.commit()
    except Exception as e:
        log.exception("pipeline failed")
        with Session() as s:
            p = s.get(Project, pid); p.status, p.error = "failed", str(e)
            t = s.query(Task).filter_by(project_id=pid, name=p.stage).first()
            if t: t.status, t.detail = "failed", str(e)
            s.commit()
