import { z } from "zod";
type Req = { method?: string; body?: unknown };
type Res = { status: (c: number) => Res; setHeader: (n: string, v: string) => void; json: (b: unknown) => void };
const schema = z.object({ query: z.string().min(1).max(300) });
export default async function handler(req: Req, res: Res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") { res.setHeader("Allow", "POST"); return res.status(405).json({ error: { code: "METHOD_NOT_ALLOWED", message: "Use POST." } }); }
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: { code: "INVALID_REQUEST", message: "Invalid research request." } });
  // Honest fallback: no research provider configured.
  return res.status(200).json({ demo: true, searched: false, results: [], message: "No research/search provider is configured. Set SEARCH_API_KEY and implement a provider adapter to enable live sourced research." });
}
