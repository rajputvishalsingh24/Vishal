"use client";

import React from "react";
import { Compass } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { FadeIn, SectionHeader } from "@/components/portfolio/motion-wrapper";
import type { CurrentFocus } from "@/types/portfolio";

export function FocusSection({ focus }: { focus: CurrentFocus }) {
  if (!focus.is_visible || !focus.items || focus.items.length === 0) {
    return null;
  }

  return (
    <section
      id="focus"
      aria-labelledby="focus-heading"
      className="border-b border-[var(--border)]/70 bg-[var(--surface)]/45 py-16 sm:py-20"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="Current Direction"
          title={focus.section_title}
          subtitle={focus.subtitle}
        />

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {focus.items.map((item, idx) => (
            <FadeIn key={idx} delay={idx * 0.04}>
              <Card className="h-full border-[var(--border)] bg-[var(--surface)] hover:border-[var(--accent)]/35 hover:shadow-sm">
                <CardContent className="flex items-start gap-3.5 p-5">
                  <span className="font-mono-meta flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[var(--accent-soft)] text-xs font-bold text-[var(--accent)]">
                    0{idx + 1}
                  </span>
                  <p className="text-sm font-medium leading-relaxed text-[var(--text-primary)] sm:text-[0.95rem]">
                    {item}
                  </p>
                </CardContent>
              </Card>
            </FadeIn>
          ))}

          <FadeIn delay={focus.items.length * 0.04}>
            <div className="flex h-full items-center gap-3 rounded-2xl border border-dashed border-[var(--border)] bg-[var(--surface-muted)]/40 p-5">
              <Compass className="h-5 w-5 shrink-0 text-[var(--accent)]" />
              <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                Focused on turning real-world ambiguity into structured user
                journeys, MVPs and testable prototypes.
              </p>
            </div>
          </FadeIn>
        </div>
      </div>
    </section>
  );
}
