import { projects, site } from "@/data/content";
import { MissionControl } from "@/components/MissionControl";
import { Rotator } from "@/components/fx";

const tools = [...new Set(projects.flatMap((p) => p.tags))];
const subjects = ["invoices", "purchase orders", "goods receipts", "vendor paperwork", "camera feeds", "customer calls"];

export function Hero() {
  const words = site.headline.split(" ");
  // The part after the comma is the promise, so it gets the colour
  const promise = words.findIndex((word) => word.endsWith(",")) + 1;

  return (
    <section id="top" className="relative overflow-hidden px-5 pb-16 pt-4 md:px-10 md:pb-20">
      <div className="pointer-events-none absolute inset-0 grid-fade" aria-hidden />

      <div className="relative mx-auto max-w-6xl">
        <p className="anim-rise font-display text-sm font-semibold uppercase tracking-[0.2em] text-[var(--accent-ink)]">
          {site.role}
        </p>

        <h1 className="font-display mt-4 max-w-4xl text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-5xl md:text-6xl">
          {words.map((word, i) => (
            <span key={i}>
              <span className={`word ${i >= promise ? "shine" : ""}`} style={{ animationDelay: `${i * 0.09}s` }}>
                {word}
              </span>{" "}
            </span>
          ))}
        </h1>

        <p className="anim-rise-3 mt-4 text-xl md:text-2xl">
          AI for your <Rotator phrases={subjects} />
        </p>

        <p className="anim-rise-3 mt-5 max-w-2xl text-lg text-[var(--muted)]">{site.tagline}</p>

        <div className="anim-rise-3 mt-7 flex flex-wrap items-center gap-3">
          <a href="#contact" className="cta rounded-full bg-[var(--accent)] px-6 py-3 text-sm font-bold text-[var(--bg)]">
            Talk about your workflow
          </a>
          <a
            href="#match"
            className="cta rounded-full border border-[var(--line)] bg-[var(--panel)] px-6 py-3 text-sm font-semibold hover:border-[var(--accent)]"
          >
            Try the invoice check
          </a>
          <p className="text-sm text-[var(--muted)]">{site.location}</p>
        </div>

        <MissionControl />

        <div className="marquee mt-12" aria-label="Tools I work with">
          <ul className="marquee-track">
            {[...tools, ...tools].map((tool, i) => (
              <li
                key={i}
                aria-hidden={i >= tools.length}
                className={`chip whitespace-nowrap rounded-full border border-[var(--line)] bg-[var(--panel)] px-4 py-1.5 text-sm text-[var(--muted)] ${i >= tools.length ? "marquee-copy" : ""}`}
              >
                {tool}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
