import { site } from "@/lib/content";
import { Reveal } from "@/components/ui/Reveal";
import { SplitText } from "@/components/ui/SplitText";
import { FlipLink } from "@/components/ui/flip-links";
import { Globe } from "@/components/ui/Globe";

/* Finale on the same cream field — navy ink, orange accents, a big halftone
   motif. No inverted block; the page stays one continuous sheet. */
export function Contact() {
  return (
    <section id="contact" className="relative overflow-hidden py-32 md:py-48">
      {/* large halftone ink motif, bleeding off the edge */}
      <div
        aria-hidden
        className="halftone pointer-events-none absolute -right-24 top-1/2 h-[36rem] w-[36rem] -translate-y-1/2 rounded-full opacity-[0.10]"
        style={{ maskImage: "radial-gradient(circle, black 40%, transparent 70%)" }}
      />
      <div className="relative mx-auto max-w-[1400px] px-6 sm:px-10">
        <div className="flex flex-col gap-12 md:flex-row md:items-center md:justify-between md:gap-10">
          <div className="max-w-3xl">
            <p className="label mb-6">Have a good one in mind?</p>
            <SplitText
              as="h2"
              inView
              text="Let's build something meaningful."
              className="t-display block font-semibold text-ink-deep"
            />
          </div>
          {/* pixelated globe, marking Pune */}
          <Reveal delay={0.2}>
            <div className="relative mx-auto aspect-square w-[210px] shrink-0 sm:w-[260px] md:mx-0 md:w-[300px] lg:w-[340px]">
              <Globe className="h-full w-full" />
            </div>
          </Reveal>
        </div>

        {/* a wavelength (full-bleed, screen to screen) instead of the email */}
        <Reveal delay={0.15}>
          <div
            className="relative left-1/2 mt-12 h-24 w-screen -translate-x-1/2 overflow-hidden md:mt-16 md:h-36"
            aria-hidden
          >
            <svg
              className="wave-flow h-full w-[200%]"
              viewBox="0 0 1600 200"
              preserveAspectRatio="none"
              fill="none"
            >
              <path
                d="M0 100 C 133 24 267 24 400 100 C 533 176 667 176 800 100 C 933 24 1067 24 1200 100 C 1333 176 1467 176 1600 100"
                stroke="var(--color-flame)"
                strokeWidth="4"
                strokeLinecap="round"
              />
              <path
                d="M0 100 C 133 176 267 176 400 100 C 533 24 667 24 800 100 C 933 176 1067 176 1200 100 C 1333 24 1467 24 1600 100"
                stroke="var(--color-ink)"
                strokeWidth="3"
                strokeLinecap="round"
                opacity="0.45"
              />
            </svg>
          </div>
        </Reveal>

        <Reveal delay={0.22}>
          <div className="relative mx-auto mt-16 h-[380px] w-full max-w-3xl md:mt-24 md:h-[500px]">
            {site.socials.map((s, i) => {
              const p = [
                { l: "1%", t: "0%", r: -8 },
                { l: "48%", t: "18%", r: 7 },
                { l: "6%", t: "38%", r: -5 },
                { l: "45%", t: "60%", r: 10 },
                { l: "4%", t: "82%", r: -6 },
              ][i % 5];
              return (
                <FlipLink
                  key={s.label}
                  href={s.href}
                  className="absolute text-4xl text-ink md:text-6xl"
                  style={{ left: p.l, top: p.t, transform: `rotate(${p.r}deg)` }}
                >
                  {s.label}
                </FlipLink>
              );
            })}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
