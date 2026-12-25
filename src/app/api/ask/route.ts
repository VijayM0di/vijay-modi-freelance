import { ApiError, GoogleGenAI } from "@google/genai";
import { limiter } from "@/server/limit";
import { persona } from "@/server/v";

export const runtime = "nodejs";
export const maxDuration = 30;

const MODEL = process.env.ASK_MODEL || "gemini-flash-lite-latest";
const MAX_QUESTION = 300;
const MAX_HISTORY = 6;
const MAX_TURN = 600;

const SYSTEM = `${persona}

Answer in at most four short sentences, without markdown.`;

const tooMany = limiter(8, 10 * 60 * 1000);
const fail = (error: string, status: number) => Response.json({ error }, { status });

/** The last few messages, so follow-up questions make sense. They come from the browser, so keep them short. */
function earlier(history: unknown) {
  if (!Array.isArray(history)) return [];
  return history.slice(-MAX_HISTORY).flatMap((turn) =>
    typeof turn?.text === "string" && (turn.from === "you" || turn.from === "ai")
      ? [{ role: turn.from === "you" ? "user" : "model", parts: [{ text: turn.text.slice(0, MAX_TURN) }] }]
      : [],
  );
}

export async function POST(request: Request) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return fail("not_configured", 503);

  const body = await request.json().catch(() => null);
  const question = typeof body?.question === "string" ? body.question.trim() : "";
  if (!question || question.length > MAX_QUESTION) return fail("bad_question", 400);
  if (tooMany(request)) return fail("slow_down", 429);

  try {
    const ai = new GoogleGenAI({ apiKey, apiVersion: "v1beta" });
    const response = await ai.models.generateContent({
      model: MODEL,
      contents: [...earlier(body.history), { role: "user", parts: [{ text: question }] }],
      config: { systemInstruction: SYSTEM, maxOutputTokens: 1024, temperature: 0.3 },
    });
    const answer = response.text?.trim();
    return answer ? Response.json({ answer }) : fail("no_answer", 502);
  } catch (error) {
    const status = error instanceof ApiError ? error.status : 0;
    console.error("ask failed", status, error instanceof Error ? error.message : error);
    return status === 429 ? fail("slow_down", 429) : fail("unavailable", 502);
  }
}
