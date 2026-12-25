"use client";

import { useEffect, useRef, useState } from "react";
import { projects, site } from "@/data/content";
import { searchProjects } from "@/data/search";

type Message = { from: "you" | "ai"; text: string };

const suggestions = [
  "Can Vijay automate our invoice approvals?",
  "What has Vijay built with live cameras?",
  "How would a pilot work?",
];

/** Used when the AI is unavailable, so the box still answers something useful */
function fromNotes(question: string) {
  const found = searchProjects(question, projects);
  if (found.length === 0) return `I could not find that in my notes. You can email Vijay at ${site.email}.`;
  return "The closest matches in Vijay's notes: " + found.map((a) => `${a.project.name} (${a.excerpt})`).join(". ");
}

export function Chat() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [offline, setOffline] = useState(false);
  const list = useRef<HTMLDivElement>(null);

  useEffect(() => {
    list.current?.scrollTo({ top: list.current.scrollHeight });
  }, [messages, busy]);

  const ask = async (question: string) => {
    const text = question.trim();
    if (!text || busy) return;
    setMessages((m) => [...m, { from: "you", text }]);
    setDraft("");
    setBusy(true);
    let reply: string;
    try {
      const response = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: text, history: messages.slice(-6) }),
      });
      if (response.ok) {
        reply = (await response.json()).answer;
        setOffline(false);
      } else if (response.status === 429) {
        reply = `That is a lot of questions in a short time. Try again in a few minutes, or email Vijay at ${site.email}.`;
      } else {
        setOffline(true);
        reply = fromNotes(text);
      }
    } catch {
      setOffline(true);
      reply = fromNotes(text);
    }
    setMessages((m) => [...m, { from: "ai", text: reply }]);
    setBusy(false);
  };

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div ref={list} className="min-h-0 flex-1 space-y-3 overflow-y-auto pr-1 text-sm" aria-live="polite">
        {messages.length === 0 && (
          <div className="space-y-2">
            <p className="text-[var(--muted)]">
              Hi, I&apos;m V. Ask me what Vijay has built, or whether it fits your problem.
            </p>
            {suggestions.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => ask(s)}
                className="block w-full rounded-xl border border-[var(--line)] px-3 py-2 text-left hover:border-[var(--accent)]"
              >
                {s}
              </button>
            ))}
          </div>
        )}
        {messages.map((m, i) => (
          <p
            key={i}
            className={
              m.from === "you"
                ? "ml-8 rounded-xl bg-[var(--accent)] px-3 py-2 text-[var(--bg)]"
                : "mr-8 rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3 py-2"
            }
          >
            {m.text}
          </p>
        ))}
        {busy && <p className="text-[var(--muted)]">Thinking…</p>}
      </div>

      <form
        className="mt-3 flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          ask(draft);
        }}
      >
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          maxLength={300}
          aria-label="Your question"
          placeholder="Type your question"
          className="min-w-0 flex-1 rounded-full border border-[var(--line)] bg-[var(--bg)] px-4 py-2 text-sm focus:border-[var(--accent)] focus:outline-none"
        />
        <button
          type="submit"
          disabled={busy || !draft.trim()}
          className="cta rounded-full bg-[var(--accent)] px-4 py-2 text-sm font-bold text-[var(--bg)] disabled:opacity-50"
        >
          Ask
        </button>
      </form>
      <p className="mt-2 text-xs text-[var(--muted)]">
        {offline
          ? "The AI is not available right now, so you are seeing the closest notes instead."
          : "V is an AI answering from Vijay's project notes and can be wrong."}
      </p>
    </div>
  );
}
