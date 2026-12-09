import io, re
from xml.sax.saxutils import escape
def ref(s, style):
    u = f"https://doi.org/{s.doi}" if s.doi else (s.url or "")
    au, yr, v = s.authors or "", s.year or "n.d.", s.venue or ""
    if style == "ieee":
        return f"[{s.n}] " + (f"{au}, " if au else "") + f'"{s.title}," ' + (f"{v}, " if v else "") + (f"{s.year}. " if s.year else "") + (f"[Online]. Available: {u}" if u else "")
    return f"[{s.n}] " + (f"{au} " if au else "") + f"({yr}). {s.title}." + (f" {v}." if v else "") + (f" {u}" if u else "")
def build_markdown(topic, body, sources, style="apa"):
    return f"# {topic}\n\n{body.strip()}\n\n## References\n\n" + "\n".join(f"- {ref(s, style)}" for s in sources) + "\n"
def _inl(t): return re.sub(r"\*\*(.+?)\*\*", r"<b>\1</b>", escape(t))
def to_pdf(md):
    from reportlab.lib.styles import getSampleStyleSheet
    from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer
    from reportlab.lib.pagesizes import A4
    st, buf, f = getSampleStyleSheet(), io.BytesIO(), []
    for ln in md.splitlines():
        t = ln.strip()
        if not t: f.append(Spacer(1, 6))
        elif t.startswith("# "): f.append(Paragraph(_inl(t[2:]), st["Title"]))
        elif t.startswith("### "): f.append(Paragraph(_inl(t[4:]), st["Heading3"]))
        elif t.startswith("## "): f.append(Paragraph(_inl(t[3:]), st["Heading2"]))
        elif t[:2] in ("- ", "* "): f.append(Paragraph("&bull; " + _inl(t[2:]), st["BodyText"]))
        else: f.append(Paragraph(_inl(t), st["BodyText"]))
    SimpleDocTemplate(buf, pagesize=A4).build(f); return buf.getvalue()
def to_docx(md):
    from docx import Document
    d, buf = Document(), io.BytesIO()
    for ln in md.splitlines():
        t = ln.strip().replace("**", "")
        if not t: continue
        if t.startswith("### "): d.add_heading(t[4:], 3)
        elif t.startswith("## "): d.add_heading(t[3:], 2)
        elif t.startswith("# "): d.add_heading(t[2:], 0)
        elif t[:2] in ("- ", "* "): d.add_paragraph(t[2:], style="List Bullet")
        else: d.add_paragraph(t)
    d.save(buf); return buf.getvalue()
