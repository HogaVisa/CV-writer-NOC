"use client";

import { useState } from "react";

type Suggestion = { code: string; title: string; score: number; rationale: string };

export default function HomePage() {
  const [roleTitle, setRoleTitle] = useState("");
  const [jobPosting, setJobPosting] = useState("");
  const [cvText, setCvText] = useState("");
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [selectedNoc, setSelectedNoc] = useState<string>("");
  const [compareResult, setCompareResult] = useState<any>(null);
  const [redactionMode, setRedactionMode] = useState(true);

  const runSuggest = async () => {
    const res = await fetch("/api/noc/suggest", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ roleTitle, jobPosting, cvText }),
    });
    const data = await res.json();
    setSuggestions(data.suggestions ?? []);
  };

  const runCompare = async () => {
    const bullets = cvText.split("\n").filter(Boolean).slice(0, 7);
    const res = await fetch("/api/compare", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ nocCode: selectedNoc, cvText, bullets, redactionMode }),
    });
    setCompareResult(await res.json());
  };

  return (
    <main className="max-w-6xl mx-auto p-6 space-y-6">
      <h1 className="text-3xl font-bold">CV Revision (NOC 2021 + STAR)</h1>
      <p className="bg-amber-100 text-amber-950 p-3 rounded-md text-sm">
        Privacy notice: CV text stays local unless you enable API calls.
      </p>

      <section className="grid md:grid-cols-2 gap-4 bg-white p-4 rounded-lg border">
        <div className="space-y-3">
          <h2 className="text-xl font-semibold">A) NOC Picker</h2>
          <input value={roleTitle} onChange={(e) => setRoleTitle(e.target.value)} placeholder="Target role title" className="w-full" />
          <textarea value={jobPosting} onChange={(e) => setJobPosting(e.target.value)} placeholder="Optional job posting" rows={5} className="w-full" />
          <textarea value={cvText} onChange={(e) => setCvText(e.target.value)} placeholder="Client CV responsibilities" rows={9} className="w-full" />
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={redactionMode} onChange={(e) => setRedactionMode(e.target.checked)} /> Redaction mode before LLM calls
          </label>
          <button onClick={runSuggest} className="bg-slate-900 text-white px-4 py-2 rounded-md">Suggest top 10 NOCs</button>
        </div>
        <div>
          <h3 className="font-semibold mb-2">Suggestions</h3>
          <div className="space-y-2">
            {suggestions.map((s) => (
              <button key={s.code} onClick={() => setSelectedNoc(s.code)} className={`w-full text-left border rounded-md p-2 ${selectedNoc === s.code ? "border-blue-600 bg-blue-50" : ""}`}>
                <div className="font-medium">{s.code} - {s.title}</div>
                <div className="text-sm">Score: {s.score} | {s.rationale}</div>
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-white p-4 rounded-lg border space-y-3">
        <h2 className="text-xl font-semibold">B) Comparison Results</h2>
        <button disabled={!selectedNoc} onClick={runCompare} className="bg-blue-600 disabled:bg-slate-400 text-white px-4 py-2 rounded-md">
          Compare CV vs selected NOC ({selectedNoc || "none"})
        </button>

        {compareResult && (
          <div className="space-y-3 text-sm">
            <div className="p-3 border rounded-md">Match score: <strong>{compareResult.matchScore}</strong></div>
            <pre className="bg-slate-50 border p-3 rounded-md overflow-auto">{JSON.stringify(compareResult.subScores, null, 2)}</pre>
            <pre className="bg-slate-50 border p-3 rounded-md overflow-auto">{JSON.stringify(compareResult.matchedDuties, null, 2)}</pre>
            <pre className="bg-slate-50 border p-3 rounded-md overflow-auto">{JSON.stringify(compareResult.missingDuties, null, 2)}</pre>
            <pre className="bg-slate-50 border p-3 rounded-md overflow-auto">{JSON.stringify(compareResult.overreachFlags, null, 2)}</pre>
            <h3 className="font-semibold">STAR rewrites</h3>
            <pre className="bg-slate-50 border p-3 rounded-md overflow-auto">{JSON.stringify(compareResult.starRewrites, null, 2)}</pre>
          </div>
        )}
      </section>
    </main>
  );
}
