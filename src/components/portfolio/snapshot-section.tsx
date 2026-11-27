"use client";

import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { DynamicIcon } from "@/components/icon-mapper";
import { FadeIn } from "@/components/portfolio/motion-wrapper";
import type { SnapshotItem } from "@/types/portfolio";

export function SnapshotSection({ items }: { items: SnapshotItem[] }) {
  if (!items || items.length === 0) return null;

  return (
    <section
      id="snapshot"
      className="border-y border-[var(--border)]/70 bg-[var(--surface)]/55 py-12 sm:py-14"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((item, idx) => (
            <FadeIn key={item.title} delay={idx * 0.05}>
              <Card className="h-full border-[var(--border)] bg-[var(--surface)] hover:-translate-y-0.5 hover:border-[var(--accent)]/35 hover:shadow-md">
                <CardContent className="p-5">
                  <div className="mb-3.5 flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent)]">
                    <DynamicIcon name={item.icon} className="h-5 w-5" />
                  </div>
                  <h3 className="text-base font-semibold text-[var(--text-primary)]">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-secondary)]">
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
