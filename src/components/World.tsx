"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Chat } from "@/components/Chat";
import { offers, projects, site } from "@/data/content";
import { deviceAsksForLess, setMotionChoice } from "@/motion";
import { stations, type Station, type StationKind } from "@/world/stations";
import type { Alert, Direction, World as Scene } from "@/world/scene";

const arrows: [Direction, string, string][] = [
  ["up", "▲", "col-start-2"],
  ["left", "◀", "col-start-1 row-start-2"],
  ["down", "▼", "col-start-2 row-start-2"],
  ["right", "▶", "col-start-3 row-start-2"],
];

const chip =
  "shrink-0 rounded-full border bg-[var(--panel)]/90 px-3 py-1.5 text-xs font-semibold backdrop-blur hover:text-[var(--ink)]";

function StationPanel({ station, onClose }: { station: Station; onClose: () => void }) {
  const mine = projects.filter((p) => station.projectIds.includes(p.id));

  return (
    <aside
      aria-label={station.title}
      className="panel anim-rise pointer-events-auto absolute inset-x-3 bottom-16 max-h-[46%] overflow-y-auto p-4 text-sm md:inset-x-auto md:bottom-20 md:right-5 md:top-20 md:max-h-none md:w-[380px] md:p-5"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-bold">{station.title}</h2>
          <p className="mt-1 text-[var(--muted)]">{station.line}</p>
        </div>
        <button type="button" onClick={onClose} aria-label="Close" className="rounded-full px-2 text-lg text-[var(--muted)]">
          ×
        </button>
      </div>

      {mine.map((p) => (
        <section key={p.id} className="mt-4 border-t border-[var(--line)] pt-3">
          <h3 className="font-bold">{p.name}</h3>
          <p className="mt-1 text-[var(--muted)]">{p.summary}</p>
          <p className="mt-2">
            <span className="font-semibold text-[var(--accent-ink)]">Result: </span>
            {p.result}
          </p>
          <Link href={`/work/${p.id}`} className="mt-2 inline-block text-[var(--accent-ink)] underline">
            Open project page →
          </Link>
        </section>
      ))}

      {station.id === "vision" && (
        <p className="mt-4 rounded-xl border border-[var(--line)] p-3 text-[var(--muted)]">
          The boxes on screen follow rules like the ones in my real system: speeding, U-turns, missing helmets, people under
          a hanging load and accidents. Here the page already knows where everything is. The real system finds people and
          vehicles in camera video using YOLO and Deep SORT.
        </p>
      )}

      {station.id === "invoice" && (
        <Link href="/classic#match" className="cta mt-4 inline-block rounded-full bg-[var(--accent)] px-4 py-2 font-bold text-[var(--bg)]">
          Try the invoice check
        </Link>
      )}

      {station.id === "contact" && (
        <>
          {offers.map((o) => (
            <section key={o.title} className="mt-4 border-t border-[var(--line)] pt-3">
              <h3 className="font-bold">{o.title}</h3>
              <p className="mt-1 text-[var(--muted)]">{o.blurb}</p>
            </section>
          ))}
          <div className="mt-4 flex flex-wrap gap-2">
            <a href={`mailto:${site.email}`} className="cta rounded-full bg-[var(--accent)] px-4 py-2 font-bold text-[var(--bg)]">
              Email me
            </a>
            <a href={`https://wa.me/${site.whatsapp}`} target="_blank" rel="noreferrer" className="cta rounded-full border border-[var(--line)] px-4 py-2 font-semibold">
              WhatsApp
            </a>
          </div>
        </>
      )}
    </aside>
  );
}

