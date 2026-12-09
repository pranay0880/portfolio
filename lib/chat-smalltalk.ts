import { profile } from "@/lib/content";

const firstName = profile.name.split(" ")[0];

// Whole-message small talk answered instantly, without a Gemini call or a rate-limit hit.
const SMALL_TALK: { pattern: RegExp; reply: string }[] = [
  {
    pattern:
      /^(hi+|hey+|hello+|helo|hiya|yo|hola|namaste|sup|what'?s up|good (morning|afternoon|evening|day))( there| vegapunk)?$/,
    reply: `Hello! I'm Vegapunk, your guide to ${profile.name}'s portfolio. Ask me about his experience, skills or projects.`,
  },
  {
    pattern:
      /^(thanks|thank you|thank u|thx|ty|cool|great|nice|awesome|ok|okay|got it)( so much| a lot| vegapunk)?$/,
    reply: `Happy to help! Anything else you'd like to know about ${firstName}?`,
  },
  {
    pattern: /^(bye|goodbye|see you|see ya|cya)( vegapunk)?$/,
    reply: `Bye! If you'd like to talk to ${firstName} directly, reach him at ${profile.email}.`,
  },
  {
    pattern: /^(who are you|what are you|what can you do|help)$/,
    reply: `I'm Vegapunk, a droid assistant on ${profile.name}'s portfolio. Ask me about his experience, skills, projects or how to contact him.`,
  },
];

/** Returns a canned reply when the whole message is small talk, otherwise null. */
export function getSmallTalkReply(message: string): string | null {
  const normalized = message
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s']/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
  return SMALL_TALK.find(({ pattern }) => pattern.test(normalized))?.reply ?? null;
}
