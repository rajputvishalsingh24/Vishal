"use client";

import React from "react";
import { CheckCircle2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { FadeIn, SectionHeader } from "@/components/portfolio/motion-wrapper";
import type { About } from "@/types/portfolio";

export function AboutSection({ about }: { about: About }) {
  return (
    <section id="about" className="py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <SectionHeader eyebrow="About" title={about.section_title} />

        <div className="mt-10 grid gap-8 lg:grid-cols-12 lg:gap-12">
          {/* Narrative */}
          <FadeIn className="space-y-4 lg:col-span-7">
            {about.paragraphs.map((paragraph, index) => (
              <p
                key={index}
                className="text-base leading-[1.75] text-[var(--text-secondary)] sm:text-[1.05rem]"
              >
                {paragraph}
              </p>
            ))}
          </FadeIn>

          {/* What Drives My Thinking */}
          <FadeIn delay={0.08} className="lg:col-span-5">
            <Card className="h-full border-[var(--border)] bg-[var(--surface)]">
              <CardContent className="p-6 sm:p-7">
                <p className="font-mono-meta text-xs font-semibold uppercase tracking-[0.14em] text-[var(--accent)]">
                  Core Perspective
                </p>
                <h3 className="mt-2 text-xl font-bold text-[var(--text-primary)]">
                  {about.drives_title}
                </h3>

                <ul className="mt-6 space-y-4">
                  {about.drives_items.map((item, index) => (
                    <li key={index} className="flex items-start gap-3">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent)]" />
                      <span className="text-sm leading-relaxed text-[var(--text-secondary)] sm:text-[0.95rem]">
                        {item}
                      </span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </FadeIn>
        </div>
      </div>
    </section>
  );
}
