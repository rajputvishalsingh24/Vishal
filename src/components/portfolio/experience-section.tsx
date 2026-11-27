"use client";

import React from "react";
import { Briefcase, MapPin } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { FadeIn, SectionHeader } from "@/components/portfolio/motion-wrapper";
import type { Experience } from "@/types/portfolio";

export function ExperienceSection({
  experiences,
}: {
  experiences: Experience[];
}) {
  if (!experiences || experiences.length === 0) return null;

  return (
    <section
      id="experience"
      className="border-t border-[var(--border)]/70 bg-[var(--surface)]/40 py-20 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="Experience"
          title="Professional Experience"
          subtitle="Hands-on product ownership taking early-stage ideas from problem discovery toward structured prototypes."
        />

        <div className="relative mt-12 space-y-6 before:absolute before:bottom-4 before:left-5 before:top-4 before:hidden before:w-px before:bg-[var(--border)] md:pl-12 md:before:block">
          {experiences.map((exp, idx) => (
            <FadeIn key={exp.id} delay={idx * 0.06} className="relative">
              {/* Timeline marker */}
              <div
                aria-hidden="true"
                className="absolute -left-[3.35rem] top-7 hidden h-3 w-3 rounded-full border-2 border-[var(--accent)] bg-[var(--bg)] md:block"
              />

              <Card className="border-[var(--border)] bg-[var(--surface)] hover:border-[var(--accent)]/35 hover:shadow-md">
                <CardContent className="p-6 sm:p-8">
                  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                    <div className="flex items-start gap-4">
                      {exp.logo_url ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={exp.logo_url}
                          alt={exp.organization}
                          className="h-12 w-12 rounded-xl border border-[var(--border)] object-contain bg-white p-1.5"
                        />
                      ) : (
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent)]">
                          <Briefcase className="h-5 w-5" />
                        </div>
                      )}

                      <div>
                        <h3 className="text-xl font-bold text-[var(--text-primary)]">
                          {exp.role}
                        </h3>
                        <p className="mt-0.5 text-base font-semibold text-[var(--accent)]">
                          {exp.organization}
                        </p>
                        {exp.location && (
                          <p className="mt-1 inline-flex items-center gap-1 text-xs text-[var(--text-muted)]">
                            <MapPin className="h-3.5 w-3.5" />
                            {exp.location}
                          </p>
                        )}
                      </div>
                    </div>

                    <Badge variant="accent" className="self-start">
                      {exp.duration}
                    </Badge>
                  </div>

                  <p className="mt-5 text-base leading-relaxed text-[var(--text-secondary)]">
                    {exp.description}
                  </p>

                  {exp.responsibilities.length > 0 && (
                    <div className="mt-5 border-t border-[var(--border)]/80 pt-5">
                      <p className="font-mono-meta mb-3 text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                        Key Contributions &amp; Initiatives
                      </p>
                      <ul className="grid gap-2.5 sm:grid-cols-2">
                        {exp.responsibilities.map((item, rIdx) => (
                          <li
                            key={rIdx}
                            className="flex items-start gap-2.5 text-sm leading-relaxed text-[var(--text-secondary)]"
                          >
                            <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent)]" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </CardContent>
              </Card>
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  );
}
