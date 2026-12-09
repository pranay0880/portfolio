// Lists the questions visitors asked the chat assistant, newest first, grouped by status.
// Usage: npm run questions:list [-- --days 30]
// Unanswered ones are gaps to fill in content/about-me.md (then run npm run knowledge:upload).
import { config } from "dotenv";
import { MongoClient } from "mongodb";

// Keep in step with CHAT_QUESTIONS_COLLECTION in lib/chat-questions.ts.
const COLLECTION = "chat_questions";
const STATUSES = [
  ["unanswered", "Unanswered (add these to about-me.md)"],
  ["failed", "Failed (Gemini errored; the visitor got no answer)"],
  ["answered", "Answered"],
];

config({ path: [".env.local", ".env"], quiet: true });

const uri = process.env.MONGODB_URI;
if (!uri) {
  console.error("MONGODB_URI is not set. Add it to .env.local or .env.");
  process.exit(1);
}

const daysFlag = process.argv.indexOf("--days");
const days = daysFlag === -1 ? 30 : Number(process.argv[daysFlag + 1]);
if (!Number.isFinite(days) || days <= 0) {
  console.error("--days needs a positive number.");
  process.exit(1);
}
const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

const client = new MongoClient(uri);
try {
  await client.connect();
  const questions = await client
    .db()
    .collection(COLLECTION)
    .find({ createdAt: { $gte: since } })
    .sort({ createdAt: -1 })
    .toArray();

  console.log(`${questions.length} questions in the last ${days} days.`);
  for (const [status, heading] of STATUSES) {
    const group = questions.filter((q) => q.status === status);
    if (group.length === 0) continue;
    console.log(`\n## ${heading}: ${group.length}\n`);
    for (const q of group) {
      console.log(`- ${q.createdAt.toISOString().slice(0, 16).replace("T", " ")}  ${q.question}`);
      if (status === "answered") console.log(`    -> ${q.reply.replace(/\s+/g, " ")}`);
    }
  }
} finally {
  await client.close();
}
