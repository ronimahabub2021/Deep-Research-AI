import logging, time, collections
from fastapi import FastAPI, BackgroundTasks, HTTPException, Request, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import Response
from pydantic import BaseModel, Field
from .db import Base, engine, Session, Project, Task, Source, Report
from .graph import run_pipeline
from . import reports
logging.basicConfig(level=logging.INFO)
Base.metadata.create_all(engine)
app = FastAPI(title="Deep Research AI", version="1.0.0")
app.add_middleware(CORSMiddleware, allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"], allow_methods=["*"], allow_headers=["*"])
_hits = collections.defaultdict(list)
class StartRequest(BaseModel):
    topic: str = Field(min_length=10, max_length=300)
def _proj(s, pid):
    p = s.get(Project, pid)
    if not p: raise HTTPException(404, "Research project not found")
    return p
def _md(s, pid, style):
    p = _proj(s, pid); r = s.query(Report).filter_by(project_id=pid).order_by(Report.id.desc()).first()
    if not r: raise HTTPException(409, f"Report not available (status: {p.status})")
    srcs = s.query(Source).filter_by(project_id=pid).order_by(Source.n).all()
    return reports.build_markdown(p.topic, r.body, srcs, style)
@app.get("/health")
def health(): return {"status": "ok"}
@app.post("/api/research/start", status_code=202)
def start(req: StartRequest, bg: BackgroundTasks, request: Request):
    ip, now = (request.client.host if request.client else "?"), time.time()
    _hits[ip] = [t for t in _hits[ip] if now - t < 60]
    if len(_hits[ip]) >= 5: raise HTTPException(429, "Too many research requests. Please wait a minute.")
    _hits[ip].append(now)
    with Session() as s:
        p = Project(topic=req.topic.strip()); s.add(p); s.commit(); pid = p.id
    bg.add_task(run_pipeline, pid)
    return {"id": pid, "status": "queued"}
@app.get("/api/research/history")
def history():
    with Session() as s:
        return [{"id": p.id, "topic": p.topic, "status": p.status, "created": p.created} for p in s.query(Project).order_by(Project.id.desc()).limit(100)]
@app.get("/api/research/{pid}/status")
def status(pid: int):
    with Session() as s:
        p = _proj(s, pid)
        tasks = [{"name": t.name, "status": t.status, "detail": t.detail} for t in s.query(Task).filter_by(project_id=pid).order_by(Task.id)]
        return {"id": p.id, "topic": p.topic, "status": p.status, "stage": p.stage, "error": p.error, "tasks": tasks}
@app.get("/api/research/{pid}/report")
def report(pid: int, style: str = Query("apa", pattern="^(apa|ieee)$")):
    with Session() as s: return {"id": pid, "style": style, "markdown": _md(s, pid, style)}
@app.get("/api/research/{pid}/sources")
def sources(pid: int):
    with Session() as s:
        _proj(s, pid)
        return [{k: getattr(x, k) for k in ("n", "kind", "title", "authors", "year", "venue", "url", "doi", "abstract")} for x in s.query(Source).filter_by(project_id=pid).order_by(Source.n)]
@app.get("/api/research/{pid}/export/{fmt}")
def export(pid: int, fmt: str, style: str = Query("apa", pattern="^(apa|ieee)$")):
    if fmt not in ("pdf", "docx", "md"): raise HTTPException(400, "Format must be pdf, docx or md")
    with Session() as s: md = _md(s, pid, style)
    data, mt = {"pdf": (lambda: reports.to_pdf(md), "application/pdf"), "docx": (lambda: reports.to_docx(md), "application/vnd.openxmlformats-officedocument.wordprocessingml.document"), "md": (lambda: md.encode(), "text/markdown")}[fmt]
    return Response(data(), media_type=mt, headers={"Content-Disposition": f'attachment; filename="research-{pid}.{fmt}"'})
