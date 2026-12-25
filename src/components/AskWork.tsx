import { Chat } from "@/components/Chat";

export function AskWork() {
  return (
    <section id="ask" className="border-t border-[var(--line)] px-5 py-16 md:px-10 md:py-20">
      <div className="mx-auto max-w-3xl">
        <h2 className="heading-line font-display text-3xl font-bold tracking-tight md:text-4xl">Ask V, my AI assistant</h2>
        <p className="mt-3 text-[var(--muted)]">Describe your problem or ask about my work. V answers from my project notes.</p>
        <div className="panel mt-6 flex h-[460px] flex-col p-4">
          <Chat />
        </div>
      </div>
    </section>
  );
}
