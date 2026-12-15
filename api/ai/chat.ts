import { z } from "zod";

declare const process: { env: Record<string, string | undefined> };

type Request = { method?: string; body?: unknown; headers?: Record<string, string | undefined> };
type Response = {
  status: (code: number) => Response;
  setHeader: (name: string, value: string) => void;
  json: (body: unknown) => void;
};

const requestSchema = z.object({
  message: z.string().trim().min(1).max(2000),
  context: z.string().max(300).optional().default(""),
  history: z.array(z.object({
    role: z.enum(["user", "assistant"]),
    content: z.string().max(3000),
  })).max(8).optional().default([]),
});

const buckets = new Map<string, { count: number; reset: number }>();
function rateLimit(key: string, limit = 20, windowMs = 60_000) {
  const now = Date.now();
  const entry = buckets.get(key);
  if (!entry || entry.reset < now) { buckets.set(key, { count: 1, reset: now + windowMs }); return true; }
  if (entry.count >= limit) return false;
  entry.count += 1; return true;
}

export default async function handler(req: Request, res: Response) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: { code: "METHOD_NOT_ALLOWED", message: "Use POST for assistant requests." } });
  }

  const ip = (req.headers?.["x-forwarded-for"] || "unknown").toString().slice(0, 64);
  if (!rateLimit(ip)) {
    return res.status(429).json({ error: { code: "RATE_LIMITED", message: "Too many requests. Please wait a moment and try again." } });
  }

  const parsed = requestSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: { code: "INVALID_REQUEST", message: "Enter a question of up to 2,000 characters." } });
  }

  const apiKey = process.env.AI_API_KEY;
  const searchKey = process.env.SEARCH_API_KEY; // optional research provider (not configured by default)
  if (!apiKey) {
    return res.status(200).json({
      demo: true,
      searched: false,
      answer:
        "Demo mode (no AI provider configured).\n\n" +
        "Direct answer: I can't provide a sourced factual answer yet because no server-side AI provider key is configured.\n\n" +
        "What you can do now: open the celebrity profile to see linked sources, or configure AI_API_KEY on the server. " +
        (parsed.data.context ? `Context received: ${parsed.data.context}. ` : "") +
        "No web search was performed and no sources were checked.",
      citations: [],
      uncertainties: ["No live AI provider configured.", "No live web research/search provider configured.", "No sources were retrieved for this answer."],
      followUps: ["How do I configure the AI provider?", "Show me the sourced profile for this celebrity.", "Compare two celebrities using documented metrics."],
    });
  }

  const endpoint = process.env.AI_API_URL || "https://api.openai.com/v1/chat/completions";
  const model = process.env.AI_MODEL || "gpt-4o-mini";
  const system = [
    "You are the Cele research assistant. Be careful, concise, and evidence-aware.",
    "Distinguish verified facts, reported information, estimates, opinions, and unknowns.",
    "Never invent citations, URLs, awards, quotations, or financial figures.",
    "If evidence is weak or conflicting, say so plainly.",
    "Do not present net worth as audited fact; label as estimate when relevant.",
    searchKey ? "A research provider may be configured, but this endpoint currently does not attach live search results. Do not claim you performed live search unless sources are explicitly provided." : "No live web research/search provider is configured. Never claim that you searched the web.",
    "Format response as plain text with short sections: Direct answer, Evidence/notes, Uncertainties.",
    parsed.data.context ? `User context: ${parsed.data.context}.` : "",
  ].filter(Boolean).join(" ");

  const messages = [
    { role: "system", content: system },
    ...parsed.data.history,
    { role: "user", content: parsed.data.message },
  ];

  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({ model, messages, temperature: 0.2, max_tokens: 700 }),
      signal: AbortSignal.timeout(20_000),
    });
    if (!response.ok) {
      return res.status(response.status === 429 ? 429 : 502).json({
        error: {
          code: response.status === 429 ? "RATE_LIMITED" : "PROVIDER_UNAVAILABLE",
          message: response.status === 429
            ? "The AI provider quota is temporarily exhausted. Please try again later."
            : "The AI provider could not complete this request. Please try again later.",
        },
      });
    }
    const result = await response.json() as { choices?: Array<{ message?: { content?: string } }> };
    const answer = result.choices?.[0]?.message?.content?.trim();
    if (!answer) return res.status(502).json({ error: { code: "EMPTY_RESPONSE", message: "The AI provider returned an empty response." } });
    return res.status(200).json({
      demo: false,
      searched: false,
      answer,
      citations: [],
      uncertainties: ["No live web search was performed by this endpoint. Verify important claims using the linked profile sources."],
      followUps: ["Can you show the sources for this?", "What is verified vs estimated here?", "Compare this with another celebrity."],
    });
  } catch {
    return res.status(502).json({ error: { code: "PROVIDER_UNAVAILABLE", message: "The AI provider timed out or could not be reached. Please try again later." } });
  }
}
