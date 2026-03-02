import { z } from "zod";

const starSchema = z.object({
  original: z.string(),
  rewrite: z.string(),
  star: z.object({ S: z.string(), T: z.string(), A: z.string(), R: z.string() }),
  clarifyingQuestions: z.array(z.string()).length(3),
  guardrails: z.array(z.string()).min(2),
});

export type StarRewrite = z.infer<typeof starSchema>;

export async function generateStarRewrites(bullets: string[]): Promise<StarRewrite[]> {
  if (!process.env.OPENAI_API_KEY) {
    return bullets.slice(0, 7).map((bullet) =>
      starSchema.parse({
        original: bullet,
        rewrite: `${bullet} using STAR framing with measurable outcomes (placeholder - confirm).`,
        star: {
          S: "Situation inferred from bullet.",
          T: "Task stated with role scope.",
          A: "Action rewritten with strong verb.",
          R: "Result placeholder - confirm.",
        },
        clarifyingQuestions: [
          "What measurable result can be added?",
          "Which tools or systems were used?",
          "What timeframe applies to this achievement?",
        ],
        guardrails: ["Do not invent metrics.", "Use placeholder - confirm for unknown values."],
      }),
    );
  }

  // MVP real-call placeholder. Production should call OpenAI Responses API with strict JSON schema.
  return bullets.slice(0, 7).map((b) =>
    starSchema.parse({
      original: b,
      rewrite: `${b} (LLM rewrite unavailable in this MVP build; fallback used).`,
      star: { S: "", T: "", A: "", R: "placeholder - confirm" },
      clarifyingQuestions: ["Confirm KPI?", "Confirm tool?", "Confirm timeline?"],
      guardrails: ["Never fabricate facts.", "Quantify only if user confirms."],
    }),
  );
}
