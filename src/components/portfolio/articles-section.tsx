"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, BookOpen, Calendar, Clock } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { FadeIn, SectionHeader } from "@/components/portfolio/motion-wrapper";
import type { Article } from "@/types/portfolio";

export function ArticlesSection({ articles }: { articles: Article[] }) {
  const published = articles.filter((a) => a.status === "published");
  if (published.length === 0) return null;

  return (
    <section
      id="insights"
      className="border-t border-[var(--border)]/70 bg-[var(--surface)]/40 py-20 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <SectionHeader
            eyebrow="Writing"
            title="Notes, Ideas & Insights"
            subtitle="Reflections on product management, business strategy, technology and structured problem-solving."
          />

          <Link
            href="/insights"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--accent)] hover:underline"
          >
            View all articles
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {published.slice(0, 6).map((article, idx) => (
            <FadeIn key={article.id} delay={idx * 0.05}>
              <Link href={`/insights/${article.slug}`} className="group block h-full">
                <Card className="flex h-full flex-col overflow-hidden border-[var(--border)] bg-[var(--surface)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[var(--accent)]/40 hover:shadow-md">
                  {article.cover_image_url && (
                    <div className="h-44 w-full overflow-hidden border-b border-[var(--border)] bg-[var(--surface-muted)]">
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
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge variant="accent">{article.category}</Badge>
                        <span className="inline-flex items-center gap-1 text-xs text-[var(--text-muted)]">
                          <Clock className="h-3 w-3" />
                          {article.reading_time_minutes} min read
                        </span>
                      </div>

                      <h3 className="mt-3 text-lg font-bold text-[var(--text-primary)] transition-colors group-hover:text-[var(--accent)]">
                        {article.title}
                      </h3>

                      {article.excerpt && (
                        <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-[var(--text-secondary)]">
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
                        Read
                      </span>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  );
}
