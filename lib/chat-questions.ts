import { getDb } from "@/lib/db";

/**
 * answered: the assistant replied from the document.
 * unanswered: it said it didn't know (a gap to fill in content/about-me.md).
 * failed: Gemini errored or timed out, so the visitor got no answer.
 */
export type QuestionStatus = "answered" | "unanswered" | "failed";

/** A visitor's chat question, kept so the knowledge document can be improved. No visitor data. */
export interface ChatQuestion {
  question: string;
  reply: string | null;
  status: QuestionStatus;
  createdAt: Date;
}

export const CHAT_QUESTIONS_COLLECTION = "chat_questions";
const RETENTION_SECONDS = 180 * 24 * 60 * 60; // questions are deleted after 180 days

declare global {
  var __chatQuestionIndexes: Promise<unknown> | undefined;
}

/** Saves one question. Never throws: losing a log entry must not affect the chat. */
export async function saveChatQuestion(entry: Omit<ChatQuestion, "createdAt">): Promise<void> {
  try {
    const collection = (await getDb()).collection<ChatQuestion>(CHAT_QUESTIONS_COLLECTION);
    // Created once per server instance; MongoDB's TTL index deletes old questions automatically.
    globalThis.__chatQuestionIndexes ??= Promise.all([
      collection.createIndex({ createdAt: 1 }, { expireAfterSeconds: RETENTION_SECONDS }),
      collection.createIndex({ status: 1, createdAt: -1 }),
    ]).catch((error: unknown) => {
      globalThis.__chatQuestionIndexes = undefined;
      throw error;
    });
    await globalThis.__chatQuestionIndexes;
    await collection.insertOne({ ...entry, createdAt: new Date() });
  } catch (error) {
    console.error("Couldn't save the chat question", error);
  }
}
