import { stack } from "@/lib/content";
import { SplitText } from "@/components/ui/SplitText";
import { Reveal } from "@/components/ui/Reveal";

/* The stack, rendered as literal layers. Each band floods color on hover and
   carries its own one-line story. */
export function TechStack() {
  return (
    <section id="stack" className="py-28 md:py-40">
      <div className="mx-auto max-w-[1400px] px-6 sm:px-10">
        <div className="mb-12 max-w-2xl md:mb-16">
          <SplitText
            as="h2"
            inView
            text="The stack, top to bottom."
            className="t-display block font-semibold text-ink-deep"
          />
          <Reveal delay={0.1}>
            <p className="mt-5 text-lg leading-relaxed text-ink-soft">
              Four layers. Skills grow through practice; here is what I have been learning and applying across projects.
            </p>
          </Reveal>
        </div>

        <div className="border-b border-ink/15">
          {stack.map((layer, i) => {
            const fill = i % 2 === 0 ? "bg-ink-deep" : "bg-flame";
            const depth = `L${i + 1}`;
            return (
              <Reveal key={layer.group} delay={i * 0.05}>
                <div className="group relative overflow-hidden border-t border-ink/15">
                  <span
                    aria-hidden
                    className={`absolute inset-0 origin-left scale-x-0 ${fill} transition-transform duration-[550ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-x-100`}
                  />
                  <div className="relative grid grid-cols-1 gap-4 px-3 py-8 transition-colors md:grid-cols-[auto_1fr_1.5fr] md:items-center md:gap-10">
                    <span
                      aria-hidden
                      className="font-mono text-sm font-medium tracking-[0.2em] text-flame transition-all duration-300 group-hover:text-paper-soft md:w-[3ch] md:group-hover:translate-x-1"
                    >
                      {depth}
                    </span>
                    <div className="transition-transform duration-300 ease-out md:group-hover:translate-x-1.5">
                      <h3 className="font-display text-2xl font-semibold text-ink-deep transition-colors duration-300 group-hover:text-paper-soft md:text-3xl">
                        {layer.group}
                      </h3>
                      <p className="mt-1 text-sm text-ink-faint transition-colors duration-300 group-hover:text-paper-soft/75">
                        {layer.note}
                      </p>
                    </div>
                    <ul className="flex flex-wrap gap-x-6 gap-y-2">
                      {layer.items.map((item) => (
                        <li
                          key={item}
                          className="font-mono text-sm text-ink transition-colors duration-300 group-hover:text-paper-soft md:text-base"
                        >
                          {item}
                        </li>
                      ))}
                    </ul>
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
