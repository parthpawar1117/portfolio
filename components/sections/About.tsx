import { about, experience } from "@/lib/content";
import { Reveal } from "@/components/ui/Reveal";

export function About() {
  return (
    <section id="about" className="py-28 md:py-40">
      <div className="mx-auto max-w-[1400px] px-6 sm:px-10">
        <Reveal>
          <p className="t-title max-w-4xl font-display font-medium leading-[1.1] tracking-[-0.02em] text-ink-deep">
            {about.paragraphs[0]}
          </p>
        </Reveal>

        <Reveal delay={0.1}>
          <p className="mt-14 max-w-xl text-lg leading-relaxed text-ink-soft md:mt-20">
            {about.paragraphs[1]}
          </p>
        </Reveal>

        {/* experience — every place, shown */}
        <div className="mt-16 md:mt-24">
          <Reveal>
            <p className="mb-4 font-mono text-xs uppercase tracking-[0.2em] text-ink-faint">
              Where I&rsquo;ve been
            </p>
          </Reveal>
          <ul className="border-b border-ink/15">
            {experience.map((e, i) => (
              <Reveal as="li" key={e.org} delay={i * 0.05}>
                <div className="group relative grid grid-cols-1 items-baseline gap-1 overflow-hidden border-t border-ink/15 py-6 pl-4 pr-2 transition-colors duration-300 hover:bg-flame/[0.05] md:grid-cols-[130px_1fr_1.2fr] md:gap-8">
                  {/* growing flame edge */}
                  <span
                    aria-hidden
                    className="absolute left-0 top-0 h-full w-[3px] origin-top scale-y-0 bg-flame transition-transform duration-[500ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-y-100"
                  />
                  <span className="font-mono text-sm text-flame transition-transform duration-300 ease-out group-hover:translate-x-1">
                    {e.when}
                  </span>
                  <span className="transition-transform duration-300 ease-out group-hover:translate-x-1.5">
                    <span className="font-display text-xl font-semibold text-ink-deep transition-colors duration-300 group-hover:text-flame">
                      {e.role}
                    </span>
                    <span className="mt-0.5 block text-sm text-ink-soft">
                      {e.link ? (
                        <a
                          href={e.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="ink-underline pb-0.5 transition-colors duration-300 hover:text-flame"
                        >
                          {e.org}
                        </a>
                      ) : (
                        e.org
                      )}
                    </span>
                  </span>
                  <span className="flex items-baseline gap-2 text-ink-soft md:justify-end md:text-right">
                    {e.note}
                    <svg
                      width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden
                      className="hidden shrink-0 -translate-x-1 self-center text-flame opacity-0 transition-all duration-300 ease-out group-hover:translate-x-0 group-hover:opacity-100 md:block"
                    >
                      <path d="M4 12L12 4M12 4H5M12 4V11" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </span>
                </div>
              </Reveal>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
