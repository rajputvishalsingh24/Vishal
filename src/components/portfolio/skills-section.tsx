"use client";

import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { DynamicIcon } from "@/components/icon-mapper";
import { FadeIn, SectionHeader } from "@/components/portfolio/motion-wrapper";
import type { SkillCategory } from "@/types/portfolio";

export function SkillsSection({ skills }: { skills: SkillCategory[] }) {
  if (!skills || skills.length === 0) return null;

  return (
    <section id="skills" className="py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="Capabilities"
          title="Skills & Toolkit"
          subtitle="Structured across product discovery, analytical foundations, execution, communication and AI-assisted prototyping."
        />

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {skills.map((group, idx) => (
            <FadeIn key={group.id} delay={idx * 0.05}>
              <Card className="flex h-full flex-col border-[var(--border)] bg-[var(--surface)] hover:border-[var(--accent)]/35 hover:shadow-md">
                <CardContent className="flex flex-1 flex-col p-6">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent)]">
                      <DynamicIcon name={group.icon_name} className="h-5 w-5" />
                    </div>
                    <h3 className="text-lg font-bold text-[var(--text-primary)]">
                      {group.category}
                    </h3>
                  </div>

                  <div className="mt-5 flex flex-wrap gap-2">
                    {group.items.map((skill) => (
                      <span
                        key={skill}
                        className="rounded-xl border border-[var(--border)] bg-[var(--surface-muted)]/70 px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--accent)]/40"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>

                  {group.note && (
                    <p className="mt-4 border-t border-[var(--border)]/70 pt-3 text-xs text-[var(--text-muted)]">
                      {group.note}
                    </p>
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
