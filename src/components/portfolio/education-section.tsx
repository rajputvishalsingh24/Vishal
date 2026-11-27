"use client";

import React from "react";
import { GraduationCap } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { FadeIn, SectionHeader } from "@/components/portfolio/motion-wrapper";
import type { EducationItem } from "@/types/portfolio";

export function EducationSection({
  education,
}: {
  education: EducationItem[];
}) {
  if (!education || education.length === 0) return null;

  return (
    <section
      id="education"
      className="border-t border-[var(--border)]/70 bg-[var(--surface)]/40 py-20 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="Academic Foundation"
          title="Education"
          subtitle="Combining Product Management specialisation with an academic foundation in Commerce."
        />

        <div className="relative mt-12 space-y-4 pl-7 before:absolute before:bottom-4 before:left-2.5 before:top-4 before:w-px before:bg-[var(--border)]">
          {education.map((edu, idx) => (
            <FadeIn key={edu.id} delay={idx * 0.05} className="relative">
              <div
                aria-hidden="true"
                className={`absolute -left-[1.45rem] top-6 h-3 w-3 rounded-full border-2 ${
                  edu.is_highlighted
                    ? "border-[var(--accent)] bg-[var(--accent)]"
                    : "border-[var(--border)] bg-[var(--bg)]"
                }`}
              />

              <Card
                className={
                  edu.is_highlighted
                    ? "border-[var(--accent)]/40 bg-[var(--surface)] shadow-md ring-1 ring-[var(--accent)]/15"
                    : "border-[var(--border)] bg-[var(--surface)]"
                }
              >
                <CardContent
                  className={edu.is_highlighted ? "p-6 sm:p-8" : "p-5 sm:p-6"}
                >
                  <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                    <div className="flex items-start gap-3.5">
                      <div
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                          edu.is_highlighted
                            ? "bg-[var(--accent)] text-white"
                            : "bg-[var(--surface-muted)] text-[var(--text-secondary)]"
                        }`}
                      >
                        <GraduationCap className="h-5 w-5" />
                      </div>
                      <div>
                        <h3
                          className={`font-bold text-[var(--text-primary)] ${
                            edu.is_highlighted ? "text-xl sm:text-2xl" : "text-lg"
                          }`}
                        >
                          {edu.degree}
                        </h3>
                        <p className="mt-0.5 text-sm font-semibold text-[var(--text-secondary)] sm:text-base">
                          {edu.institution}
                        </p>
                        {edu.university && (
                          <p className="text-sm text-[var(--text-muted)]">
                            {edu.university}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                      <span className="font-mono-meta text-xs font-medium text-[var(--text-muted)]">
                        {edu.duration}
                      </span>
                      {edu.status_badge && (
                        <Badge
                          variant={edu.is_highlighted ? "accent" : "default"}
                        >
                          {edu.status_badge}
                        </Badge>
                      )}
                      {edu.score && <Badge variant="outline">{edu.score}</Badge>}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  );
}
