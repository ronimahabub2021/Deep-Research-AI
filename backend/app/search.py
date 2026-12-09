import re
import xml.etree.ElementTree as ET
import requests
from bs4 import BeautifulSoup
from .config import CONTACT_EMAIL
H = {"User-Agent": f"DeepResearchAI/1.0 ({CONTACT_EMAIL})"}
def _s(kind, title="", url="", abstract="", authors="", year="", doi="", venue=""):
    return dict(kind=kind, title=title.strip(), url=url or "", abstract=abstract.strip(), authors=authors, year=str(year or ""), doi=doi or "", venue=venue or "")
def ddg(q, n=5):
    from ddgs import DDGS
    return [_s("web", r.get("title", ""), r.get("href", ""), r.get("body", "")) for r in DDGS().text(q, max_results=n)]
def openalex(q, n=5):
    p = {"search": q, "per-page": n}
    if CONTACT_EMAIL: p["mailto"] = CONTACT_EMAIL
    r = requests.get("https://api.openalex.org/works", params=p, headers=H, timeout=20); r.raise_for_status()
    out = []
    for w in r.json().get("results", []):
        inv = w.get("abstract_inverted_index") or {}
        ab = " ".join(k for _, k in sorted((i, k) for k, v in inv.items() for i in v))
        doi = (w.get("doi") or "").replace("https://doi.org/", "")
        src = ((w.get("primary_location") or {}).get("source") or {}).get("display_name") or ""
        au = ", ".join(a["author"]["display_name"] for a in w.get("authorships", [])[:6])
        out.append(_s("academic", w.get("title") or "", w.get("doi") or w.get("id"), ab, au, w.get("publication_year"), doi, src))
    return out
def crossref(q, n=5):
    r = requests.get("https://api.crossref.org/works", params={"query": q, "rows": n}, headers=H, timeout=20); r.raise_for_status()
    out = []
    for w in r.json()["message"]["items"]:
        au = ", ".join(f'{a.get("given", "")} {a.get("family", "")}'.strip() for a in w.get("author", [])[:6])
        yr = ((w.get("issued") or {}).get("date-parts") or [[None]])[0][0]
        out.append(_s("academic", (w.get("title") or [""])[0], w.get("URL", ""), re.sub("<[^>]+>", "", w.get("abstract", "")), au, yr, w.get("DOI", ""), (w.get("container-title") or [""])[0]))
    return out
def arxiv(q, n=5):
    r = requests.get("https://export.arxiv.org/api/query", params={"search_query": f"all:{q}", "max_results": n}, headers=H, timeout=20); r.raise_for_status()
    ns = {"a": "http://www.w3.org/2005/Atom"}; out = []
    for e in ET.fromstring(r.content).findall("a:entry", ns):
        g = lambda t: (e.findtext(f"a:{t}", "", ns) or "").replace("\n", " ")
        au = ", ".join(a.findtext("a:name", "", ns) for a in e.findall("a:author", ns)[:6])
        out.append(_s("academic", g("title"), g("id"), g("summary"), au, g("published")[:4], "", "arXiv"))
    return out
def fetch_text(url, limit=4000):
    r = requests.get(url, headers=H, timeout=15)
    if r.status_code != 200 or "html" not in r.headers.get("content-type", ""): return ""
    soup = BeautifulSoup(r.text, "html.parser")
    for t in soup(["script", "style", "nav", "footer", "header"]): t.decompose()
    return " ".join(p.get_text(" ", strip=True) for p in soup.find_all("p"))[:limit]
