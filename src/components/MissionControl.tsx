"use client";

import { useEffect, useState } from "react";
import { useMotion } from "@/components/fx";
import { match, money, scenarios } from "@/data/matching";
import { motionAllowed } from "@/motion";

function InvoicePanel() {
  const [index, setIndex] = useState(0);
  const moving = useMotion();

  useEffect(() => {
    if (!moving || !motionAllowed()) return;
    const timer = setInterval(() => setIndex((i) => (i + 1) % scenarios.length), 3500);
    return () => clearInterval(timer);
  }, [moving]);

  const scenario = scenarios[index];
  const result = match(scenario.input);

  return (
    <a href="#match" className="panel cta block p-4 hover:border-[var(--accent)]">
      <p className="flex justify-between text-xs uppercase tracking-wider text-[var(--muted)]">
        <span>Invoice check</span>
        <span className="text-[var(--accent-ink)]">Try it</span>
      </p>
      <p className="mt-3 flex justify-between text-sm font-semibold">
        <span>{scenario.name}</span>
        <span className="font-mono">{money(result.total)}</span>
      </p>
      <ul className="mt-3 space-y-1.5 text-xs">
        {["Quantity", "Price", "Receipt", "Tax"].map((label, i) => (
          <li key={label} className="flex justify-between border-b border-[var(--line)] pb-1.5">
            <span className="text-[var(--muted)]">{label}</span>
            <span className={result.checks[i].ok ? "text-[var(--ok)]" : "text-[var(--warn)]"}>
              {result.checks[i].ok ? "agrees" : "differs"}
            </span>
          </li>
        ))}
      </ul>
      <p className={`mt-3 text-sm font-bold ${result.matched ? "text-[var(--ok)]" : "text-[var(--warn)]"}`}>
        {result.matched ? "Ready for payment" : "Sent to a person"}
      </p>
    </a>
  );
}

function CameraPanel() {
  return (
    <div className="panel p-4">
      <p className="flex justify-between text-xs uppercase tracking-wider text-[var(--muted)]">
        <span>Site camera</span>
        <span>Illustration</span>
      </p>
      <svg viewBox="0 0 240 150" className="mt-3 w-full rounded-lg bg-[var(--bg)]" role="img" aria-label="Illustration of detection boxes around a worker, a vehicle and a suspended load">
        <path d="M0 118H240M30 150L80 118M120 150V118M210 150L160 118" stroke="var(--line)" fill="none" />
        <path d="M172 0V34" stroke="var(--muted)" />
        <rect x="152" y="34" width="40" height="24" fill="var(--line)" />
        <rect x="147" y="29" width="50" height="34" fill="none" stroke="var(--warn)" strokeWidth="1.5" />
        <text x="147" y="76" fill="var(--warn)" fontSize="9">suspended load</text>
        <g className="walk">
          <circle cx="62" cy="80" r="6" fill="var(--muted)" />
          <rect x="56" y="88" width="12" height="28" rx="4" fill="var(--muted)" />
          <rect x="50" y="70" width="24" height="50" fill="none" stroke="var(--ok)" strokeWidth="1.5" />
          <text x="50" y="66" fill="var(--ok)" fontSize="9">person</text>
        </g>
        <g className="drive">
          <rect x="178" y="100" width="34" height="18" rx="3" fill="var(--line)" />
          <circle cx="186" cy="119" r="4" fill="var(--muted)" />
          <circle cx="204" cy="119" r="4" fill="var(--muted)" />
          <rect x="173" y="94" width="44" height="32" fill="none" stroke="var(--accent)" strokeWidth="1.5" />
          <text x="173" y="90" fill="var(--accent)" fontSize="9">vehicle</text>
        </g>
      </svg>
      <p className="mt-3 text-sm font-bold text-[var(--warn)]">Alert when a person moves under the load</p>
    </div>
  );
}

function VoicePanel() {
  return (
    <div className="panel p-4">
      <p className="flex justify-between text-xs uppercase tracking-wider text-[var(--muted)]">
        <span>Voice agent</span>
        <span>Illustration</span>
      </p>
      <div className="mt-3 flex h-12 items-center justify-center gap-1" aria-hidden>
        {Array.from({ length: 28 }, (_, i) => (
          <span
            key={i}
            className="wave-bar h-full w-1 rounded-full bg-[var(--accent)]"
            style={{ animationDelay: `${(i % 9) * 0.11}s` }}
          />
        ))}
      </div>
      <div className="mt-3 space-y-2 text-xs">
        <p className="rounded-lg bg-[var(--bg)] px-3 py-2">
          <span className="text-[var(--muted)]">Caller: </span>Can I move my visit to Friday?
        </p>
        <p className="rounded-lg bg-[var(--bg)] px-3 py-2">
          <span className="text-[var(--accent-ink)]">Agent: </span>Friday at 11 is free. I have moved it and updated your record.
        </p>
      </div>
    </div>
  );
}

export function MissionControl() {
  return (
    <div className="anim-rise-3 mt-12">
      <div className="grid gap-4 md:grid-cols-3">
        <InvoicePanel />
        <CameraPanel />
        <VoicePanel />
      </div>
      <p className="mt-3 text-xs text-[var(--muted)]">
        Examples of the kinds of systems I build, shown with made-up data. None of this is live.
      </p>
    </div>
  );
}
