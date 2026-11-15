import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { projects } from "@/lib/content";
import { CaseStudyBody } from "@/components/case/layouts";

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = projects.find((p) => p.slug === slug);
  if (!project) return {};
  const path = `/work/${project.slug}`;
  const title = `${project.name} · ${project.kind}`;
  return {
    title,
    description: project.blurb,
    alternates: { canonical: path },
    openGraph: {
      type: "article",
      url: path,
      title: `${project.name} — Parth Pawar`,
      description: project.blurb,
    },
    twitter: {
      card: "summary_large_image",
      title: `${project.name} — Parth Pawar`,
      description: project.blurb,
    },
  };
}

export default async function CaseStudy({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = projects.find((p) => p.slug === slug);
  if (!project) notFound();

  const idx = projects.findIndex((p) => p.slug === slug);
  const next = projects[(idx + 1) % projects.length];

  return <CaseStudyBody project={project} next={next} />;
}
