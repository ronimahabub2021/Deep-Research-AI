# Deep Research AI

AI research assistant: plans a topic, searches the web (DuckDuckGo) and academic sources (OpenAlex, Crossref, arXiv),
analyses the evidence and writes a cited report, exportable as PDF, DOCX and Markdown.

Stack: Next.js + TypeScript + Tailwind (frontend), FastAPI + LangGraph + SQLite (backend), OpenRouter (LLM).

## Setup (Windows)
Requirements: Python 3.10+, Node.js 18+.

1. Copy `.env.example` to `.env` and set `OPENROUTER_API_KEY` (free key from https://openrouter.ai/keys).
   Optionally change `OPENROUTER_MODEL` (default is a free model) and set `CONTACT_EMAIL` (used for polite OpenAlex/Crossref requests).
2. Double-click `start-all.bat`, or run `start-backend.bat` and `start-frontend.bat` separately.
   The first run installs dependencies.

## URLs
- App: http://localhost:3000
- API docs: http://localhost:8000/docs
- Health: http://localhost:8000/health

## Tests
`cd backend` then `.venv\Scripts\activate` then `python -m pytest ..\tests`

## Notes
- API keys live only in the backend `.env`. The frontend never sees them.
- Without a key, a research run fails at the planning step with a clear message. No fake results are produced.
- The backend tests stub the search and AI calls to check orchestration, citations and exports. A real run needs internet access and a valid key.
- PDF export uses a Latin-only font, so Bangla text will not render in PDF.
