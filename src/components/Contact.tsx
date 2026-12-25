import { site } from "@/data/content";

const secondary =
  "cta rounded-full border border-[var(--line)] bg-[var(--panel)] px-6 py-3 text-sm font-semibold hover:border-[var(--accent)]";

export function Contact() {
  const mail = `mailto:${site.email}?subject=${encodeURIComponent("Freelance project inquiry")}&body=${encodeURIComponent(
    "Hi Vijay,\n\nI need help with:\nTimeline:\nBudget range:\n\n",
  )}`;
  const wa = `https://wa.me/${site.whatsapp}?text=${encodeURIComponent("Hi Vijay, I have an AI project I'd like to discuss.")}`;

  return (
    <section id="contact" className="border-t border-[var(--line)] px-5 py-16 md:px-10 md:py-24">
      <div className="mx-auto max-w-6xl">
        <h2 className="font-display text-3xl font-bold tracking-tight md:text-5xl">
          What task eats up your team&apos;s time?
        </h2>
        <p className="mt-4 max-w-xl text-lg text-[var(--muted)]">
          Describe the task and send a few sample documents. I will tell you what AI can take over, what still
          needs a person and what a small pilot would include.
        </p>

        <div className="mt-10 flex flex-wrap gap-3">
          {site.bookingUrl && (
            <a
              href={site.bookingUrl}
              target="_blank"
              rel="noreferrer"
              className="cta rounded-full bg-[var(--ink)] px-6 py-3 text-sm font-bold text-[var(--bg)]"
            >
              Book a call
            </a>
          )}
          <a href={mail} className="cta rounded-full bg-[var(--accent)] px-6 py-3 text-sm font-bold text-[var(--bg)]">
            Email {site.email}
          </a>
          <a href={wa} target="_blank" rel="noreferrer" className={secondary}>
            WhatsApp
          </a>
          <a href={site.github} target="_blank" rel="noreferrer" className={secondary}>
            GitHub
          </a>
          <a href={`tel:${site.phone.replace(/\s/g, "")}`} className={secondary}>
            {site.phone}
          </a>
        </div>
      </div>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="border-t border-[var(--line)] px-5 py-8 text-sm text-[var(--muted)] md:px-10">
      <div className="mx-auto flex max-w-6xl flex-col gap-2 md:flex-row md:items-center md:justify-between">
        <p className="font-display font-semibold text-[var(--ink)]">{site.name}</p>
        <p>Freelance AI engineering · {new Date().getFullYear()}</p>
      </div>
    </footer>
  );
}
