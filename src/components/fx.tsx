"use client";

// Small effects shared by the plain pages. They stay calm when the device asks for less motion,
// unless the visitor presses Play.
import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type ReactNode } from "react";
import { applyMotion, deviceAsksForLess, motionAllowed, setMotionChoice, subscribeMotion } from "@/motion";

export const useMotion = () => useSyncExternalStore(subscribeMotion, motionAllowed, () => true);

/** Shown only when the device asks for less motion, so the visitor can turn it on */
export function MotionSwitch() {
  const moving = useMotion();
  const [asks, setAsks] = useState(false);

  useEffect(() => {
    applyMotion();
    setAsks(deviceAsksForLess());
  }, []);

  if (!asks) return null;
  return (
    <button
      type="button"
      onClick={() => setMotionChoice(!moving)}
      className="fixed bottom-4 right-4 z-50 rounded-full bg-[var(--accent)] px-4 py-2 text-xs font-bold text-[var(--bg)] shadow-lg"
    >
      {moving ? "❚❚ Pause animations" : "▶ Turn on animations"}
    </button>
  );
}

/** Fades content in as it scrolls into view. Content already on screen is left alone. */
export function Reveal({ children, delay = 0, className = "" }: { children: ReactNode; delay?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [waiting, setWaiting] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element || element.getBoundingClientRect().top < window.innerHeight * 0.92) return;
    setWaiting(true);
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setWaiting(false);
        observer.disconnect();
      },
      { rootMargin: "0px 0px -8% 0px" },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className={`reveal ${waiting ? "reveal-wait" : ""} ${className}`} style={{ transitionDelay: `${delay}ms` }}>
      {children}
    </div>
  );
}

/** Counts the numbers inside a text such as "5→25 FPS" up to their values */
export function CountUp({ text }: { text: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const moving = useMotion();
  const [shown, setShown] = useState(text);

  useEffect(() => {
    const element = ref.current;
    if (!element || !motionAllowed()) return;
    let frame = 0;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      const start = performance.now();
      const tick = (now: number) => {
        const progress = Math.min(1, Math.max(0, (now - start) / 1200));
        const eased = 1 - Math.pow(1 - progress, 3);
        setShown(text.replace(/\d+(\.\d+)?/g, (n) => (Number(n) * eased).toFixed(n.split(".")[1]?.length ?? 0)));
        if (progress < 1) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    });
    observer.observe(element);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      setShown(text);
    };
  }, [text, moving]);

  return (
    <span ref={ref} className="tabular-nums">
      <span className="sr-only">{text}</span>
      <span aria-hidden>{shown}</span>
    </span>
  );
}

/** A card with a soft light that follows the pointer */
export function Spotlight({ children, className = "", style }: { children: ReactNode; className?: string; style?: CSSProperties }) {
  return (
    <div
      className={`spotlight panel ${className}`}
      style={style}
      onPointerMove={(e) => {
        const box = e.currentTarget.getBoundingClientRect();
        e.currentTarget.style.setProperty("--mx", `${e.clientX - box.left}px`);
        e.currentTarget.style.setProperty("--my", `${e.clientY - box.top}px`);
      }}
    >
      {children}
    </div>
  );
}

/** Swaps through a list of short phrases */
export function Rotator({ phrases }: { phrases: string[] }) {
  const moving = useMotion();
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (!moving || !motionAllowed()) return;
    const timer = window.setInterval(() => setIndex((i) => (i + 1) % phrases.length), 2200);
    return () => window.clearInterval(timer);
  }, [phrases.length, moving]);

  return (
    <span key={index} className="swap inline-block font-semibold text-[var(--accent-ink)]">
      {phrases[index]}
    </span>
  );
}
