import Link from "next/link";
import type { Project } from "@/lib/content";
import { ProjectMotif } from "./ProjectMotif";

/* Featured-project card: its topic motif sits in a paper window, the rest of
   the card floods color on hover (alternating flame / navy). */
export function ProjectCard({ project, index }: { project: Project; index: number }) {
  const fill = index % 2 === 0 ? "bg-flame" : "bg-ink-deep";
  return (
    <Link
      href={`/work/${project.slug}`}
      className="group relative block overflow-hidden rounded-[20px] border border-ink/12 bg-paper-soft/50 p-5 transition-[transform,box-shadow] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-2 hover:shadow-[0.6rem_0.8rem_0_rgba(22,48,94,0.14)] md:p-6"
    >
      <span
        aria-hidden
        className={`absolute inset-0 origin-bottom scale-y-0 ${fill} transition-transform duration-[600ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-y-100`}
      />
      <div className="relative">
        <div className="overflow-hidden rounded-[16px]">
          <ProjectMotif
            slug={project.slug}
            className="aspect-[16/9] w-full transition-transform duration-[700ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
          />
        </div>

        <div className="mt-6 flex items-baseline justify-between gap-4">
          <h3 className="font-display text-3xl font-semibold text-ink-deep transition-colors duration-300 group-hover:text-paper-soft md:text-4xl">
            {project.name}
          </h3>
          <span className="font-mono text-xs text-ink-faint transition-colors duration-300 group-hover:text-paper-soft/70">
            {project.year}
          </span>
        </div>
        <p className="mt-1 font-mono text-xs uppercase tracking-[0.16em] text-flame transition-colors duration-300 group-hover:text-paper-soft/80">
          {project.kind}
        </p>
        <p className="mt-4 max-w-md leading-relaxed text-ink-soft transition-colors duration-300 group-hover:text-paper-soft/90">
          {project.blurb}
        </p>
        <span className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-ink transition-colors duration-300 group-hover:text-paper-soft">
          Open case study
          <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden
            className="transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-1">
            <path d="M3 8h9M8 4l4 4-4 4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
      </div>
    </Link>
  );
}
