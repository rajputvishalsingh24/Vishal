"use client";

import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { InterestVisual } from "@/components/icon-mapper";
import { FadeIn, SectionHeader } from "@/components/portfolio/motion-wrapper";
import type { InterestItem } from "@/types/portfolio";

export function InterestsSection({
  interests,
}: {
  interests: InterestItem[];
}) {
  if (!interests || interests.length === 0) return null;

  return (
    <section id="interests" className="py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="Perspective"
          title="Beyond Product Management"
          subtitle="Interests outside academics and product work that shape how I think about teamwork, strategy and communication."
        />

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {interests.map((item, idx) => (
            <FadeIn key={item.id} delay={idx * 0.06}>
              <Card className="h-full border-[var(--border)] bg-[var(--surface)] hover:-translate-y-0.5 hover:border-[var(--accent)]/35 hover:shadow-md">
                <CardContent className="p-6">
                  <InterestVisual iconKey={item.icon_key} />
                  <h3 className="mt-5 font-mono-meta text-sm font-bold uppercase tracking-[0.12em] text-[var(--text-primary)]">
                    {item.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                    {item.description}
                  </p>
                </CardContent>
              </Card>
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  );
}
