// Uploads content/about-me.md as the chat assistant's knowledge document.
// Usage: npm run knowledge:upload [-- path/to/file.md]
// Needs MONGODB_URI in .env.local or .env. The site picks the change up within 5 minutes.
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { config } from "dotenv";
import { MongoClient } from "mongodb";

// Keep in step with KNOWLEDGE_COLLECTION and KNOWLEDGE_ID in lib/knowledge.ts.
const COLLECTION = "knowledge";
const DOCUMENT_ID = "about-me";

config({ path: [".env.local", ".env"], quiet: true });

const uri = process.env.MONGODB_URI;
if (!uri) {
  console.error("MONGODB_URI is not set. Add it to .env.local or .env.");
  process.exit(1);
}

const file = resolve(process.argv[2] ?? "content/about-me.md");
const content = (await readFile(file, "utf8")).trim();
if (!content) {
  console.error(`${file} is empty; nothing uploaded.`);
  process.exit(1);
}

const client = new MongoClient(uri);
try {
  await client.connect();
  await client
    .db()
    .collection(COLLECTION)
    .updateOne(
      { _id: DOCUMENT_ID },
      { $set: { content, updatedAt: new Date() } },
      { upsert: true },
    );
  console.log(`Uploaded ${file} (${content.length} characters) to ${COLLECTION}/${DOCUMENT_ID}.`);
} finally {
  await client.close();
}
