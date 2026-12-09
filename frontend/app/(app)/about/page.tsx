import { STAGES } from "@/lib/api";

export default function About() {
  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold">About Deep Research AI</h1>
      <div className="card space-y-3 text-sm leading-6">
        <p>
          Deep Research AI plans a research project, gathers sources from the web (DuckDuckGo) and from academic
          databases (OpenAlex, Crossref, arXiv), analyses the evidence and writes a structured report. The workflow is
          orchestrated with LangGraph on a FastAPI backend.
        </p>
        <p>
          References are generated from the metadata of sources that were actually retrieved. Citations in the text that
          do not match a retrieved source are removed. The AI model can still misread or overstate a source, so check
          important claims against the linked originals.
        </p>
      </div>
      <div className="card">
        <h2 className="mb-2 font-semibold">Pipeline</h2>
        <ol className="list-decimal space-y-1 pl-5 text-sm">
          {STAGES.map(([k, l]) => <li key={k}>{l}</li>)}
        </ol>
      </div>
      <div className="card text-sm">
        <h2 className="mb-2 font-semibold">Limitations</h2>
        <ul className="list-disc space-y-1 pl-5">
          <li>Quality depends on the free OpenRouter model you choose and on search results available at run time.</li>
          <li>Free models can be rate limited or return malformed output, which fails the run with a clear message.</li>
          <li>PDF export uses a Latin-only font, so Bangla text will not render in PDF (DOCX and Markdown are fine).</li>
        </ul>
      </div>
    </div>
  );
}
