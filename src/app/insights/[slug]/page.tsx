import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Calendar, Clock } from "lucide-react";
import {
  getPublicArticleBySlug,
  getPublicPortfolioData,
} from "@/lib/portfolio-service";
import { Navbar } from "@/components/portfolio/navbar";
import { Footer } from "@/components/portfolio/contact-section";
import { Badge } from "@/components/ui/badge";
import { RichContentRenderer } from "@/components/portfolio/rich-content-renderer";
import { SharePortfolioButton } from "@/components/portfolio/share-portfolio-modal";
import { AnalyticsTracker } from "@/components/portfolio/analytics-tracker";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = await getPublicArticleBySlug(slug);
  if (!article) {
    return { title: "Article Not Found" };
  }
  return {
    title: article.title,
    description: article.excerpt || article.title,
    openGraph: {
      title: `${article.title} | Vishal Kumar Singh`,
      description: article.excerpt || article.title,
    },
  };
}

export default async function ArticleDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [data, article] = await Promise.all([
    getPublicPortfolioData(),
    getPublicArticleBySlug(slug),
  ]);

  if (!article) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text-primary)]">
      <AnalyticsTracker
        eventType="article_view"
        path={`/insights/${article.slug}`}
        entitySlug={article.slug}
      />

      <Navbar
        monogram={data.profile.monogram}
        brandName={data.profile.full_name}
        settings={data.settings}
        hasPublishedArticles
      />

      <main
        id="main-content"
        className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/insights"
            className="inline-flex items-center gap-2 text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--accent)]"
          >
            <ArrowLeft className="h-4 w-4" />
            All Notes &amp; Insights
          </Link>

          <SharePortfolioButton
            title={`${article.title} — Vishal Kumar Singh`}
            size="sm"
            variant="outline"
            label="Share Article"
          />
        </div>

        <article className="mt-8 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-xs sm:p-10">
          <div className="flex flex-wrap items-center gap-2.5">
            <Badge variant="accent">{article.category}</Badge>
            <span className="inline-flex items-center gap-1 text-xs text-[var(--text-muted)]">
              <Clock className="h-3.5 w-3.5" />
              {article.reading_time_minutes} min read
            </span>
            {article.published_at && (
              <span className="inline-flex items-center gap-1 text-xs text-[var(--text-muted)]">
                <Calendar className="h-3.5 w-3.5" />
                {new Intl.DateTimeFormat("en-IN", {
                  dateStyle: "medium",
                }).format(new Date(article.published_at))}
              </span>
            )}
          </div>

          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-[var(--text-primary)] sm:text-4xl">
            {article.title}
          </h1>

          {article.excerpt && (
            <p className="mt-3 text-base leading-relaxed text-[var(--text-secondary)] sm:text-lg">
              {article.excerpt}
            </p>
          )}

          {article.cover_image_url && (
            <div className="mt-6 overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface-muted)]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={article.cover_image_url}
                alt={article.title}
                className="max-h-96 w-full object-cover"
              />
            </div>
          )}

          <div className="mt-8 border-t border-[var(--border)] pt-6">
            <RichContentRenderer content={article.content} />
          </div>

          {article.tags.length > 0 && (
            <div className="mt-8 flex flex-wrap gap-2 border-t border-[var(--border)] pt-6">
              {article.tags.map((tag) => (
                <Badge key={tag} variant="outline">
                  #{tag}
                </Badge>
              ))}
            </div>
          )}
        </article>
      </main>

      <Footer
        fullName={data.profile.full_name}
        tagline={data.contact.footer_tagline}
      />
    </div>
  );
}
