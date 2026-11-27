"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Images, Layers } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { FadeIn, SectionHeader } from "@/components/portfolio/motion-wrapper";
import type { Project } from "@/types/portfolio";

export function ProjectsSection({ projects }: { projects: Project[] }) {
  if (!projects || projects.length === 0) return null;

  return (
    <section id="projects" className="py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="Portfolio Case Studies"
          title="Selected Projects"
          subtitle="Exploring problems, defining solutions and building product experiences. Select any project to read the full structured case study."
        />

        <div className="mt-12 grid gap-6 md:grid-cols-2">
          {projects.map((project, idx) => {
            const highlightItems =
              project.mvp_features.length > 0
                ? project.mvp_features
                : project.key_outputs.length > 0
                  ? project.key_outputs
                  : project.my_contribution;

            const galleryCount =
              (project.image_url ? 1 : 0) +
              (project.gallery_images?.length ?? 0);

            return (
              <FadeIn key={project.id} delay={idx * 0.05}>
                <Card className="group flex h-full flex-col overflow-hidden border-[var(--border)] bg-[var(--surface)] hover:-translate-y-0.5 hover:border-[var(--accent)]/40 hover:shadow-lg">
                  <Link
                    href={`/projects/${project.slug}`}
                    className="relative block h-48 w-full overflow-hidden border-b border-[var(--border)] bg-[var(--surface-muted)]"
                  >
                    {project.image_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={project.image_url}
                        alt={project.name}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                      />
                    ) : (
                      <div className="bg-subtle-grid flex h-full w-full flex-col justify-between p-5">
                        <div className="flex items-center justify-between">
                          <span className="font-mono-meta rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 text-[11px] font-semibold text-[var(--text-muted)]">
                            0{idx + 1} / CASE STUDY
                          </span>
                          <Badge variant="accent">{project.status}</Badge>
                        </div>

                        <div className="space-y-1.5 rounded-xl border border-[var(--border)]/80 bg-[var(--surface)]/90 p-3.5 backdrop-blur-xs">
                          <div className="flex items-center gap-2 text-xs font-semibold text-[var(--text-primary)]">
                            <Layers className="h-3.5 w-3.5 text-[var(--accent)]" />
                            <span>Problem Scope</span>
                          </div>
                          <p className="line-clamp-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                            {project.problem_statement || project.overview}
                          </p>
                        </div>
                      </div>
                    )}

                    {project.image_url && (
                      <div className="absolute right-3 top-3">
                        <Badge
                          variant="accent"
                          className="bg-[var(--surface)]/95 backdrop-blur-xs"
                        >
                          {project.status}
                        </Badge>
                      </div>
                    )}
                  </Link>

                  <CardContent className="flex flex-1 flex-col justify-between p-5 sm:p-6">
                    <div>
                      <p className="font-mono-meta text-[11px] font-medium uppercase tracking-wider text-[var(--text-muted)]">
                        {project.category}
                      </p>

                      <Link href={`/projects/${project.slug}`}>
                        <h3 className="mt-2 text-xl font-bold text-[var(--text-primary)] transition-colors group-hover:text-[var(--accent)]">
                          {project.name}
                        </h3>
                      </Link>

                      <p className="mt-2.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                        {project.short_description}
                      </p>

                      {project.proposed_solution && (
                        <div className="mt-4 rounded-xl border border-[var(--border)]/80 bg-[var(--surface-muted)]/50 p-3">
                          <p className="text-xs font-semibold text-[var(--text-primary)]">
                            Proposed Solution
                          </p>
                          <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                            {project.proposed_solution}
                          </p>
                        </div>
                      )}

                      {highlightItems.length > 0 && (
                        <div className="mt-4 flex flex-wrap gap-1.5">
                          {highlightItems.slice(0, 4).map((item, i) => (
                            <span
                              key={i}
                              className="rounded-lg border border-[var(--border)] bg-[var(--surface-muted)]/70 px-2.5 py-1 text-[11px] font-medium text-[var(--text-secondary)]"
                            >
                              {item.replace(/\.$/, "")}
                            </span>
                          ))}
                          {highlightItems.length > 4 && (
                            <span className="rounded-lg px-2 py-1 text-[11px] font-medium text-[var(--text-muted)]">
                              +{highlightItems.length - 4} more
                            </span>
                          )}
                        </div>
                      )}
                    </div>

                    <div className="mt-6 flex items-center justify-between gap-3 border-t border-[var(--border)]/80 pt-4">
                      <Link href={`/projects/${project.slug}`}>
                        <Button size="sm" className="gap-1.5">
                          Read Case Study
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Button>
                      </Link>

                      {galleryCount > 0 && (
                        <span className="inline-flex items-center gap-1 text-xs text-[var(--text-muted)]">
                          <Images className="h-3.5 w-3.5" />
                          {galleryCount} visual{galleryCount === 1 ? "" : "s"}
                        </span>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </FadeIn>
            );
          })}
        </div>
      </div>
    </section>
  );
}
