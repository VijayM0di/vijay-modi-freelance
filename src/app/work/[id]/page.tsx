import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { CSSProperties } from "react";
import { CountUp, MotionSwitch, Reveal, Spotlight } from "@/components/fx";
import { projects, site } from "@/data/content";
import { approaches, flows } from "@/data/flows";
import { toneOf } from "@/world/stations";

export const dynamicParams = false;

export function generateStaticParams() {
  return projects.map((p) => ({ id: p.id }));
}

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const project = projects.find((p) => p.id === id);
  return project ? { title: `${project.name} | ${site.name}`, description: project.summary } : {};
}

export default async function ProjectPage({ params }: Props) {
  const { id } = await params;
  const index = projects.findIndex((p) => p.id === id);
  if (index < 0) notFound();

  const p = projects[index];
  const steps = flows[p.id] ?? [];
  const approach = approaches.has(p.id);
  const previous = projects[(index - 1 + projects.length) % projects.length];
  const next = projects[(index + 1) % projects.length];
  // The same colour as the project's building in the 3D world
  const style = { "--tone": toneOf(p.id) } as CSSProperties;

  return (
    <main style={style} className="mx-auto max-w-6xl px-5 pb-20 md:px-10">
      <div className="progress" aria-hidden />
      <MotionSwitch />
      <nav aria-label="Project" className="flex flex-wrap items-center justify-between gap-3 py-5 text-sm">
        <Link href={`/classic#p-${p.id}`} className="text-[var(--muted)] hover:text-[var(--ink)]">
          ← All projects
        </Link>
        <div className="flex gap-4">
          <Link href="/" className="text-[var(--muted)] hover:text-[var(--ink)]">
            3D world
          </Link>
          <Link href="/classic#ask" className="text-[var(--muted)] hover:text-[var(--ink)]">
            Ask V
          </Link>
        </div>
      </nav>

      <header className="tone-glow relative py-10 md:py-16">
        <p className="anim-rise text-sm font-semibold uppercase tracking-[0.18em] text-[var(--tone)]">{p.domain}</p>
        <h1 className="anim-rise-2 font-display mt-4 max-w-4xl text-4xl font-extrabold leading-[1.05] tracking-tight md:text-6xl">
          {p.name}
        </h1>
        <p className="anim-rise-3 mt-5 max-w-2xl text-lg text-[var(--muted)]">{p.summary}</p>
        {p.role && (
          <p className="anim-rise-3 mt-4 inline-block rounded-full border border-[var(--tone)] px-3 py-1 text-xs">{p.role}</p>
        )}
      </header>

      {p.video && <video className="mb-10 w-full rounded-2xl" src={p.video} controls muted playsInline preload="none" />}

      {p.problem && (
        <Reveal>
          <section className="panel border-l-4 border-l-[var(--tone)] p-6 md:p-8">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-[var(--muted)]">The problem</h2>
            <p className="font-display mt-2 max-w-3xl text-xl font-bold md:text-2xl">{p.problem}</p>
          </section>
        </Reveal>
      )}

      <section className="mt-14">
        <Reveal>
          <h2 className="heading-line font-display text-2xl font-bold md:text-3xl">{approach ? "How I approached it" : "How it works"}</h2>
        </Reveal>
        <ol className="flow mt-8 grid gap-4 lg:auto-cols-fr lg:grid-flow-col">
          {steps.map((step, i) => (
            <li key={step.title} className="flow-step relative">
              <Reveal delay={i * 110} className="h-full">
                <Spotlight className="h-full p-5">
                  <span className="flow-number font-mono" style={{ animationDelay: `${i * 0.6}s` }}>
                    {i + 1}
                  </span>
                  <h3 className="font-display mt-4 text-lg font-bold">{step.title}</h3>
                  <p className="mt-2 text-sm text-[var(--muted)]">{step.detail}</p>
                </Spotlight>
              </Reveal>
            </li>
          ))}
        </ol>
      </section>

      <section className="mt-14">
        <Reveal>
          <h2 className="heading-line font-display text-2xl font-bold md:text-3xl">{approach || p.role?.startsWith("Team") ? "What I worked on" : "What I built"}</h2>
        </Reveal>
        <ul className="mt-8 grid gap-4 md:grid-cols-2">
          {p.work.map((item, i) => (
            <li key={item}>
              <Reveal delay={(i % 2) * 120} className="h-full">
                <Spotlight className="flex h-full gap-3 p-5">
                  <span aria-hidden className="text-[var(--tone)]">
                    ✦
                  </span>
                  <p>{item}</p>
                </Spotlight>
              </Reveal>
            </li>
          ))}
        </ul>
      </section>

      <Reveal>
        <section className="tone-card mt-14 rounded-2xl p-6 md:p-10">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-[var(--tone)]">Result</h2>
          <p className="font-display mt-3 max-w-4xl text-2xl font-bold leading-snug md:text-4xl">
            <CountUp text={p.result} />
          </p>
        </section>
      </Reveal>

      <ul aria-label="Tools used" className="mt-8 flex flex-wrap gap-2">
        {p.tags.map((tag) => (
          <li key={tag} className="chip rounded-full border border-[var(--line)] px-4 py-1.5 text-sm text-[var(--muted)]">
            {tag}
          </li>
        ))}
      </ul>

      <Reveal>
        <section className="mt-14 flex flex-wrap items-center gap-3">
          <p className="font-display mr-2 text-xl font-bold">Need something like this?</p>
          <a
            href={`mailto:${site.email}?subject=${encodeURIComponent(`About ${p.name}`)}`}
            className="cta rounded-full bg-[var(--accent)] px-6 py-3 text-sm font-bold text-[var(--bg)]"
          >
            Email me
          </a>
          {p.id === "accounts-payable" && (
            <Link href="/classic#match" className="cta rounded-full border border-[var(--line)] px-6 py-3 text-sm font-semibold">
              Try the invoice check
            </Link>
          )}
        </section>
      </Reveal>

      <nav aria-label="More projects" className="mt-14 grid gap-4 border-t border-[var(--line)] pt-8 sm:grid-cols-2">
        <Link href={`/work/${previous.id}`} className="panel cta p-5 hover:border-[var(--tone)]">
          <span className="text-xs text-[var(--muted)]">← Previous</span>
          <span className="font-display mt-1 block font-bold">{previous.name}</span>
        </Link>
        <Link href={`/work/${next.id}`} className="panel cta p-5 text-right hover:border-[var(--tone)]">
          <span className="text-xs text-[var(--muted)]">Next →</span>
          <span className="font-display mt-1 block font-bold">{next.name}</span>
        </Link>
      </nav>
    </main>
  );
}
