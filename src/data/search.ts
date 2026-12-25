// Plain keyword search over the project notes. It returns existing text and generates nothing.
import type { Project } from "./content";

const STOP = new Set(
  (
    "a about an and any are at be been build built can could did do does experience for from had has have help how " +
    "i in is it know me my need of on or please project show some system tell that the to us use used using was we " +
    "were what which with work worked would you your"
  ).split(" "),
);

const RELATED: Record<string, string[]> = {
  accounting: ["finance", "payable"],
  call: ["voice"],
  camera: ["video", "vision"],
  cctv: ["video", "vision"],
  chatbot: ["chat", "assistant"],
  ocr: ["ocr", "document"],
  phone: ["voice"],
  receipt: ["receipt", "invoice"],
};

const tokens = (text: string) =>
  text
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length > 1 && !STOP.has(w))
    .map((w) => (w.length > 3 && w.endsWith("s") && !w.endsWith("ss") ? w.slice(0, -1) : w));

const hits = (terms: string[][], text: string) => {
  const words = tokens(text);
  return terms.filter((group) =>
    group.some((t) => words.some((w) => w === t || (t.length >= 4 && w.startsWith(t)))),
  ).length;
};

export type Answer = { project: Project; excerpt: string };

export function searchProjects(query: string, projects: Project[]): Answer[] {
  const terms = tokens(query).map((t) => [t, ...(RELATED[t] ?? [])]);
  if (terms.length === 0) return [];

  return projects
    .map((project) => {
      const score =
        3 * hits(terms, `${project.name} ${project.domain} ${project.tags.join(" ")}`) +
        2 * hits(terms, project.summary) +
        hits(terms, `${project.work.join(" ")} ${project.result}`);
      const best = project.work.reduce((a, b) => (hits(terms, b) > hits(terms, a) ? b : a));
      return { project, score, excerpt: hits(terms, best) > 0 ? best : project.summary };
    })
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map(({ project, excerpt }) => ({ project, excerpt }));
}
