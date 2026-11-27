"use client";

import React from "react";
import { Award, ExternalLink } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { OPTIONAL_MODULE_LABELS } from "@/lib/seed-data";
import { FadeIn, SectionHeader } from "@/components/portfolio/motion-wrapper";
import type { OptionalHighlight } from "@/types/portfolio";

export function OptionalHighlightsSection({
  highlights,
}: {
  highlights: OptionalHighlight[];
}) {
  const visible = highlights.filter((h) => h.is_visible);
  if (visible.length === 0) return null;

  // Group by module_type preserving display order
  const groups = new Map<string, OptionalHighlight[]>();
  for (const item of visible) {
    const existing = groups.get(item.module_type) ?? [];
    existing.push(item);
    groups.set(item.module_type, existing);
  }

  return (
    <section
      id="credentials"
      className="border-t border-[var(--border)]/70 py-20 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="Additional Highlights"
          title="Credentials & Activities"
          subtitle="Verified certifications, workshops, case competitions and professional engagements."
        />

        <div className="mt-12 space-y-10">
          {[...groups.entries()].map(([moduleType, items]) => (
            <div key={moduleType} className="space-y-4">
              <h3 className="font-mono-meta text-xs font-semibold uppercase tracking-[0.14em] text-[var(--accent)]">
                {OPTIONAL_MODULE_LABELS[moduleType] || moduleType}
              </h3>

              <div className="grid gap-4 md:grid-cols-2">
                {items.map((item, idx) => (
                  <FadeIn key={item.id} delay={idx * 0.04}>
                    <Card className="h-full border-[var(--border)] bg-[var(--surface)] hover:border-[var(--accent)]/35">
                      <CardContent className="flex h-full flex-col justify-between p-5 sm:p-6">
                        <div>
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex items-start gap-3">
                              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent)]">
                                <Award className="h-5 w-5" />
                              </div>
                              <div>
                                <h4 className="text-base font-bold text-[var(--text-primary)]">
                                  {item.title}
                                </h4>
                                {item.issuer_or_org && (
                                  <p className="text-xs font-medium text-[var(--text-secondary)]">
                                    {item.issuer_or_org}
                                  </p>
                                )}
                              </div>
                            </div>
                            {item.date_label && (
                              <Badge variant="outline">{item.date_label}</Badge>
                            )}
                          </div>

                          {item.description && (
                            <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
                              {item.description}
                            </p>
                          )}
                        </div>

                        {item.credential_url && (
                          <div className="mt-4 pt-3 border-t border-[var(--border)]/70">
                            <a
                              href={item.credential_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent)] hover:underline"
                            >
                              View Reference
                              <ExternalLink className="h-3.5 w-3.5" />
                            </a>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  </FadeIn>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
