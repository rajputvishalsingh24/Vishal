import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, BookOpen, Calendar, Clock } from "lucide-react";
import { getPublicPortfolioData } from "@/lib/portfolio-service";
import { Navbar } from "@/components/portfolio/navbar";
import { Footer } from "@/components/portfolio/contact-section";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AnalyticsTracker } from "@/components/portfolio/analytics-tracker";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Notes, Ideas & Insights",
  description:
    "Articles and reflections by Vishal Kumar Singh on product management, strategy, AI and problem-solving.",
};

export default async function InsightsPage() {
  const data = await getPublicPortfolioData();
  const published = data.articles.filter((a) => a.status === "published");

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text-primary)]">
      <AnalyticsTracker eventType="page_view" path="/insights" />

      <Navbar
        monogram={data.profile.monogram}
        brandName={data.profile.full_name}
        settings={data.settings}
        hasPublishedArticles={published.length > 0}
      />

      <main
        id="main-content"
        className="mx-auto max-w-5xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8"
      >
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--accent)]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Portfolio
        </Link>

        <div className="mt-6">
          <p className="font-mono-meta text-xs font-semibold uppercase tracking-[0.14em] text-[var(--accent)]">
            Writing
          </p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-[var(--text-primary)] sm:text-4xl">
            Notes, Ideas &amp; Insights
          </h1>
          <p className="mt-3 max-w-2xl text-base text-[var(--text-secondary)]">
            Learnings across product management, business strategy, case
            competitions, AI and practical problem-solving.
          </p>
        </div>

        {published.length === 0 ? (
          <Card className="mt-10 border-[var(--border)] bg-[var(--surface)]">
            <CardContent className="p-10 text-center text-sm text-[var(--text-muted)]">
              No published articles yet. Check back soon.
            </CardContent>
          </Card>
        ) : (
          <div className="mt-10 grid gap-6 md:grid-cols-2">
            {published.map((article) => (
              <Link
                key={article.id}
                href={`/insights/${article.slug}`}
                className="group block"
              >
                <Card className="flex h-full flex-col overflow-hidden border-[var(--border)] bg-[var(--surface)] transition-all hover:-translate-y-0.5 hover:border-[var(--accent)]/40 hover:shadow-md">
                  {article.cover_image_url && (
                    <div className="h-48 w-full overflow-hidden border-b border-[var(--border)] bg-[var(--surface-muted)]">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={article.cover_image_url}
                        alt={article.title}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                      />
                    </div>
                  )}
                  <CardContent className="flex flex-1 flex-col justify-between p-6">
                    <div>
                      <div className="flex items-center gap-2">
                        <Badge variant="accent">{article.category}</Badge>
                        <span className="inline-flex items-center gap-1 text-xs text-[var(--text-muted)]">
                          <Clock className="h-3 w-3" />
                          {article.reading_time_minutes} min read
                        </span>
                      </div>
                      <h2 className="mt-3 text-xl font-bold text-[var(--text-primary)] group-hover:text-[var(--accent)]">
                        {article.title}
                      </h2>
                      {article.excerpt && (
                        <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                          {article.excerpt}
                        </p>
                      )}
                    </div>
                    <div className="mt-5 flex items-center justify-between border-t border-[var(--border)]/80 pt-3.5 text-xs text-[var(--text-muted)]">
                      <span className="inline-flex items-center gap-1.5">
                        <Calendar className="h-3.5 w-3.5" />
                        {article.published_at
                          ? new Intl.DateTimeFormat("en-IN", {
                              dateStyle: "medium",
                            }).format(new Date(article.published_at))
                          : "Published"}
                      </span>
                      <span className="inline-flex items-center gap-1 font-semibold text-[var(--accent)]">
                        <BookOpen className="h-3.5 w-3.5" />
                        Read Article
                      </span>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </main>

      <Footer
        fullName={data.profile.full_name}
        tagline={data.contact.footer_tagline}
      />
    </div>
  );
}
