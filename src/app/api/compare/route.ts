import { getNocByCode } from "@/lib/nocRepository";
import { generateStarRewrites } from "@/lib/llm";
import { buildComparison } from "@/lib/matching";
import { redactPII } from "@/lib/redaction";
import { CompareInput } from "@/lib/types";
import { z } from "zod";

const schema = z.object({
  nocCode: z.string().regex(/^\d{5}$/),
  cvText: z.string().min(1),
  bullets: z.array(z.string()).optional(),
  redactionMode: z.boolean().optional(),
});

export async function POST(req: Request) {
  const body = schema.parse((await req.json()) as CompareInput);
  const noc = await getNocByCode(body.nocCode);
  if (!noc) return Response.json({ error: "NOC not found" }, { status: 404 });

  const effectiveCv = body.redactionMode ? redactPII(body.cvText) : body.cvText;
  const base = buildComparison(effectiveCv, noc);
  const bullets = body.bullets?.length
    ? body.bullets
    : body.cvText.split(/\n|\./).map((v) => v.trim()).filter(Boolean).slice(0, 7);
  const starRewrites = await generateStarRewrites(bullets);

  return Response.json({ ...base, starRewrites });
}
