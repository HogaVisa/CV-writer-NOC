import { searchNocs } from "@/lib/nocRepository";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q") ?? "";
  const results = await searchNocs(q);
  return Response.json({ results });
}
