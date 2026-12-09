import { getDb } from "@/lib/db";

/** The one document the chat assistant answers from, uploaded by `npm run knowledge:upload`. */
export interface KnowledgeDocument {
  _id: string;
  content: string;
  updatedAt: Date;
}

export const KNOWLEDGE_COLLECTION = "knowledge";
export const KNOWLEDGE_ID = "about-me";

const CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes
const ERROR_RETRY_MS = 30 * 1000; // retry sooner after a database error

declare global {
  var __knowledgeCache: { content: string | null; expiresAt: number } | undefined;
}

/**
 * Returns the knowledge Markdown, cached in memory for 5 minutes so the database
 * isn't queried on every question. Returns null when the database is unreachable
 * or the document is missing, so the caller can fall back to the built-in profile.
 */
export async function getKnowledge(): Promise<string | null> {
  const cached = globalThis.__knowledgeCache;
  if (cached && cached.expiresAt > Date.now()) return cached.content;

  let content: string | null = null;
  let ttl = CACHE_TTL_MS;
  try {
    const db = await getDb();
    const doc = await db
      .collection<KnowledgeDocument>(KNOWLEDGE_COLLECTION)
      .findOne({ _id: KNOWLEDGE_ID });
    content = doc?.content.trim() || null;
  } catch (error) {
    console.error("Couldn't load the chat knowledge document", error);
    ttl = ERROR_RETRY_MS;
  }

  // A miss is cached too, so a missing document doesn't cost a query per question.
  globalThis.__knowledgeCache = { content, expiresAt: Date.now() + ttl };
  return content;
}
