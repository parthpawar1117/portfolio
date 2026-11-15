import Link from "next/link";
import { Reveal } from "@/components/ui/Reveal";
import { CountUp } from "@/components/ui/CountUp";
import { PixelMotif } from "@/components/sections/PixelMotif";
import { ProjectMotif } from "@/components/sections/ProjectMotif";
import { Button } from "@/components/ui/Button";
import { githubProfile, type Project } from "@/lib/content";

/* Each project gets a genuinely different page structure. No layout is reused. */

function Back() {
  return (
    <Reveal>
      <Link
        href="/#work"
        className="ink-underline pb-0.5 font-mono text-xs uppercase tracking-[0.18em] text-ink-soft hover:text-flame"
      >
        &larr; All work
      </Link>
    </Reveal>
  );
}

function MetaGrid({ project, className = "" }: { project: Project; className?: string }) {
  const repo = project.repo ?? githubProfile;
  const rows: [string, React.ReactNode][] = [
    ["Year", project.year],
    ["Role", project.role],
    ["Built with", project.stack.join(", ")],
    [
      "Source",
      <a key="s" href={repo} target="_blank" rel="noopener noreferrer" className="ink-underline pb-0.5 text-ink hover:text-flame">
        Repository
      </a>,
    ],
  ];
  if (project.site) {
    rows.push([
      "Website",
      <a key="w" href={project.site} target="_blank" rel="noopener noreferrer" className="ink-underline pb-0.5 text-ink hover:text-flame">
        {project.site.replace(/^https?:\/\//, "")}
      </a>,
    ]);
  }
  return (
    <dl className={`flex flex-wrap gap-x-12 gap-y-5 ${className}`}>
      {rows.map(([k, v]) => (
        <div key={k} className="max-w-md">
          <dt className="font-mono text-xs uppercase tracking-[0.18em] text-ink-faint">{k}</dt>
          <dd className="mt-1 text-ink">{v}</dd>
        </div>
      ))}
    </dl>
  );
}

function NextProject({ next }: { next: Project }) {
  return (
    <section className="border-t border-ink/15 py-20">
      <div className="mx-auto flex max-w-[1400px] flex-col items-start gap-6 px-6 sm:px-10 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.18em] text-ink-faint">Next</p>
          <Link
            href={`/work/${next.slug}`}
            className="mt-2 block font-display text-[clamp(2rem,6vw,4rem)] font-semibold text-ink-deep transition-colors duration-300 hover:text-flame"
          >
            {next.name}
          </Link>
        </div>
        <Button href="/#work" variant="ghost">Back to all work</Button>
      </div>
    </section>
  );
}

/* Two topic assets, always side-by-side (1 row x 2 cols) so neither gets huge.
   `mode` only tweaks the max width the pair is allowed to occupy. */
function Shots({ slug, mode }: { slug: string; mode: "split" | "stacked" }) {
  return (
    <div
      className={`mx-auto grid grid-cols-1 gap-6 sm:grid-cols-2 ${
        mode === "stacked" ? "max-w-3xl" : ""
      }`}
    >
      <Reveal><PixelMotif slug={slug} variant={0} /></Reveal>
      <Reveal delay={0.08}><PixelMotif slug={slug} variant={1} tint="#E8451C" /></Reveal>
    </div>
  );
}

const Chips = ({ items }: { items: string[] }) => (
  <div className="flex flex-wrap gap-3">
    {items.map((h, i) => (
      <Reveal key={i} delay={(i % 3) * 0.04}>
        <span className="inline-block rounded-full border border-ink/15 bg-paper-soft/40 px-4 py-2 text-sm text-ink">{h}</span>
      </Reveal>
    ))}
  </div>
);

/* ============================ 1 · ZYPHRON · terminal / deploy log ========= */
function Zyphron({ project, next }: { project: Project; next: Project }) {
  const cs = project.caseStudy;
  return (
    <article className="pt-[68px]">
      <header className="mx-auto max-w-[1400px] px-6 pt-16 sm:px-10 md:pt-24">
        <Back />
        <Reveal delay={0.05}>
          <p className="label mb-4 mt-10">{project.kind}</p>
          <h1 className="font-display text-[clamp(3rem,10vw,8rem)] font-bold leading-[0.85] text-ink-deep">{project.name}</h1>
        </Reveal>
        <Reveal delay={0.1}>
          <p className="t-title mt-6 max-w-3xl font-display font-medium text-ink">{project.blurb}</p>
        </Reveal>
        <Reveal delay={0.15}>
          <div className="mt-12 rounded-[14px] border border-ink/15 bg-paper-soft/60 p-6 md:p-7">
            <MetaGrid project={project} />
          </div>
        </Reveal>
      </header>

      <div className="mx-auto mt-14 max-w-[1400px] px-6 sm:px-10">
        <Reveal><ProjectMotif slug="zyphron" className="aspect-[16/8] w-full" /></Reveal>
      </div>

      <section className="mx-auto max-w-[1400px] px-6 py-24 sm:px-10">
        <Reveal><p className="label mb-4">// the wall</p></Reveal>
        <Reveal delay={0.05}><p className="max-w-3xl text-2xl leading-relaxed text-ink md:text-3xl">{cs.problem}</p></Reveal>
      </section>

      <section className="mx-auto max-w-[1400px] px-6 pb-24 sm:px-10">
        <Reveal><p className="label mb-6">the build</p></Reveal>
        <div className="rounded-[14px] border border-ink/15 bg-paper-soft/60 p-6 md:p-8">
          <ol className="flex flex-col gap-5">
            {cs.process.map((s, i) => (
              <Reveal as="li" key={i} delay={i * 0.05}>
                <div className="flex gap-4">
                  <span className="font-mono text-sm text-flame">{String(i + 1).padStart(2, "0")}</span>
                  <span className="font-mono text-sm text-flame">$</span>
                  <p className="text-base leading-relaxed text-ink">{s}</p>
                </div>
              </Reveal>
            ))}
          </ol>
        </div>
        <div className="mt-10"><Shots slug="zyphron" mode="stacked" /></div>
      </section>

      <section className="mx-auto max-w-[1400px] px-6 pb-24 sm:px-10">
        <Reveal><p className="label mb-4">what shipped</p></Reveal>
        <Reveal delay={0.05}><p className="max-w-3xl text-2xl leading-relaxed text-ink md:text-3xl">{cs.outcome}</p></Reveal>
        <Reveal delay={0.1}>
          <div className="mt-12 grid grid-cols-1 gap-8 sm:grid-cols-3">
            {cs.metrics.map((m) => (
              <div key={m.label} className="border-t-2 border-flame pt-4">
                <p className="font-display text-5xl font-semibold text-ink-deep md:text-6xl"><CountUp value={m.value} /></p>
                <p className="mt-2 text-sm text-ink-soft">{m.label}</p>
              </div>
            ))}
          </div>
        </Reveal>
      </section>

      <section className="mx-auto max-w-[1400px] px-6 pb-28 sm:px-10">
        <Reveal><p className="label mb-6">in the box</p></Reveal>
        <ul className="grid grid-cols-1 gap-x-12 sm:grid-cols-2">
          {cs.highlights.map((h, i) => (
            <Reveal as="li" key={i} delay={(i % 2) * 0.05}>
              <div className="flex gap-3 border-t border-ink/12 py-5">
                <span className="font-mono text-flame">&gt;</span>
                <p className="text-ink">{h}</p>
              </div>
            </Reveal>
          ))}
        </ul>
      </section>
      <NextProject next={next} />
    </article>
  );
}

/* ============================ 2 · EEG · centered broadcast ============= */
function Voxora({ project, next }: { project: Project; next: Project }) {
  const cs = project.caseStudy;
  return (
    <article className="pt-[68px]">
      <header className="mx-auto max-w-[1000px] px-6 pt-16 text-center sm:px-10 md:pt-28">
        <Back />
        <Reveal delay={0.05}>
          <p className="label mb-5 mt-10">{project.kind}</p>
          <h1 className="mx-auto font-display text-[clamp(3rem,10vw,8rem)] font-bold leading-[0.9] text-ink-deep">{project.name}</h1>
        </Reveal>
        <Reveal delay={0.1}>
          <p className="t-title mx-auto mt-8 max-w-2xl font-display font-medium text-ink">{project.blurb}</p>
        </Reveal>
        <Reveal delay={0.15}><div className="mt-12 flex justify-center"><MetaGrid project={project} className="justify-center" /></div></Reveal>
      </header>

      <div className="mx-auto mt-16 max-w-[1400px] px-6 sm:px-10">
        <Reveal><ProjectMotif slug="eeg-analysis" className="aspect-[16/8] w-full" /></Reveal>
      </div>

      <section className="mx-auto max-w-2xl px-6 py-24 text-center sm:px-10">
        <Reveal><p className="label mb-4">the question</p></Reveal>
        <Reveal delay={0.05}><p className="text-xl leading-relaxed text-ink">{cs.problem}</p></Reveal>
      </section>

      <section className="mx-auto max-w-2xl px-6 pb-16 text-center sm:px-10">
        <Reveal><p className="label mb-10">the method</p></Reveal>
        <ol className="flex flex-col gap-10">
          {cs.process.map((s, i) => (
            <Reveal as="li" key={i} delay={i * 0.05}>
              <span className="font-mono text-sm text-flame">{String(i + 1).padStart(2, "0")}</span>
              <p className="mx-auto mt-2 max-w-xl text-lg leading-relaxed text-ink">{s}</p>
            </Reveal>
          ))}
        </ol>
      </section>

      <div className="mx-auto max-w-[1200px] px-6 pb-24 sm:px-10"><Shots slug="eeg-analysis" mode="split" /></div>

      <section className="mx-auto max-w-2xl px-6 pb-16 text-center sm:px-10">
        <Reveal><p className="label mb-4">what it found</p></Reveal>
        <Reveal delay={0.05}><p className="text-xl leading-relaxed text-ink">{cs.outcome}</p></Reveal>
        <Reveal delay={0.1}>
          <div className="mt-12 grid grid-cols-3 gap-6">
            {cs.metrics.map((m) => (
              <div key={m.label}>
                <p className="font-display text-4xl font-semibold text-ink-deep md:text-5xl"><CountUp value={m.value} /></p>
                <p className="mt-2 text-xs text-ink-soft">{m.label}</p>
              </div>
            ))}
          </div>
        </Reveal>
      </section>

      <section className="mx-auto max-w-3xl px-6 pb-28 text-center sm:px-10">
        <Reveal><p className="label mb-6">signal chain</p></Reveal>
        <div className="flex justify-center"><Chips items={cs.highlights} /></div>
      </section>
      <NextProject next={next} />
    </article>
  );
}

/* ============================ 3 · TOTP · sticky spec (navy) ============= */
function ZtaAi({ project, next }: { project: Project; next: Project }) {
  const cs = project.caseStudy;
  return (
    <article className="pt-[68px]">
      <div className="mx-auto max-w-[1400px] px-6 pt-16 sm:px-10 md:pt-24">
        <Back />
        <div className="mt-10 grid grid-cols-1 gap-12 md:grid-cols-[0.85fr_1.15fr] md:gap-16">
          <div className="md:sticky md:top-28 md:self-start">
            <Reveal>
              <p className="mb-4 font-mono text-xs uppercase tracking-[0.2em] text-ink-deep">{project.kind}</p>
              <h1 className="font-display text-[clamp(2.6rem,7vw,5rem)] font-bold leading-[0.9] text-ink-deep">{project.name}</h1>
            </Reveal>
            <Reveal delay={0.1}><p className="mt-6 text-lg leading-relaxed text-ink">{project.blurb}</p></Reveal>
            <Reveal delay={0.15}><div className="mt-8"><ProjectMotif slug="totp-authenticator" className="aspect-[4/3] w-full" /></div></Reveal>
            <Reveal delay={0.2}><div className="mt-8 border-t border-ink/15 pt-6"><MetaGrid project={project} className="flex-col gap-y-4" /></div></Reveal>
          </div>

          <div className="flex flex-col gap-14 pb-16">
            <Reveal>
              <div className="grid grid-cols-3 gap-4 rounded-[16px] border border-ink/15 bg-paper-soft/50 p-6">
                {cs.metrics.map((m) => (
                  <div key={m.label}>
                    <p className="font-display text-3xl font-semibold text-ink-deep md:text-4xl"><CountUp value={m.value} /></p>
                    <p className="mt-1 text-xs text-ink-soft">{m.label}</p>
                  </div>
                ))}
              </div>
            </Reveal>
            <div>
              <Reveal><h2 className="mb-4 font-mono text-xs uppercase tracking-[0.2em] text-ink-deep">The threat model</h2></Reveal>
              <Reveal delay={0.05}><p className="text-lg leading-relaxed text-ink">{cs.problem}</p></Reveal>
            </div>
            <div>
              <Reveal><h2 className="mb-5 font-mono text-xs uppercase tracking-[0.2em] text-ink-deep">The implementation</h2></Reveal>
              <ol className="flex flex-col gap-4">
                {cs.process.map((s, i) => (
                  <Reveal as="li" key={i} delay={i * 0.04}>
                    <div className="flex gap-4 rounded-[12px] border border-ink/12 bg-paper-soft/40 p-5 transition-[transform,background-color,border-color] duration-300 ease-out hover:-translate-y-1 hover:border-flame/40 hover:bg-paper-soft/70">
                      <span className="font-mono text-sm text-ink-deep">{String(i + 1).padStart(2, "0")}</span>
                      <p className="leading-relaxed text-ink">{s}</p>
                    </div>
                  </Reveal>
                ))}
              </ol>
            </div>
            <Shots slug="totp-authenticator" mode="split" />
            <div>
              <Reveal><h2 className="mb-4 font-mono text-xs uppercase tracking-[0.2em] text-ink-deep">The result</h2></Reveal>
              <Reveal delay={0.05}><p className="text-lg leading-relaxed text-ink">{cs.outcome}</p></Reveal>
            </div>
            <div>
              <Reveal><h2 className="mb-4 font-mono text-xs uppercase tracking-[0.2em] text-ink-deep">Built on</h2></Reveal>
              <ul className="flex flex-col">
                {cs.highlights.map((h, i) => (
                  <Reveal as="li" key={i} delay={i * 0.04}>
                    <div className="flex gap-3 border-t border-ink/12 py-4">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-ink-deep" aria-hidden />
                      <p className="text-ink">{h}</p>
                    </div>
                  </Reveal>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
      <NextProject next={next} />
    </article>
  );
}

/* ============================ 4 · ADVANCEMASK · magazine / masonry =============== */
function Rag({ project, next }: { project: Project; next: Project }) {
  const cs = project.caseStudy;
  return (
    <article className="pt-[68px]">
      <header className="mx-auto max-w-[1400px] px-6 pt-16 sm:px-10 md:pt-24">
        <Back />
        <div className="mt-10 grid grid-cols-1 gap-10 md:grid-cols-[1.3fr_1fr] md:items-end md:gap-16">
          <Reveal>
            <p className="label mb-4">{project.kind}</p>
            <h1 className="font-display text-[clamp(2.8rem,9vw,7rem)] font-bold leading-[0.9] text-ink-deep">{project.name}</h1>
          </Reveal>
          <Reveal delay={0.1}><ProjectMotif slug="advancemask" className="aspect-[4/3] w-full" /></Reveal>
        </div>
        <Reveal delay={0.15}><p className="t-title mt-10 max-w-3xl font-display font-medium text-ink">{project.blurb}</p></Reveal>
        <Reveal delay={0.2}><div className="mt-10 border-t border-ink/15 pt-6"><MetaGrid project={project} /></div></Reveal>
      </header>

      <section className="mx-auto max-w-[1400px] px-6 py-24 sm:px-10">
        <Reveal><p className="t-title max-w-4xl font-display font-medium leading-[1.15] text-ink-deep">&ldquo;{cs.problem}&rdquo;</p></Reveal>
      </section>

      <section className="mx-auto max-w-[1400px] px-6 pb-24 sm:px-10">
        <Reveal><p className="label mb-8">The build</p></Reveal>
        <div className="columns-1 gap-6 sm:columns-2">
          {cs.process.map((s, i) => (
            <Reveal key={i} className="mb-6 break-inside-avoid" delay={(i % 2) * 0.05}>
              <div className="rounded-[14px] border border-ink/12 bg-paper-soft/40 p-6 transition-[transform,background-color,border-color] duration-300 ease-out hover:-translate-y-1 hover:border-flame/40 hover:bg-paper-soft/70">
                <span className="font-mono text-sm text-flame">{String(i + 1).padStart(2, "0")}</span>
                <p className="mt-3 leading-relaxed text-ink">{s}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <div className="mx-auto max-w-[1400px] px-6 pb-24 sm:px-10"><Shots slug="advancemask" mode="split" /></div>

      <section className="mx-auto max-w-[1400px] px-6 pb-24 sm:px-10">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 md:gap-16">
          <div>
            <Reveal><p className="label mb-4">What it achieved</p></Reveal>
            <Reveal delay={0.05}><p className="text-xl leading-relaxed text-ink">{cs.outcome}</p></Reveal>
          </div>
          <Reveal delay={0.1}>
            <div className="grid grid-cols-1 gap-6">
              {cs.metrics.map((m) => (
                <div key={m.label} className="flex items-baseline gap-5 border-t-2 border-flame pt-4">
                  <p className="font-display text-4xl font-semibold text-ink-deep"><CountUp value={m.value} /></p>
                  <p className="text-sm text-ink-soft">{m.label}</p>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      <section className="mx-auto max-w-[1400px] px-6 pb-28 sm:px-10">
        <Reveal><p className="label mb-6">Recognition</p></Reveal>
        <Chips items={cs.highlights} />
      </section>
      <NextProject next={next} />
    </article>
  );
}

/* ============================ 5 · CAMPUSFIX · horizontal flow (navy) ========= */
function TwentyFourLLM({ project, next }: { project: Project; next: Project }) {
  const cs = project.caseStudy;
  return (
    <article className="pt-[68px]">
      <header className="mx-auto max-w-[1000px] px-6 pt-16 text-center sm:px-10 md:pt-28">
        <Back />
        <Reveal delay={0.05}>
          <p className="mb-5 mt-10 font-mono text-xs uppercase tracking-[0.2em] text-ink-deep">{project.kind}</p>
          <h1 className="mx-auto font-display text-[clamp(3rem,10vw,8rem)] font-bold leading-[0.9] text-ink-deep">{project.name}</h1>
        </Reveal>
        <Reveal delay={0.1}><p className="t-title mx-auto mt-8 max-w-2xl font-display font-medium text-ink">{project.blurb}</p></Reveal>
        {project.site && (
          <Reveal delay={0.12}>
            <a
              href={project.site}
              target="_blank"
              rel="noopener noreferrer"
              className="ink-underline mt-6 inline-block pb-0.5 font-mono text-xs uppercase tracking-[0.18em] text-ink-soft hover:text-flame"
            >
              {project.site.replace(/^https?:\/\//, "")} &rarr;
            </a>
          </Reveal>
        )}
        <Reveal delay={0.15}><div className="mx-auto mt-12 max-w-2xl"><ProjectMotif slug="campusfix" className="aspect-[16/7] w-full" /></div></Reveal>
      </header>

      <section className="mx-auto max-w-2xl px-6 py-20 text-center sm:px-10">
        <Reveal><p className="mb-4 font-mono text-xs uppercase tracking-[0.2em] text-ink-deep">The complaint problem</p></Reveal>
        <Reveal delay={0.05}><p className="text-xl leading-relaxed text-ink">{cs.problem}</p></Reveal>
      </section>

      <section className="mx-auto max-w-[1400px] px-6 pb-24 sm:px-10">
        <Reveal><p className="mb-8 text-center font-mono text-xs uppercase tracking-[0.2em] text-ink-deep">The research process</p></Reveal>
        <div className="flex snap-x gap-4 overflow-x-auto pb-4 md:grid md:grid-cols-5 md:gap-3 md:overflow-visible">
          {cs.process.map((s, i) => (
            <Reveal key={i} className="min-w-[240px] snap-start md:min-w-0" delay={i * 0.05}>
              <div className="relative h-full rounded-[14px] border border-ink/15 bg-paper-soft/50 p-6 transition-[transform,background-color,border-color] duration-300 ease-out hover:-translate-y-1 hover:border-flame/40 hover:bg-paper-soft/80">
                <span className="font-mono text-sm text-ink-deep">{String(i + 1).padStart(2, "0")}</span>
                {i < cs.process.length - 1 && (
                  <span className="absolute -right-3 top-1/2 hidden -translate-y-1/2 text-ink/40 md:block">&rarr;</span>
                )}
                <p className="mt-3 text-sm leading-relaxed text-ink">{s}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <div className="mx-auto max-w-[1200px] px-6 pb-24 sm:px-10"><Shots slug="campusfix" mode="stacked" /></div>

      <section className="mx-auto max-w-2xl px-6 pb-16 text-center sm:px-10">
        <Reveal><p className="mb-4 font-mono text-xs uppercase tracking-[0.2em] text-ink-deep">Where it landed</p></Reveal>
        <Reveal delay={0.05}><p className="text-xl leading-relaxed text-ink">{cs.outcome}</p></Reveal>
        <Reveal delay={0.1}>
          <div className="mt-12 grid grid-cols-3 gap-6">
            {cs.metrics.map((m) => (
              <div key={m.label}>
                <p className="font-display text-4xl font-semibold text-ink-deep md:text-5xl"><CountUp value={m.value} /></p>
                <p className="mt-2 text-xs text-ink-soft">{m.label}</p>
              </div>
            ))}
          </div>
        </Reveal>
      </section>

      <section className="mx-auto max-w-3xl px-6 pb-28 text-center sm:px-10">
        <Reveal><p className="mb-6 font-mono text-xs uppercase tracking-[0.2em] text-ink-deep">Methods</p></Reveal>
        <div className="flex justify-center"><Chips items={cs.highlights} /></div>
      </section>
      <NextProject next={next} />
    </article>
  );
}

/* ============================ 6 · LIBRAIQ · dashboard / bento ======== */
function Health({ project, next }: { project: Project; next: Project }) {
  const cs = project.caseStudy;
  return (
    <article className="pt-[68px]">
      <header className="mx-auto max-w-[1400px] px-6 pt-16 sm:px-10 md:pt-24">
        <Back />
        <Reveal delay={0.05}>
          <p className="label mb-4 mt-10">{project.kind}</p>
          <h1 className="font-display text-[clamp(2.8rem,9vw,7rem)] font-bold leading-[0.9] text-ink-deep">{project.name}</h1>
        </Reveal>
        <Reveal delay={0.1}><p className="t-title mt-8 max-w-3xl font-display font-medium text-ink">{project.blurb}</p></Reveal>
      </header>

      <section className="mx-auto max-w-[1400px] px-6 pt-14 sm:px-10">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {cs.metrics.map((m, i) => (
            <Reveal key={m.label} delay={i * 0.06}>
              <div className="rounded-[16px] border border-ink/12 bg-paper-soft/50 p-7 transition-[transform,background-color,border-color] duration-300 ease-out hover:-translate-y-1 hover:border-flame/40 hover:bg-paper-soft/80">
                <p className="font-display text-5xl font-semibold text-ink-deep md:text-6xl"><CountUp value={m.value} /></p>
                <p className="mt-2 text-sm text-ink-soft">{m.label}</p>
              </div>
            </Reveal>
          ))}
        </div>
        <Reveal delay={0.1}><div className="mt-4"><ProjectMotif slug="libraiq" className="aspect-[16/8] w-full" /></div></Reveal>
      </section>

      <section className="mx-auto max-w-[1400px] px-6 py-24 sm:px-10">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-2 md:gap-16">
          <div>
            <Reveal><p className="label mb-4">The demand problem</p></Reveal>
            <Reveal delay={0.05}><p className="text-lg leading-relaxed text-ink">{cs.problem}</p></Reveal>
          </div>
          <div>
            <Reveal><p className="label mb-4">One dashboard</p></Reveal>
            <Reveal delay={0.05}><p className="text-lg leading-relaxed text-ink">{cs.outcome}</p></Reveal>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1400px] px-6 pb-24 sm:px-10">
        <Reveal><p className="label mb-6">The pipeline</p></Reveal>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {cs.process.map((s, i) => (
            <Reveal key={i} delay={(i % 2) * 0.05}>
              <div className="h-full rounded-[12px] border border-ink/12 bg-paper-soft/40 p-6 transition-[transform,background-color,border-color] duration-300 ease-out hover:-translate-y-1 hover:border-flame/40 hover:bg-paper-soft/70">
                <span className="font-mono text-sm text-flame">{String(i + 1).padStart(2, "0")}</span>
                <p className="mt-3 leading-relaxed text-ink">{s}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <div className="mx-auto max-w-[1400px] px-6 pb-24 sm:px-10"><Shots slug="libraiq" mode="split" /></div>

      <section className="mx-auto max-w-[1400px] px-6 pb-28 sm:px-10">
        <Reveal><p className="label mb-6">On the board</p></Reveal>
        <ul className="grid grid-cols-1 gap-x-12 sm:grid-cols-2">
          {cs.highlights.map((h, i) => (
            <Reveal as="li" key={i} delay={(i % 2) * 0.05}>
              <div className="flex items-center gap-3 border-t border-ink/12 py-4">
                <span className="h-2 w-2 shrink-0 rounded-full bg-flame" aria-hidden />
                <p className="text-ink">{h}</p>
              </div>
            </Reveal>
          ))}
        </ul>
      </section>
      <NextProject next={next} />
    </article>
  );
}

const BODIES: Record<string, (p: { project: Project; next: Project }) => React.JSX.Element> = {
  zyphron: Zyphron,
  "eeg-analysis": Voxora,
  "totp-authenticator": ZtaAi,
  advancemask: Rag,
  campusfix: TwentyFourLLM,
  libraiq: Health,
};

export function CaseStudyBody({ project, next }: { project: Project; next: Project }) {
  const Body = BODIES[project.slug] ?? Zyphron;
  return <Body project={project} next={next} />;
}
