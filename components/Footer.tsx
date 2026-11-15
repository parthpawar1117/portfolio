import { site } from "@/lib/content";
import { Reveal } from "@/components/ui/Reveal";
import { Snowflake } from "@/components/ui/Snowflake";

export function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="relative overflow-hidden border-t border-ink/15">
      <div className="mx-auto max-w-[1400px] px-6 py-16 sm:px-10 md:py-24">
        {/* giant wordmark */}
        <Reveal>
          <a
            href="#top"
            className="group flex flex-wrap items-center gap-x-5 gap-y-2"
            aria-label="Back to top"
          >
            <Snowflake
              size={44}
              className="text-flame transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:rotate-[120deg]"
            />
            <span className="riso-echo font-display text-[clamp(3rem,13vw,10rem)] font-bold leading-[0.82] tracking-[-0.04em] text-ink-deep">
              {site.name}
            </span>
          </a>
        </Reveal>

        {/* baseline */}
        <div className="mt-12 flex flex-col gap-4 border-t border-ink/12 pt-6 text-sm text-ink-soft sm:flex-row sm:items-center sm:justify-between md:mt-16">
          <Reveal delay={0.05}>
            <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <span className="font-mono text-xs uppercase tracking-[0.18em] text-flame">
                Built by hand
              </span>
              <span className="text-ink-faint">
                in {site.location} &middot; &copy; {year}
              </span>
            </span>
          </Reveal>
          <Reveal delay={0.1}>
            <a
              href="#top"
              className="group inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.18em] text-ink transition-colors duration-300 hover:text-flame"
            >
              Back to top
              <svg
                width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden
                className="-translate-y-0 transition-transform duration-300 ease-out group-hover:-translate-y-1"
              >
                <path d="M8 13V3M4 7l4-4 4 4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </a>
          </Reveal>
        </div>
      </div>
    </footer>
  );
}