export function World() {
  const mount = useRef<HTMLDivElement>(null);
  const scene = useRef<Scene | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "failed">("loading");
  const [near, setNear] = useState<StationKind | null>(null);
  const [closed, setClosed] = useState<StationKind | null>(null);
  const [chat, setChat] = useState(false);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [boxes, setBoxes] = useState(true);
  const [motion, setMotion] = useState(true);
  const [fresh, setFresh] = useState<Alert | null>(null);

  useEffect(() => {
    let cancelled = false;
    import("@/world/scene")
      .then(({ createWorld }) => {
        if (cancelled || !mount.current) return;
        scene.current = createWorld(mount.current, {
          onNear: (id) => {
            setNear(id);
            setClosed(null);
          },
          onAlert: (alert) => {
            setAlerts((list) => [alert, ...list].slice(0, 4));
            setFresh(alert);
          },
        });
        setMotion(scene.current.startsMoving);
        setState("ready");
      })
      .catch(() => setState("failed"));
    return () => {
      cancelled = true;
      scene.current?.dispose();
      scene.current = null;
    };
  }, []);

  const station = stations.find((s) => s.id === near && s.id !== closed);

  // On phones an alert shows for a few seconds, then the hint comes back
  useEffect(() => {
    if (!fresh) return;
    const timer = window.setTimeout(() => setFresh(null), 4000);
    return () => window.clearTimeout(timer);
  }, [fresh]);

  const play = (on: boolean) => {
    setMotion(on);
    scene.current?.setMotion(on);
    setMotionChoice(on && deviceAsksForLess());
  };

  const showBoxes = (on: boolean) => {
    setBoxes(on);
    scene.current?.setCameras(on);
  };

  const go = (id: StationKind) => {
    setClosed(null);
    setChat(false);
    scene.current?.driveTo(id);
  };

  return (
    <main className="fixed inset-0 overflow-hidden">
      <div ref={mount} className="absolute inset-0" />

      <div className="pointer-events-none absolute inset-0">
        <header className="flex flex-wrap items-start gap-3 bg-gradient-to-b from-[#07090f] via-[#07090f]/75 to-transparent p-4 pb-6 md:p-5 md:pb-8">
          <div className="flex-1 basis-[8.25rem]">
            <h1 className="font-display whitespace-nowrap text-base font-extrabold md:text-2xl">{site.name}</h1>
            <p className="max-w-[15rem] text-xs text-[var(--muted)] md:max-w-none md:text-sm">{site.headline}</p>
          </div>
          <div className="pointer-events-auto ml-auto flex shrink-0 items-start gap-2 whitespace-nowrap">
            <Link href="/classic" className={`${chip} border-[var(--line)] text-[var(--muted)]`}>
              Simple view
            </Link>
            <button
              type="button"
              onClick={() => setChat((open) => !open)}
              aria-expanded={chat}
              className="rounded-full bg-[var(--accent)] px-4 py-1.5 text-xs font-bold text-[var(--bg)]"
            >
              Ask V
            </button>
          </div>
        </header>

        {state === "loading" && (
          <p className="absolute inset-0 grid place-items-center text-sm text-[var(--muted)]">Loading the 3D world…</p>
        )}
        {state === "failed" && (
          <p className="pointer-events-auto absolute inset-0 grid place-items-center px-6 text-center">
            <span>
              This browser cannot show the 3D world.{" "}
              <Link href="/classic" className="text-[var(--accent-ink)] underline">
                Open the simple view
              </Link>
            </span>
          </p>
        )}

        {station && !chat && <StationPanel station={station} onClose={() => setClosed(station.id)} />}

        {chat && (
          <aside aria-label="V" className="panel anim-rise pointer-events-auto absolute inset-x-3 bottom-16 top-[38%] flex flex-col p-4 md:inset-x-auto md:bottom-20 md:right-5 md:top-20 md:w-[380px]">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-display text-lg font-bold">V</h2>
              <button type="button" onClick={() => setChat(false)} aria-label="Close chat" className="rounded-full px-2 text-lg text-[var(--muted)]">
                ×
              </button>
            </div>
            <Chat />
          </aside>
        )}

        {state === "ready" && (
          <>
            <section
              aria-label="Camera alerts"
              className="panel pointer-events-auto absolute bottom-20 left-5 hidden w-[280px] p-3 text-xs md:block"
            >
              <div className="flex items-center justify-between">
                <h2 className="font-bold">
                  <span className="text-[#ff5c5c]">●</span> Camera alerts
                </h2>
                <div className="flex gap-3 text-[var(--accent-ink)] underline">
                  <button type="button" onClick={() => play(!motion)}>
                    {motion ? "Pause" : "Play"}
                  </button>
                  <button type="button" onClick={() => showBoxes(!boxes)}>
                    {boxes ? "Hide boxes" : "Show boxes"}
                  </button>
                </div>
              </div>
              {alerts.length === 0 && <p className="mt-2 text-[var(--muted)]">No alerts yet.</p>}
              <ul aria-live="polite" className="mt-2 space-y-1 font-mono">
                {alerts.map((a, i) => (
                  <li key={a.key} className={i ? "text-[var(--muted)]" : ""}>
                    {a.text}
                  </li>
                ))}
              </ul>
              <p className="mt-2 text-[var(--muted)]">Try it: crash into a car, hold Shift to speed, or make a U-turn in the yellow box.</p>
            </section>
            {!station && !chat && (
              <button
                type="button"
                onClick={() => showBoxes(!boxes)}
                className="pointer-events-auto mx-3 flex max-w-[calc(100%-1.5rem)] items-center gap-2 rounded-full border border-[var(--line)] bg-[var(--panel)]/85 px-3 py-1.5 text-left font-mono text-[11px] md:hidden"
              >
                <span className="text-[#ff5c5c]">●</span>
                <span className="truncate">{!boxes ? "Show camera boxes" : (fresh?.text ?? "Crash into a car, or make a U-turn")}</span>
              </button>
            )}
          </>
        )}

        {state === "ready" && !motion && !chat && (
          <button
            type="button"
            onClick={() => play(true)}
            className="pointer-events-auto mx-auto mt-2 block w-max max-w-[calc(100%-1.5rem)] rounded-full bg-[var(--accent)] px-4 py-2 text-xs font-bold text-[var(--bg)] md:absolute md:left-1/2 md:top-5 md:m-0 md:-translate-x-1/2"
          >
            ▶ Turn on animations
          </button>
        )}

        {state === "ready" && !station && !chat && (
          <>
            <p className="absolute bottom-16 left-1/2 hidden -translate-x-1/2 whitespace-nowrap text-xs text-[var(--muted)] lg:block">
              Drive with the arrow keys or WASD, or click where you want to go
            </p>
            <div className="pointer-events-auto absolute bottom-16 left-4 grid grid-cols-3 gap-1 md:hidden">
              <button
                type="button"
                aria-label="Boost"
                className="col-start-3 row-start-1 h-11 w-11 touch-none select-none rounded-xl border border-[var(--accent)] bg-[var(--panel)]/80 text-[10px] font-bold"
                onPointerDown={(e) => {
                  e.currentTarget.setPointerCapture(e.pointerId);
                  scene.current?.boost(true);
                }}
                onPointerUp={() => scene.current?.boost(false)}
                onPointerCancel={() => scene.current?.boost(false)}
              >
                FAST
              </button>
              {arrows.map(([direction, symbol, place]) => (
                <button
                  key={direction}
                  type="button"
                  aria-label={`Drive ${direction}`}
                  className={`${place} h-11 w-11 touch-none select-none rounded-xl border border-[var(--line)] bg-[var(--panel)]/80`}
                  onPointerDown={(e) => {
                    e.currentTarget.setPointerCapture(e.pointerId);
                    scene.current?.press(direction, true);
                  }}
                  onPointerUp={() => scene.current?.press(direction, false)}
                  onPointerCancel={() => scene.current?.press(direction, false)}
                >
                  {symbol}
                </button>
              ))}
            </div>
          </>
        )}

        <nav aria-label="Stations" className="pointer-events-auto absolute inset-x-0 bottom-0 flex gap-2 overflow-x-auto p-3 md:justify-center">
          {stations.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => go(s.id)}
              className={`${chip} ${near === s.id ? "text-[var(--ink)]" : "text-[var(--muted)]"}`}
              style={{ borderColor: `#${s.color.toString(16).padStart(6, "0")}` }}
            >
              {s.title}
            </button>
          ))}
        </nav>
      </div>
    </main>
  );
}
