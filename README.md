# Deep Research AI

A LangGraph research agent that plans a topic, searches the web and academic sources, analyses the evidence, and writes a **cited report** you can export as **PDF, DOCX or Markdown**.

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
![Python](https://img.shields.io/badge/Python-3.10%2B-3776AB?logo=python&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-backend-009688?logo=fastapi&logoColor=white)
![LangGraph](https://img.shields.io/badge/LangGraph-agent-1C3C3C)
![Next.js](https://img.shields.io/badge/Next.js-frontend-000000?logo=nextdotjs&logoColor=white)

> **Status:** working local/full-stack project. There is no hosted live demo yet — run it locally with the steps below. You need a free [OpenRouter](https://openrouter.ai/keys) API key; web and academic search need no keys.

## Features

- **Planned research, not one-shot chat** — the agent turns a topic into objectives and research questions before searching.
- **Web + academic sources** — DuckDuckGo for the web; OpenAlex, Crossref and arXiv for papers, with DOIs preserved where available.
- **Evidence-first writing** — the model is instructed to use only the retrieved evidence and never invent sources; the report carries numbered citations and a source list.
- **Live progress** — each pipeline stage (plan → search → analyse → write) is tracked in the database and shown in the UI, with per-stage status and detail.
- **Export anywhere** — download the finished report as PDF (ReportLab), DOCX (python-docx) or Markdown.
- **Project history** — past research projects, sources, findings and reports are stored in SQLite and can be reopened.
- **Bring your own model** — any OpenRouter model via `OPENROUTER_MODEL` (default: `meta-llama/llama-3.3-70b-instruct:free`).

## How it works

```mermaid
flowchart LR
    A[Topic] --> B[Plan<br/>objectives + questions]
    B --> C[Search<br/>DuckDuckGo · OpenAlex<br/>Crossref · arXiv]
    C --> D[Analyse<br/>evidence + findings]
    D --> E[Write<br/>cited report]
    E --> F[Export<br/>PDF · DOCX · Markdown]
```

The pipeline is a [LangGraph](https://langchain-ai.github.io/langgraph/) `StateGraph` (`backend/app/graph.py`). Search lives in `backend/app/search.py`, persistence in `backend/app/db.py` (SQLAlchemy + SQLite), exports in `backend/app/export.py`, and the HTTP API in `backend/app/main.py`.

## Tech stack

| Layer | Technology |
|---|---|
| Agent orchestration | LangGraph (`StateGraph`) |
| Backend API | FastAPI + Uvicorn (Python 3.10+) |
| LLM provider | OpenRouter (default model: Llama 3.3 70B Instruct, free tier) |
| Web search | DuckDuckGo (`ddgs`), no API key |
| Academic search | OpenAlex, Crossref, arXiv APIs, no API key |
| Database | SQLite via SQLAlchemy |
| Export | ReportLab (PDF), python-docx (DOCX), Markdown |
| Frontend | Next.js 14 + React 18 + TypeScript + Tailwind CSS |
| Tests | pytest + httpx |

## Quick start

Requirements: **Python 3.10+** and **Node.js 18+**.

### 1. Configure

```bash
cp .env.example .env
```

Then set at least `OPENROUTER_API_KEY` in `.env` (free key from https://openrouter.ai/keys).

| Variable | Required | Default | Purpose |
|---|---|---|---|
| `OPENROUTER_API_KEY` | Yes | — | LLM calls via OpenRouter |
| `OPENROUTER_MODEL` | No | `meta-llama/llama-3.3-70b-instruct:free` | Any OpenRouter model id |
| `CONTACT_EMAIL` | No | `research@example.com` | Polite-pool contact for OpenAlex/Crossref |
| `DATABASE_URL` | No | `sqlite:///./deep_research.db` | SQLAlchemy database URL |
| `NEXT_PUBLIC_API_URL` | No | `http://localhost:8000` | Backend URL used by the frontend |

### 2. Run — Windows (one click)

Double-click `start-all.bat` (or run `start-backend.bat` and `start-frontend.bat` separately). The first run installs dependencies.

### 2. Run — macOS / Linux / manual

Backend (terminal 1):

```bash
cd backend
python -m venv .venv
source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

Frontend (terminal 2):

```bash
cd frontend
npm install
npm run dev
```

### 3. Open

- Frontend: http://localhost:3000
- Backend API docs: http://localhost:8000/docs
- Health check: http://localhost:8000/health

## API overview

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/health` | Health check |
| `POST` | `/api/projects` | Create a project and start research (background task) |
| `GET` | `/api/projects` | List projects |
| `GET` | `/api/projects/{id}` | Project detail: stages, sources, report |
| `DELETE` | `/api/projects/{id}` | Delete a project |
| `GET` | `/api/projects/{id}/export?format=pdf\|docx\|md` | Download the report |

## Tests

```bash
python -m pytest tests -q
```

## Project structure

```text
backend/
  app/
    main.py      FastAPI routes
    graph.py     LangGraph research pipeline
    search.py    DuckDuckGo + OpenAlex / Crossref / arXiv
    db.py        SQLAlchemy models (SQLite)
    export.py    PDF / DOCX / Markdown export
    config.py    Environment configuration
  requirements.txt
frontend/        Next.js + TypeScript + Tailwind UI
tests/           pytest suite
start-*.bat      Windows launchers
```

## Limitations

- Report quality depends on the chosen OpenRouter model; free models can rate-limit (HTTP 429) — retry later or set another `OPENROUTER_MODEL`.
- Search uses keyless public APIs, so result depth is bounded by DuckDuckGo/OpenAlex/Crossref/arXiv responses.
- Citations point to retrieved sources, but always verify important claims against the originals before relying on a report.

## License

Released under the [MIT License](LICENSE).

## Author

**Md. Roni Mahabub** — AI Engineer, Dhaka, Bangladesh.
[GitHub](https://github.com/ronimahabub2021) · [LinkedIn](https://www.linkedin.com/in/roni-mahabub-3a4b6b202/) · [Portfolio](https://roni-mahabub-portfolio.vercel.app/)
