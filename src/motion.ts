// Motion follows the device setting until the visitor asks for it here.
const KEY = "motion";
const listeners = new Set<() => void>();
let choice: boolean | null = null;

const query = () => window.matchMedia("(prefers-reduced-motion: reduce)");

function chosen() {
  if (choice === null) {
    try {
      choice = localStorage.getItem(KEY) === "on";
    } catch {
      choice = false;
    }
  }
  return choice;
}

export const deviceAsksForLess = () => query().matches;
export const motionAllowed = () => !query().matches || chosen();

/** Marks the page so the stylesheet lets animations run */
export function applyMotion() {
  document.documentElement.toggleAttribute("data-motion", chosen());
}

export function setMotionChoice(on: boolean) {
  choice = on;
  try {
    if (on) localStorage.setItem(KEY, "on");
    else localStorage.removeItem(KEY);
  } catch {
    // Private windows may refuse storage; the choice still holds for this visit
  }
  applyMotion();
  listeners.forEach((listener) => listener());
}

export function subscribeMotion(listener: () => void) {
  listeners.add(listener);
  const media = query();
  media.addEventListener("change", listener);
  return () => {
    listeners.delete(listener);
    media.removeEventListener("change", listener);
  };
}
