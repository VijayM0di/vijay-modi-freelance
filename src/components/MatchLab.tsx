"use client";

import { useState } from "react";
import { match, money, orderLines, scenarios, taxFor, type MatchInput } from "@/data/matching";

/** tax is null while it follows the invoice lines, and a string once it differs or is typed */
type Draft = { received: string[]; billed: string[]; price: string[]; tax: string | null };

const toDraft = (i: MatchInput): Draft => ({
  received: i.received.map(String),
  billed: i.billed.map(String),
  price: i.price.map(String),
  tax: i.tax === taxFor(i.billed, i.price) ? null : String(i.tax),
});

const num = (s: string) => Math.max(0, Number(s) || 0);

const columns = [
  ["received", "Qty received"],
  ["billed", "Qty billed"],
  ["price", "Unit price"],
] as const;

const field =
  "rounded-md border border-[var(--line)] bg-[var(--bg)] px-2 py-1 text-right font-mono text-sm text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none";

export function MatchLab() {
  const [draft, setDraft] = useState<Draft>(() => toDraft(scenarios[1].input));
  const billed = draft.billed.map(num);
  const price = draft.price.map(num);
  const tax = draft.tax ?? String(taxFor(billed, price));
  const result = match({ received: draft.received.map(num), billed, price, tax: num(tax) });

  const setCell = (key: "received" | "billed" | "price", i: number, value: string) =>
    setDraft((d) => ({ ...d, [key]: d[key].map((v, j) => (j === i ? value : v)) }));

  return (
    <section id="match" className="border-t border-[var(--line)] px-5 py-16 md:px-10 md:py-20">
      <div className="mx-auto max-w-6xl">
        <h2 className="heading-line font-display text-3xl font-bold tracking-tight md:text-4xl">Try it: check an invoice</h2>
        <p className="mt-3 max-w-2xl text-[var(--muted)]">
          Pick an example or change any number. The invoice is checked against what was ordered and what arrived.
          Only mismatches go to a person.
        </p>

        <div className="mt-8 flex flex-wrap gap-2">
          {scenarios.map((s) => (
            <button
              key={s.name}
              type="button"
              onClick={() => setDraft(toDraft(s.input))}
              className="cta rounded-full border border-[var(--line)] bg-[var(--panel)] px-4 py-2 text-sm font-semibold text-[var(--ink)] hover:border-[var(--accent)]"
            >
              {s.name}
            </button>
          ))}
        </div>

        <div className="mt-6 grid gap-5 lg:grid-cols-[1.5fr_1fr]">
          <div className="panel p-4 md:p-5">
            <ul className="text-sm">
              {orderLines.map((line, i) => (
                <li
                  key={line.item}
                  className="grid grid-cols-3 items-end gap-3 border-b border-[var(--line)] py-3 first:pt-0 md:grid-cols-[1.8fr_1fr_1fr_1fr]"
                >
                  <div className="col-span-3 md:col-span-1 md:self-center">
                    <p className="font-semibold">{line.item}</p>
                    <p className="font-mono text-xs text-[var(--muted)]">
                      Ordered {line.ordered} at {money(line.price)} each
                    </p>
                  </div>
                  {columns.map(([key, label]) => (
                    <label key={key} className="block text-xs text-[var(--muted)]">
                      {label}
                      <input
                        type="number"
                        min={0}
                        aria-label={`${label} for ${line.item}`}
                        value={draft[key][i]}
                        onChange={(e) => setCell(key, i, e.target.value)}
                        className={field + " mt-1 block w-full"}
                      />
                    </label>
                  ))}
                </li>
              ))}
            </ul>
            <div className="flex flex-wrap items-center justify-end gap-x-6 gap-y-2 pt-4 text-sm">
              <p className="text-[var(--muted)]">
                Subtotal <span className="font-mono text-[var(--ink)]">{money(result.subtotal)}</span>
              </p>
              <label className="flex items-center gap-2 text-[var(--muted)]">
                Tax billed
                <input
                  type="number"
                  min={0}
                  value={tax}
                  onChange={(e) => setDraft((d) => ({ ...d, tax: e.target.value }))}
                  className={field + " w-28"}
                />
              </label>
              <p className="text-[var(--muted)]">
                Invoice total <span className="font-mono text-[var(--ink)]">{money(result.total)}</span>
              </p>
            </div>
          </div>

          <div className="panel p-4 md:p-5" aria-live="polite">
            <p
              className={`rounded-lg px-3 py-2 text-sm font-bold ${
                result.matched ? "bg-[var(--ok)]/15 text-[var(--ok)]" : "bg-[var(--warn)]/15 text-[var(--warn)]"
              }`}
            >
              {result.matched ? "Matched. Ready for payment." : "Held for review. A person decides."}
            </p>
            <ul className="mt-4 space-y-3">
              {result.checks.map((c) => (
                <li key={c.label} className="flex gap-3 text-sm">
                  <span className={c.ok ? "text-[var(--ok)]" : "text-[var(--warn)]"} aria-hidden>
                    {c.ok ? "✓" : "!"}
                  </span>
                  <span>
                    <span className="block font-semibold">{c.label}</span>
                    <span className="block text-[var(--muted)]">{c.detail}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <p className="mt-4 text-xs text-[var(--muted)]">
          These documents are made up. The checks run live in your browser. Reading scanned documents is not
          included in this example.
        </p>
      </div>
    </section>
  );
}
