import { z } from "zod";
type Req = { method?: string; body?: unknown };
type Res = { status: (c: number) => Res; setHeader: (n: string, v: string) => void; json: (b: unknown) => void };
const schema = z.object({ left: z.string().min(1).max(120), right: z.string().min(1).max(120), question: z.string().max(500).optional() });
export default async function handler(req: Req, res: Res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") { res.setHeader("Allow", "POST"); return res.status(405).json({ error: { code: "METHOD_NOT_ALLOWED", message: "Use POST." } }); }
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: { code: "INVALID_REQUEST", message: "Invalid compare request." } });
  if (!process.env.AI_API_KEY) {
    return res.status(200).json({ demo: true, searched: false, answer: `Demo mode: cannot generate a live AI comparison for ${parsed.data.left} vs ${parsed.data.right}. Configure AI_API_KEY on the server. No web search was performed.`, citations: [], uncertainties: ["No AI provider configured.", "No live research performed."], followUps: [] });
  }
  return res.status(501).json({ error: { code: "NOT_IMPLEMENTED", message: "AI compare endpoint is scaffolded. Route through the same provider abstraction as /api/ai/chat and add research/citation retrieval." } });
}
