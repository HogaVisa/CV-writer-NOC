import { getNocByCode } from "@/lib/nocRepository";

export async function GET(_: Request, { params }: { params: { code: string } }) {
  const record = await getNocByCode(params.code);
  if (!record) return Response.json({ error: "NOC not found" }, { status: 404 });
  return Response.json(record);
}
