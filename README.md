# Pranay Dasari - Portfolio

A production-ready personal portfolio built with Next.js (App Router), TypeScript, and Tailwind CSS. The contact form is backed by a real API route, MongoDB Atlas, and Resend for email delivery. A Gemini-powered assistant answers visitors' questions. Hosted on Vercel.

## Stack

- **Framework:** Next.js 16 (App Router, Turbopack) + TypeScript
- **Styling:** Tailwind CSS v4, `next-themes` for light/dark mode
- **Motion/UI:** `framer-motion`, `lucide-react`
- **Forms:** `react-hook-form` + `zod`
- **Database:** MongoDB Atlas via the official `mongodb` driver
- **Email:** Resend + React Email
- **Chat assistant:** Gemini API
- **Hosting:** Vercel

## Getting started

### 1. Install dependencies

```bash
npm install
```

### 2. Environment variables

Copy `.env.example` to `.env` and fill in the values:

| Variable               | Purpose                                                                             |
| ---------------------- | ----------------------------------------------------------------------------------- |
| `MONGODB_URI`          | MongoDB Atlas connection string, including the database name (e.g. `.../portfolio`) |
| `RESEND_API_KEY`       | Resend API key for sending contact-form notification emails                         |
| `CONTACT_FROM_EMAIL`   | Verified "from" address in Resend                                                   |
| `CONTACT_TO_EMAIL`     | Inbox that receives contact form submissions                                        |
| `NEXT_PUBLIC_SITE_URL` | Canonical site URL, used for metadata/sitemap/OG image generation                   |
| `GEMINI_API_KEY`       | Gemini API key for the chat assistant                                               |

### 3. Run the app

```bash
npm run dev
```

Visit `http://localhost:3000`.

## Scripts

| Command                           | Description                                                                                     |
| --------------------------------- | ----------------------------------------------------------------------------------------------- |
| `npm run dev`                     | Start the dev server                                                                            |
| `npm run build`                   | Production build                                                                                |
| `npm run start`                   | Start the production server (binds to `$PORT`, defaults to 8080)                                |
| `npm run lint`                    | ESLint (Next.js core-web-vitals + TypeScript + jsx-a11y)                                        |
| `npm run typecheck`               | `tsc --noEmit`                                                                                  |
| `npm run format` / `format:check` | Prettier (with Tailwind class sorting)                                                          |
| `npm run knowledge:upload`        | Upload `content/about-me.md` as the chat assistant's knowledge document                         |
| `npm run questions:list`          | List visitors' chat questions from the last 30 days (`-- --days N` to change), unanswered first |

## Content

All site copy - profile, tech stack, experience, and projects - lives in [`lib/content.ts`](lib/content.ts) as typed data. Add a new project or job by adding an object to the relevant array; no component changes needed.

The chat assistant answers from [`content/about-me.md`](content/about-me.md), stored in MongoDB. After editing it, run `npm run knowledge:upload`; the live site picks it up within 5 minutes. Keep it in step with `lib/content.ts`.

Visitors' questions are saved to the `chat_questions` collection with the reply and a status (`answered`, `unanswered` or `failed`), without any visitor data, and deleted automatically after 180 days. Run `npm run questions:list` to see what people ask; unanswered questions are the gaps to fill in `about-me.md`.

## Architecture notes

- **Contact flow** (`app/api/contact/route.ts`): validates input with `zod`, checks a hidden honeypot field, rate-limits by IP in MongoDB (3 submissions per 10 minutes), saves the submission, then sends a notification email via Resend. Failures are surfaced to the user with an honest error message (the submission is still saved even if the email fails).
- **Chat assistant** (`app/api/chat/route.ts`): rate-limits by IP in MongoDB (20 questions per hour), loads the knowledge document (`lib/knowledge.ts`, cached for 5 minutes, falling back to `lib/content.ts` if it can't be loaded) and asks Gemini to answer only from it.
- **Health check** (`app/api/health/route.ts`): pings MongoDB and reports `ok` or `503`.
- **Theming**: `next-themes` persists the user's preference in `localStorage` and respects `prefers-color-scheme` by default.
- **Motion**: shared `framer-motion` variants in `lib/motion.ts`; a global `prefers-reduced-motion` media query in `app/globals.css` disables animation for users who request it.

## Deploying

The site is deployed on Vercel. Set the environment variables above in the Vercel project settings. In MongoDB Atlas, allow connections from Vercel (Network Access).
