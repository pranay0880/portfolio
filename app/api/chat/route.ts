import { after, NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { buildSystemPrompt, isDontKnowReply } from "@/lib/chat-prompt";
import { saveChatQuestion, type QuestionStatus } from "@/lib/chat-questions";
import { getKnowledge } from "@/lib/knowledge";
import { getSmallTalkReply } from "@/lib/chat-smalltalk";

export const runtime = "nodejs";
// Room for the 45s Gemini budget plus the database check, so serverless hosts don't kill it first.
export const maxDuration = 70;

// gemini-3.8-flash took minutes (or never answered) on this key; flash-lite answers in seconds.
const MODEL = "gemini-3.5-flash-lite";
const WINDOW_MS = 60 * 60 * 1000; // 1 hour
const MAX_QUESTIONS_PER_WINDOW = 20;
// Accepts up to 10 messages (older open tabs still send 10) but only sends the last 6 to Gemini.
const MAX_HISTORY = 10;
const MAX_HISTORY_SENT = 6;
const GEMINI_TIMEOUT_MS = 45 * 1000; // total budget across all retries
// Gemini normally answers in about a second, but some requests hang for 30s+ while a
// fresh retry comes back quickly. So each attempt is cut off early, except the last,
// which gets whatever is left of the budget.
const ATTEMPT_TIMEOUT_MS = 10 * 1000;
const MAX_ATTEMPTS = 4;

const chatSchema = z.object({
  messages: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string().trim().min(1).max(500),
      }),
    )
    .min(1)
    .max(MAX_HISTORY),
});

function getClientIp(request: NextRequest): string | null {
  const forwardedFor = request.headers.get("x-forwarded-for");
  if (forwardedFor) return forwardedFor.split(",")[0]?.trim() ?? null;
  return null;
}

// Counts questions per IP in MongoDB; in-memory counters don't survive serverless invocations.
async function isChatRateLimited(ipAddress: string | null): Promise<boolean> {
  if (!ipAddress) return false;
  const usage = (await getDb()).collection<{ ipAddress: string; createdAt: Date }>("chat_usage");
  await usage.createIndex({ ipAddress: 1, createdAt: -1 });

  const since = new Date(Date.now() - WINDOW_MS);
  const count = await usage.countDocuments({ ipAddress, createdAt: { $gte: since } });
  if (count >= MAX_QUESTIONS_PER_WINDOW) return true;

  await usage.insertOne({ ipAddress, createdAt: new Date() });
  return false;
}

export async function POST(request: NextRequest) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: "Chat is not configured." }, { status: 503 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const parsed = chatSchema.safeParse(body);
  if (!parsed.success || parsed.data.messages.at(-1)?.role !== "user") {
    return NextResponse.json({ error: "Send a question to start." }, { status: 400 });
  }

  // Greetings and thanks don't need the model: answer instantly and don't count them.
  const smallTalk = getSmallTalkReply(parsed.data.messages.at(-1)?.content ?? "");
  if (smallTalk) return NextResponse.json({ reply: smallTalk });

  try {
    if (await isChatRateLimited(getClientIp(request))) {
      return NextResponse.json(
        { error: "You've reached the question limit for now. Please try again later." },
        { status: 429 },
      );
    }
  } catch {
    return NextResponse.json({ error: "Chat is unavailable right now." }, { status: 503 });
  }

  // Save every counted question once the response is sent, so it never slows the reply.
  // It stays "failed" unless an answer below fills it in.
  const outcome: { reply: string | null; status: QuestionStatus } = {
    reply: null,
    status: "failed",
  };
  const question = parsed.data.messages.at(-1)?.content ?? "";
  after(() => saveChatQuestion({ question, ...outcome }));

  // Trim history to save tokens, and start on a visitor turn so the conversation reads in order.
  const recent = parsed.data.messages.slice(-MAX_HISTORY_SENT);
  if (recent[0]?.role === "assistant") recent.shift();

  const contents = recent.map((m) => ({
    role: m.role === "assistant" ? "model" : "user",
    parts: [{ text: m.content }],
  }));

  // Falls back to the built-in profile when the knowledge document can't be loaded.
  const knowledge = await getKnowledge();

  const payload = JSON.stringify({
    systemInstruction: { parts: [{ text: buildSystemPrompt(knowledge) }] },
    contents,
    generationConfig: {
      // Thinking tokens count toward the output budget and add minutes of latency; short Q&A doesn't need them.
      maxOutputTokens: 800,
      temperature: 0.3,
      thinkingConfig: { thinkingLevel: "low", includeThoughts: false },
    },
  });

  // Gemini returns 503 during demand spikes and sometimes hangs; retry briefly before giving up.
  let response: Response | null = null;
  let timedOut = false;
  const deadline = Date.now() + GEMINI_TIMEOUT_MS;
  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    const remaining = deadline - Date.now();
    if (remaining <= 0) {
      timedOut = true;
      break;
    }
    const isLastAttempt = attempt === MAX_ATTEMPTS - 1;
    try {
      response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
          body: payload,
          signal: AbortSignal.timeout(
            isLastAttempt ? remaining : Math.min(remaining, ATTEMPT_TIMEOUT_MS),
          ),
        },
      );
      timedOut = false;
    } catch (error) {
      response = null;
      timedOut = error instanceof DOMException && error.name === "TimeoutError";
      // A hung request is retried straight away; waiting wouldn't help it.
      if (timedOut) {
        console.warn(`Gemini attempt ${attempt + 1} timed out; retrying`);
        continue;
      }
    }
    // 429 means a quota is exhausted, so retrying only burns more of it. Retry only 503 (overload).
    if (response?.ok || (response && response.status !== 503)) break;
    await new Promise((resolve) => setTimeout(resolve, 1000 * (attempt + 1)));
  }

  if (!response) {
    if (timedOut) {
      return NextResponse.json(
        { error: "The assistant took too long to answer. Please try again." },
        { status: 504 },
      );
    }
    return NextResponse.json({ error: "Couldn't reach the assistant." }, { status: 502 });
  }

  if (!response.ok) {
    console.error("Gemini request failed", response.status, await response.clone().text());
    if (response.status === 429) {
      return NextResponse.json(
        { error: "The assistant has reached its usage limit for now. Please try again later." },
        { status: 503 },
      );
    }
    const busy = response.status === 503;
    return NextResponse.json(
      {
        error: busy
          ? "The assistant is busy right now. Please try again in a minute."
          : "The assistant is unavailable right now.",
      },
      { status: busy ? 503 : 502 },
    );
  }

  const data = (await response.json()) as {
    candidates?: { content?: { parts?: { text?: string; thought?: boolean }[] } }[];
  };
  const reply = data.candidates?.[0]?.content?.parts
    ?.filter((p) => !p.thought)
    .map((p) => p.text ?? "")
    .join("")
    .trim();

  if (!reply) {
    return NextResponse.json(
      { error: "No answer was generated. Try rephrasing." },
      { status: 502 },
    );
  }

  outcome.reply = reply;
  outcome.status = isDontKnowReply(reply) ? "unanswered" : "answered";
  return NextResponse.json({ reply });
}
