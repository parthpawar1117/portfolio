import { projects, alsoBuilt, githubProfile } from "@/lib/content";
import { Reveal } from "@/components/ui/Reveal";
import { SplitText } from "@/components/ui/SplitText";
import { ProjectCard } from "./ProjectCard";

export function Projects() {
  return (
    <section id="work" className="relative py-28 md:py-40">
      <div className="mx-auto max-w-[1400px] px-6 sm:px-10">
        <div className="mb-14 flex flex-col gap-4 md:mb-20 md:flex-row md:items-end md:justify-between">
          <SplitText
            as="h2"
            inView
            text="Systems I built."
            className="t-display block max-w-2xl font-semibold text-ink-deep"
          />
          <Reveal delay={0.1}>
            <p className="font-mono text-xs text-ink-faint md:text-right">
              Five of them. Hover to look.
            </p>
          </Reveal>
        </div>

        {/* featured — cards */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 md:gap-8">
          {projects.map((p, i) => (
            <Reveal key={p.slug} delay={(i % 2) * 0.06} y={40}>
              <ProjectCard project={p} index={i} />
            </Reveal>
          ))}
        </div>

        {/* also built — inverse: a plain list that floods on hover */}
        <div className="mt-24 md:mt-32">
          <Reveal>
            <p className="mb-6 font-mono text-xs uppercase tracking-[0.2em] text-ink-faint">
              Also built
            </p>
          </Reveal>
          <ul className="border-t border-ink/15">
            {alsoBuilt.map((item, i) => {
              const fill = i % 2 === 0 ? "bg-ink-deep" : "bg-flame";
              return (
                <Reveal as="li" key={item.name} delay={i * 0.04}>
                  <a
                    href={item.repo ?? githubProfile}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group relative block overflow-hidden border-b border-ink/15"
                  >
                    <span
                      aria-hidden
                      className={`absolute inset-0 origin-left scale-x-0 ${fill} transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-x-100`}
                    />
                    <div className="relative flex items-baseline justify-between gap-6 px-4 py-6">
                      <span className="font-display text-xl font-semibold text-ink-deep transition-all duration-300 group-hover:translate-x-2 group-hover:text-paper-soft md:text-2xl">
                        {item.name}
                      </span>
                      <span className="hidden max-w-md text-right text-sm text-ink-soft transition-colors duration-300 group-hover:text-paper-soft/85 sm:block">
                        {item.blurb}
                      </span>
                    </div>
                  </a>
                </Reveal>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
