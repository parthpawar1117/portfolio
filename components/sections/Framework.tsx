import { framework } from "@/lib/content";
import { Reveal } from "@/components/ui/Reveal";
import { SplitText } from "@/components/ui/SplitText";

export function Framework() {
  return (
    <section id="framework" className="py-28 md:py-40">
      <div className="mx-auto max-w-[1400px] px-6 sm:px-10">
        <div className="max-w-2xl">
          <SplitText
            as="h2"
            inView
            text={framework.heading}
            className="t-display block font-semibold text-ink-deep"
          />
          <Reveal delay={0.1}>
            <p className="mt-5 text-lg leading-relaxed text-ink-soft">{framework.intro}</p>
          </Reveal>
        </div>

        <div className="mt-16 border-t border-ink/15 md:mt-24">
          {framework.stages.map((s, i) => {
            const fill = i % 2 === 0 ? "bg-flame" : "bg-ink-deep";
            return (
              <Reveal key={s.index} delay={i * 0.06}>
                <div className="group relative overflow-hidden border-b border-ink/15">
                  <span
                    aria-hidden
                    className={`absolute inset-0 origin-left scale-x-0 ${fill} transition-transform duration-[600ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-x-100`}
                  />
                  <div className="relative grid grid-cols-1 items-center gap-6 px-3 py-10 md:grid-cols-[auto_1fr] md:gap-12 md:py-14">
                    <span className="font-display text-[clamp(3.5rem,10vw,8rem)] font-bold leading-none text-ink-deep/[0.09] transition-colors duration-300 group-hover:text-paper-soft/25 md:w-[2.6ch]">
                      {s.index}
                    </span>
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-[1fr_1.2fr] md:gap-12">
                      <div>
                        <h3 className="font-display text-2xl font-semibold text-ink-deep transition-colors duration-300 group-hover:text-paper-soft md:text-3xl">
                          {s.name}
                        </h3>
                        <p className="mt-3 text-lg font-medium leading-snug text-ink transition-colors duration-300 group-hover:text-paper-soft">
                          {s.line}
                        </p>
                      </div>
                      <p className="max-w-md leading-relaxed text-ink-soft transition-colors duration-300 group-hover:text-paper-soft/80">
                        {s.detail}
                      </p>
                    </div>
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
