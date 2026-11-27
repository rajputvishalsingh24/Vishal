"use client";

import React from "react";
import { PRODUCT_THINKING_STEPS } from "@/lib/seed-data";
import { FadeIn, SectionHeader } from "@/components/portfolio/motion-wrapper";

export function ProductThinkingSection() {
  return (
    <section
      id="approach"
      className="border-y border-[var(--border)]/70 bg-[var(--surface)]/45 py-20 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="Product Mindset"
          title="How I Approach Product Problems"
          subtitle="A structured, iterative path from ambiguous user pain points to practical product experiences."
        />

        {/* Horizontal 5-step process on desktop, vertical timeline on mobile */}
        <div className="relative mt-12">
          {/* Desktop horizontal connector */}
          <div
            aria-hidden="true"
            className="absolute left-8 right-8 top-6 hidden h-px bg-[var(--border)] lg:block"
          />

          <div className="relative space-y-5 pl-8 before:absolute before:bottom-3 before:left-3 before:top-3 before:w-px before:bg-[var(--border)] lg:grid lg:grid-cols-5 lg:gap-4 lg:space-y-0 lg:pl-0 lg:before:hidden">
            {PRODUCT_THINKING_STEPS.map((item, idx) => (
              <FadeIn key={item.step} delay={idx * 0.06} className="relative">
                {/* Mobile timeline node */}
                <div
                  aria-hidden="true"
                  className="absolute -left-[1.68rem] top-5 h-3 w-3 rounded-full border-2 border-[var(--accent)] bg-[var(--bg)] lg:hidden"
                />

                <div className="flex h-full flex-col rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-[var(--accent)]/40 hover:shadow-md">
                  <div className="flex items-center justify-between">
                    <span className="font-mono-meta relative z-10 inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--accent)]/25 bg-[var(--accent-soft)] text-xs font-bold text-[var(--accent)]">
                      {item.step}
                    </span>
                    <span className="font-mono-meta text-[11px] text-[var(--text-muted)]">
                      STEP {idx + 1}
                    </span>
                  </div>

                  <h3 className="mt-4 text-base font-bold text-[var(--text-primary)]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                    {item.description}
                  </p>
                </div>
              </FadeIn>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
