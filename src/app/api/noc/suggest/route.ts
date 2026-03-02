import { getAllNocs } from "@/lib/nocRepository";
import { scoreSuggestion } from "@/lib/matching";
import { NocSuggestInput } from "@/lib/types";
import { z } from "zod";

const schema = z.object({
  roleTitle: z.string().min(1),
  jobPosting: z.string().optional(),
  cvText: z.string().min(1),
});

export async function POST(req: Request) {
  const body = schema.parse((await req.json()) as NocSuggestInput);
  const q = `${body.roleTitle} ${body.jobPosting ?? ""} ${body.cvText}`;
  const all = await getAllNocs();
  const suggestions = all
    .map((noc) => ({ ...scoreSuggestion(q, noc), noc }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 10)
    .map((x) => ({ code: x.noc.noc, title: x.noc.title, score: x.score, rationale: x.rationale }));

  return Response.json({ suggestions });
}
