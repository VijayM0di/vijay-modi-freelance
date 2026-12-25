import { CountUp, Reveal, Spotlight } from "@/components/fx";
import { offers, proofs, services } from "@/data/content";

export function Services() {
  return (
    <section id="offers" className="border-t border-[var(--line)] px-5 py-16 md:px-10 md:py-20">
      <div className="mx-auto max-w-6xl">
        <Reveal>
          <h2 className="heading-line font-display text-3xl font-bold tracking-tight md:text-4xl">How we can work together</h2>
          <p className="mt-3 max-w-2xl text-[var(--muted)]">
            Start small, with your own documents. You deal with one engineer for everything: the AI, the server side,
            the screens and the launch.
          </p>
        </Reveal>

        <ol className="mt-10 grid gap-4 md:grid-cols-3">
          {offers.map((o, i) => (
            <li key={o.title}>
              <Reveal delay={i * 120} className="h-full">
                <Spotlight className="h-full p-6">
                  <p className="font-mono text-sm text-[var(--accent-ink)]">0{i + 1}</p>
                  <h3 className="font-display mt-2 text-xl font-bold">{o.title}</h3>
                  <p className="mt-2 text-[var(--muted)]">{o.blurb}</p>
                </Spotlight>
              </Reveal>
            </li>
          ))}
        </ol>

        <div className="mt-14 grid gap-8 md:grid-cols-2">
          {services.map((s, i) => (
            <Reveal key={s.title} delay={(i % 2) * 120}>
              <div className="border-t border-[var(--line)] pt-5">
                <h3 className="font-display text-lg font-bold">{s.title}</h3>
                <p className="mt-2 text-[var(--muted)]">{s.blurb}</p>
              </div>
            </Reveal>
          ))}
        </div>

        <div className="mt-14 grid grid-cols-2 gap-4 md:grid-cols-4">
          {proofs.map((p) => (
            <Spotlight key={p.label} className="px-4 py-5">
              <p className="font-display text-2xl font-bold text-[var(--accent-ink)] md:text-3xl">
                <CountUp text={p.value} />
              </p>
              <p className="mt-1 text-sm font-semibold">{p.label}</p>
              <p className="mt-1 text-xs text-[var(--muted)]">{p.note}</p>
            </Spotlight>
          ))}
        </div>
      </div>
    </section>
  );
}
