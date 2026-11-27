import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import {
  getPublicPortfolioData,
  getPublicProjectBySlug,
} from "@/lib/portfolio-service";
import { Navbar } from "@/components/portfolio/navbar";
import { Footer } from "@/components/portfolio/contact-section";
import { ProjectDetailView } from "@/components/portfolio/project-detail-view";
import { SharePortfolioButton } from "@/components/portfolio/share-portfolio-modal";
import { AnalyticsTracker } from "@/components/portfolio/analytics-tracker";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = await getPublicProjectBySlug(slug);
  if (!project) {
    return { title: "Project Not Found" };
  }
  return {
    title: `${project.name} — Product Case Study`,
    description: project.short_description,
    openGraph: {
      title: `${project.name} | Vishal Kumar Singh`,
      description: project.short_description,
    },
  };
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [data, project] = await Promise.all([
    getPublicPortfolioData(),
    getPublicProjectBySlug(slug),
  ]);

  if (!project) {
    notFound();
  }

  const publishedArticles = data.articles.filter(
    (a) => a.status === "published"
  );

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text-primary)]">
      <AnalyticsTracker
        eventType="project_view"
        path={`/projects/${project.slug}`}
        entitySlug={project.slug}
      />

      <Navbar
        monogram={data.profile.monogram}
        brandName={data.profile.full_name}
        settings={data.settings}
        hasPublishedArticles={publishedArticles.length > 0}
      />

      <main
        id="main-content"
        className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-16 lg:px-8"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/#projects"
            className="inline-flex min-h-10 items-center gap-2 text-sm font-medium text-[var(--text-secondary)] transition-colors hover:text-[var(--accent)]"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Selected Projects
          </Link>

          <SharePortfolioButton
            title={`${project.name} — Product Case Study by Vishal Kumar Singh`}
            size="sm"
            variant="outline"
            label="Share Case Study"
          />
        </div>

        <header className="mt-6 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-xs sm:p-10">
          <p className="font-mono-meta text-xs font-semibold uppercase tracking-[0.14em] text-[var(--accent)]">
            Product Case Study
          </p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-[var(--text-primary)] sm:text-4xl">
            {project.name}
          </h1>
          <p className="mt-3 text-base leading-relaxed text-[var(--text-secondary)] sm:text-lg">
            {project.short_description}
          </p>
        </header>

        <div className="mt-8">
          <ProjectDetailView project={project} />
        </div>
      </main>

      <Footer
        fullName={data.profile.full_name}
        tagline={data.contact.footer_tagline}
      />
    </div>
  );
}
