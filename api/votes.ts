import { z } from "zod";
type Req = { method?: string; body?: unknown };
type Res = { status: (c: number) => Res; setHeader: (n: string, v: string) => void; json: (b: unknown) => void };
const schema = z.object({ matchupId: z.string().min(1).max(120), choice: z.enum(["a", "b"]) });
export default async function handler(req: Req, res: Res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") { res.setHeader("Allow", "POST"); return res.status(405).json({ error: { code: "METHOD_NOT_ALLOWED", message: "Use POST." } }); }
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: { code: "INVALID_REQUEST", message: "Invalid vote payload." } });
  // Production: verify Firebase ID token, enforce one-vote-per-user in a transaction, rate limit.
  // Not enabled in demo because Firebase Admin credentials are not configured.
  if (!process.env.FIREBASE_SERVICE_ACCOUNT_JSON) {
    return res.status(501).json({ error: { code: "NOT_CONFIGURED", message: "Voting API is not configured. Add FIREBASE_SERVICE_ACCOUNT_JSON on the server and use Firebase Admin to validate tokens and enforce one-vote-per-user transactions." } });
  }
  return res.status(501).json({ error: { code: "NOT_IMPLEMENTED", message: "Server-side vote transaction requires Firebase Admin setup. See README." } });
}
