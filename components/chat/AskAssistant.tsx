"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { Send, X } from "lucide-react";
import { AnimeMascot } from "./AnimeMascot";

type Message = { role: "user" | "assistant"; content: string };

const STARTERS = ["What is your experience?", "What tech do you use?", "Tell me about a project"];
// Slightly longer than the server's 60s Gemini budget so the server's own timeout message wins.
const REQUEST_TIMEOUT_MS = 65 * 1000;

export function AskAssistant() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [justAnswered, setJustAnswered] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, loading, error]);

  useEffect(() => {
    if (!justAnswered) return;
    const t = setTimeout(() => setJustAnswered(false), 1800);
    return () => clearTimeout(t);
  }, [justAnswered]);

  async function send(text: string) {
    const question = text.trim();
    if (!question || loading) return;

    const next: Message[] = [...messages, { role: "user", content: question }];
    setMessages(next);
    setInput("");
    setError(null);
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: next.slice(-6) }),
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      });
      const data = (await res.json()) as { reply?: string; error?: string };
      if (!res.ok || !data.reply) {
        setError(data.error ?? "Something went wrong. Please try again.");
      } else {
        setMessages((m) => [...m, { role: "assistant", content: data.reply as string }]);
        setJustAnswered(true);
      }
    } catch (err) {
      setError(
        err instanceof DOMException && err.name === "TimeoutError"
          ? "The assistant took too long to answer. Please try again."
          : "Couldn't reach the assistant. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    send(input);
  }

  let mood: "idle" | "thinking" | "happy" = "idle";
  if (loading) mood = "thinking";
  else if (justAnswered) mood = "happy";

  return (
    <div className="fixed right-4 bottom-4 z-50 flex flex-col items-end gap-3 sm:right-6 sm:bottom-6">
      {open ? (
        <div
          role="dialog"
          aria-label="Chat with Vegapunk"
          className="anime-panel border-border flex h-[30rem] w-[min(23rem,calc(100vw-2rem))] flex-col overflow-hidden rounded-3xl border shadow-2xl"
        >
          <div className="anime-header text-primary-foreground flex items-center justify-between px-4 py-2">
            <div className="flex items-center gap-2">
              <span className="bg-primary-foreground/25 rounded-full p-0.5">
                <AnimeMascot size={40} mood={mood} />
              </span>
              <div>
                <p className="font-anime text-base tracking-wide">Vegapunk</p>
                <p className="text-[11px] opacity-90">
                  {loading ? "processing…" : "online · systems ready"}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close chat"
              className="hover:bg-primary-foreground/20 rounded-full p-1"
            >
              <X size={18} />
            </button>
          </div>

          <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto px-4 py-3 text-sm">
            {messages.length === 0 ? (
              <div className="anime-bubble-in space-y-3">
                <div className="flex justify-center">
                  <AnimeMascot size={88} mood={mood} />
                </div>
                <p className="text-muted-foreground text-center">
                  Hi, I&apos;m Vegapunk. Ask me about Pranay&apos;s experience, skills or projects.
                </p>
                <div className="flex flex-col gap-2">
                  {STARTERS.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => send(s)}
                      className="border-border text-foreground bg-surface-muted hover:border-primary rounded-2xl border px-3 py-2 text-left transition hover:-translate-y-0.5"
                    >
                      ✦ {s}
                    </button>
                  ))}
                </div>
              </div>
            ) : null}

            {messages.map((m, i) =>
              m.role === "user" ? (
                <div
                  key={i}
                  className="anime-bubble-in from-primary text-primary-foreground ml-8 rounded-2xl rounded-br-sm bg-gradient-to-br to-[#8f2f2f] px-3 py-2"
                >
                  {m.content}
                </div>
              ) : (
                <div key={i} className="anime-bubble-in mr-4 flex items-end gap-2">
                  <AnimeMascot size={28} />
                  <div className="border-border text-foreground bg-surface-muted rounded-2xl rounded-bl-sm border px-3 py-2">
                    {m.content}
                  </div>
                </div>
              ),
            )}

            {loading ? (
              <div className="flex items-center gap-2" aria-live="polite">
                <AnimeMascot size={28} mood="thinking" />
                <div className="border-border bg-surface-muted flex gap-1 rounded-2xl border px-3 py-3">
                  <span className="sr-only">Thinking</span>
                  <span className="anime-dot bg-primary h-1.5 w-1.5 rounded-full" />
                  <span className="anime-dot bg-foreground h-1.5 w-1.5 rounded-full" />
                  <span className="anime-dot bg-muted-foreground h-1.5 w-1.5 rounded-full" />
                </div>
              </div>
            ) : null}
            {error ? <p className="anime-bubble-in text-primary text-xs">{error}</p> : null}
          </div>

          <form onSubmit={onSubmit} className="border-border flex gap-2 border-t p-3">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              maxLength={500}
              placeholder="Ask Vegapunk anything!"
              aria-label="Your question"
              aria-describedby="chat-privacy-note"
              className="border-border bg-background text-foreground focus:border-primary flex-1 rounded-full border px-3 py-2 text-sm outline-none"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              aria-label="Send question"
              className="from-primary text-primary-foreground flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br to-[#8f2f2f] transition hover:scale-110 disabled:opacity-50"
            >
              <Send size={16} />
            </button>
          </form>
          <p id="chat-privacy-note" className="text-muted-foreground px-4 pb-2 text-[11px]">
            Questions are saved to improve answers. Please don&apos;t share personal details.
          </p>
        </div>
      ) : null}

      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="anime-launcher font-anime text-primary-foreground flex items-center gap-2 rounded-full py-1.5 pr-4 pl-1.5 text-base shadow-lg"
      >
        <span className="bg-primary-foreground/25 rounded-full">
          <AnimeMascot size={36} mood={mood} />
        </span>
        {open ? "close" : "Ask Vegapunk"}
      </button>
    </div>
  );
}
