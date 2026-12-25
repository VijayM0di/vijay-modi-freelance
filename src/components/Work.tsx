import Link from "next/link";
import type { CSSProperties } from "react";
import { Reveal, Spotlight } from "@/components/fx";
import { projects, type Project } from "@/data/content";
import { flows } from "@/data/flows";
import { toneOf } from "@/world/stations";

const tone = (p: Project) => ({ "--tone": toneOf(p.id) }) as CSSProperties;

function Tags({ tags }: { tags: string[] }) {
  return (
    <div className="flex flex-wrap gap-2">
      {tags.map((t) => (
        <span key={t} className="rounded-full border border-[var(--line)] px-2.5 py-0.5 text-xs text-[var(--muted)]">
          {t}
        </span>
      ))}
    </div>
  );
}

function Open() {
  return (
    <span className="inline-flex items-center gap-1 text-sm font-bold text-[var(--tone)]">
      Open project
      <span aria-hidden className="transition-transform group-hover:translate-x-1.5">
        →
      </span>
    </span>
  );
}

function CaseStudy({ p }: { p: Project }) {
  return (
    <Spotlight className="grid gap-6 border-t-4 border-t-[var(--tone)] p-5 md:grid-cols-[1fr_1.4fr] md:p-8">
      <div>
        <p className="text-sm text-[var(--tone)]">{p.domain}</p>
        <h3 className="font-display mt-2 text-2xl font-bold">{p.name}</h3>
        <p className="mt-3 text-[var(--muted)]">{p.summary}</p>
        <div className="mt-4">
          <Tags tags={p.tags} />
        </div>
        <p className="mt-5">
          <Open />
        </p>
      </div>
      <div className="text-sm">
        {p.problem && <p className="font-display text-lg font-bold leading-snug">{p.problem}</p>}
        <ol aria-label="How it works" className="mt-5 flex flex-wrap items-center gap-x-2 gap-y-3">
          {(flows[p.id] ?? []).map((step, i) => (
            <li key={step.title} className="flex items-center gap-2">
              {i > 0 && (
                <span aria-hidden className="text-[var(--tone)]">
                  →
                </span>
              )}
              <span className="rounded-lg border border-[var(--line)] bg-[var(--bg)] px-3 py-1.5 font-semibold">{step.title}</span>
            </li>
          ))}
        </ol>
        <p className="tone-card mt-5 rounded-xl px-4 py-3">
          <span className="font-semibold text-[var(--tone)]">Result: </span>
          {p.result}
        </p>
      </div>
    </Spotlight>
  );
}

export function Work() {
  const featured = projects.filter((p) => p.featured);
  const rest = projects.filter((p) => !p.featured);

  return (
    <section id="work" className="border-t border-[var(--line)] px-5 py-16 md:px-10 md:py-20">
      <div className="mx-auto max-w-6xl">
        <Reveal>
          <h2 className="heading-line font-display text-3xl font-bold tracking-tight md:text-4xl">Case studies</h2>
          <p className="mt-3 max-w-2xl text-[var(--muted)]">
            Pick a project to see how it works. Client and company names are left out.
          </p>
        </Reveal>

        <div className="mt-10 space-y-6">
          {featured.map((p) => (
            <div key={p.id} id={`p-${p.id}`} className="scroll-mt-6" style={tone(p)}>
              <Reveal>
                <Link href={`/work/${p.id}`} className="group block rounded-2xl">
                  <CaseStudy p={p} />
                </Link>
              </Reveal>
            </div>
          ))}
        </div>

        <Reveal>
          <h3 className="heading-line font-display mt-16 text-2xl font-bold">More projects</h3>
        </Reveal>
        <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {rest.map((p, i) => (
            <div key={p.id} id={`p-${p.id}`} className="scroll-mt-6" style={tone(p)}>
              <Reveal delay={(i % 3) * 90} className="h-full">
                <Link href={`/work/${p.id}`} className="group block h-full rounded-2xl">
                  <Spotlight className="flex h-full flex-col border-t-4 border-t-[var(--tone)] p-5">
                    <p className="text-xs text-[var(--tone)]">{p.domain}</p>
                    <h4 className="font-display mt-1 text-lg font-bold">{p.name}</h4>
                    <p className="mt-2 text-sm text-[var(--muted)]">{p.summary}</p>
                    {p.role && <p className="mt-2 text-xs text-[var(--muted)]">{p.role}</p>}
                    <div className="mt-auto pt-4">
                      <Tags tags={p.tags} />
                      <p className="mt-4">
                        <Open />
                      </p>
                    </div>
                  </Spotlight>
                </Link>
              </Reveal>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
