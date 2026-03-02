import { NocRecord } from "./types";

const tokenize = (s: string) => s.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);

export function scoreSuggestion(input: string, noc: NocRecord): { score: number; rationale: string } {
  const qTokens = new Set(tokenize(input));
  const titleTokens = tokenize(noc.title);
  const dutyTokens = tokenize(noc.mainDuties.join(" "));

  const titleHits = titleTokens.filter((t) => qTokens.has(t)).length;
  const dutyHits = dutyTokens.filter((t) => qTokens.has(t)).length;
  const score = Math.min(100, Math.round(titleHits * 8 + dutyHits * 1.2));

  return {
    score,
    rationale: `Title hits: ${titleHits}, duty keyword hits: ${dutyHits}`,
  };
}

export function buildComparison(cvText: string, noc: NocRecord) {
  const cv = cvText.toLowerCase();
  const matchedDuties = noc.mainDuties
    .filter((d) => tokenize(d).some((t) => cv.includes(t)))
    .slice(0, 8)
    .map((d) => ({ duty: d, evidence: `Potential evidence from CV matching keywords in: ${d}` }));

  const missingDuties = noc.mainDuties.filter((d) => !matchedDuties.find((m) => m.duty === d)).slice(0, 7);
  const overreachFlags = tokenize(cvText)
    .filter((t) => t.length > 8 && !noc.mainDuties.join(" ").toLowerCase().includes(t))
    .slice(0, 5)
    .map((t) => `Possible overreach term outside NOC scope: ${t}`);

  const titleAlignment = Math.min(20, tokenize(noc.title).filter((t) => cv.includes(t)).length * 4);
  const dutiesCoverage = Math.min(50, matchedDuties.length * 10);
  const requirementsPlausibility = 12;
  const redFlags = Math.max(0, 10 - overreachFlags.length * 2);
  const matchScore = titleAlignment + dutiesCoverage + requirementsPlausibility + redFlags;

  return {
    matchScore,
    subScores: {
      titleAlignment,
      dutiesCoverage,
      requirementsPlausibility,
      redFlags,
      note: "Requirements plausibility is non-determinative; officer discretion.",
    },
    matchedDuties,
    missingDuties,
    overreachFlags,
  };
}
