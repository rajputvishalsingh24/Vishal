"use client";

import React, { useState } from "react";
import {
  AlertCircle,
  Check,
  Compass,
  ExternalLink,
  GitBranch,
  Images,
  Layers,
  Lightbulb,
  ListChecks,
  Search,
  Sparkles,
  Target,
  Users,
  X,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { Project, ProjectGalleryImage } from "@/types/portfolio";

function CaseStudySection({
  number,
  title,
  icon,
  children,
}: {
  number: string;
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-7">
      <div className="flex items-center gap-2.5">
        <span className="font-mono-meta inline-flex h-7 w-7 items-center justify-center rounded-lg bg-[var(--accent-soft)] text-xs font-bold text-[var(--accent)]">
          {number}
        </span>
        <span className="text-[var(--accent)]">{icon}</span>
        <h2 className="text-lg font-bold text-[var(--text-primary)] sm:text-xl">
          {title}
        </h2>
      </div>
      <div className="mt-4">{children}</div>
    </section>
  );
}

export function ProjectDetailView({ project }: { project: Project }) {
  const [lightboxImage, setLightboxImage] =
    useState<ProjectGalleryImage | null>(null);

  const gallery: ProjectGalleryImage[] = [
    ...(project.image_url
      ? [
          {
            url: project.image_url,
            caption: `${project.name} — Primary Preview`,
            category: "Cover",
          },
        ]
      : []),
    ...(project.gallery_images ?? []),
  ];

  return (
    <div className="space-y-6">
      {/* Header Badges & Category */}
      <div className="flex flex-wrap items-center gap-2">
        <Badge variant="accent">{project.status}</Badge>
        {project.is_featured && <Badge variant="success">Featured</Badge>}
      </div>
      <p className="font-mono-meta text-xs font-medium uppercase tracking-wider text-[var(--text-muted)]">
        {project.category}
      </p>

      {/* 01. Project Introduction */}
      <CaseStudySection
        number="01"
        title="Project Introduction"
        icon={<Sparkles className="h-4 w-4" />}
      >
        <p className="text-base leading-relaxed text-[var(--text-secondary)]">
          {project.overview}
        </p>
      </CaseStudySection>

      {/* 02 & 03: Problem Statement & Target Users */}
      <div className="grid gap-5 md:grid-cols-2">
        {project.problem_statement && (
          <CaseStudySection
            number="02"
            title="Problem Statement"
            icon={<Target className="h-4 w-4" />}
          >
            <p className="text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
              {project.problem_statement}
            </p>
          </CaseStudySection>
        )}

        {project.target_users && (
          <CaseStudySection
            number="03"
            title="Target Users"
            icon={<Users className="h-4 w-4" />}
          >
            <p className="text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
              {project.target_users}
            </p>
          </CaseStudySection>
        )}
      </div>

      {/* 04. Problem Research and Understanding */}
      {project.problem_research && (
        <CaseStudySection
          number="04"
          title="Problem Research and Understanding"
          icon={<Search className="h-4 w-4" />}
        >
          <p className="text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
            {project.problem_research}
          </p>
        </CaseStudySection>
      )}

      {/* 05. Proposed Solution */}
      {project.proposed_solution && (
        <CaseStudySection
          number="05"
          title="Proposed Solution"
          icon={<Lightbulb className="h-4 w-4" />}
        >
          <p className="text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
            {project.proposed_solution}
          </p>
        </CaseStudySection>
      )}

      {/* 06. My Role and Contribution */}
      {project.my_contribution.length > 0 && (
        <CaseStudySection
          number="06"
          title="My Role and Contribution"
          icon={<Layers className="h-4 w-4" />}
        >
          <ul className="grid gap-2.5 sm:grid-cols-2">
            {project.my_contribution.map((item, idx) => (
              <li
                key={idx}
                className="flex items-start gap-2.5 rounded-xl border border-[var(--border)] bg-[var(--surface-muted)]/45 px-3.5 py-2.5 text-sm text-[var(--text-secondary)]"
              >
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent)]" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </CaseStudySection>
      )}

      {/* 07. Product Strategy */}
      {project.product_strategy && (
        <CaseStudySection
          number="07"
          title="Product Strategy"
          icon={<Compass className="h-4 w-4" />}
        >
          <p className="text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
            {project.product_strategy}
          </p>
        </CaseStudySection>
      )}

      {/* 08. User Journey */}
      {project.user_journey && project.user_journey.length > 0 && (
        <CaseStudySection
          number="08"
          title="User Journey"
          icon={<Compass className="h-4 w-4" />}
        >
          <div className="grid gap-3 md:grid-cols-3">
            {project.user_journey.map((step, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-[var(--border)] bg-[var(--surface-muted)]/45 p-4"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono-meta text-xs font-bold text-[var(--accent)]">
                    STEP {step.step}
                  </span>
                  <span className="rounded-md bg-[var(--surface)] px-2 py-0.5 text-[11px] font-semibold text-[var(--text-primary)]">
                    {step.actor}
                  </span>
                </div>
                <p className="mt-2.5 text-sm font-medium text-[var(--text-primary)]">
                  {step.action}
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                  <span className="font-semibold">Outcome: </span>
                  {step.outcome}
                </p>
              </div>
            ))}
          </div>
        </CaseStudySection>
      )}

      {/* 09. MVP Scope */}
      {project.mvp_scope && (
        <CaseStudySection
          number="09"
          title="MVP Scope"
          icon={<Target className="h-4 w-4" />}
        >
          <p className="text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
            {project.mvp_scope}
          </p>
        </CaseStudySection>
      )}

      {/* 10. Features and Prioritisation */}
      {(project.mvp_features.length > 0 ||
        project.key_outputs.length > 0 ||
        project.prioritisation_notes) && (
        <CaseStudySection
          number="10"
          title="Features and Prioritisation"
          icon={<ListChecks className="h-4 w-4" />}
        >
          <div className="space-y-4">
            {project.mvp_features.length > 0 && (
              <div>
                <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  MVP Features
                </p>
                <div className="flex flex-wrap gap-2">
                  {project.mvp_features.map((feat, idx) => (
                    <span
                      key={idx}
                      className="rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)]"
                    >
                      {feat}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {project.key_outputs.length > 0 && (
              <div>
                <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  Key Product Outputs
                </p>
                <ul className="space-y-1.5">
                  {project.key_outputs.map((output, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2 text-sm text-[var(--text-secondary)]"
                    >
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent)]" />
                      <span>{output}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {project.prioritisation_notes && (
              <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-muted)]/50 p-3.5 text-xs leading-relaxed text-[var(--text-secondary)] sm:text-sm">
                <span className="font-semibold text-[var(--text-primary)]">
                  Prioritisation Rationale:{" "}
                </span>
                {project.prioritisation_notes}
              </div>
            )}
          </div>
        </CaseStudySection>
      )}

      {/* 11. Prototype Screenshots & Gallery */}
      <CaseStudySection
        number="11"
        title="Prototype Screenshots"
        icon={<Images className="h-4 w-4" />}
      >
        {gallery.length > 0 ? (
          <div className="grid gap-4 sm:grid-cols-2">
            {gallery.map((img, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setLightboxImage(img)}
                className="group cursor-pointer overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] text-left transition-all hover:border-[var(--accent)]/50"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={img.url}
                  alt={img.caption || `${project.name} screenshot ${idx + 1}`}
                  loading="lazy"
                  className="h-52 w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                />
                <div className="flex items-center justify-between gap-2 border-t border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5">
                  <span className="truncate text-xs font-medium text-[var(--text-primary)]">
                    {img.caption || "Prototype view"}
                  </span>
                  <Badge variant="outline" className="text-[10px]">
                    {img.category}
                  </Badge>
                </div>
              </button>
            ))}
          </div>
        ) : (
          <p className="text-sm text-[var(--text-muted)]">
            No screenshots uploaded for this case study yet. Screenshots,
            wireframes and workflow diagrams can be added anytime via the Admin
            Dashboard.
          </p>
        )}
      </CaseStudySection>

      {/* 12. Challenges and Learnings */}
      {project.challenges_learnings &&
        project.challenges_learnings.length > 0 && (
          <CaseStudySection
            number="12"
            title="Challenges and Learnings"
            icon={<Lightbulb className="h-4 w-4" />}
          >
            <ul className="space-y-2.5">
              {project.challenges_learnings.map((item, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2.5 text-sm leading-relaxed text-[var(--text-secondary)]"
                >
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent)]" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </CaseStudySection>
        )}

      {/* 13. Current Project Status */}
      <CaseStudySection
        number="13"
        title="Current Project Status"
        icon={<AlertCircle className="h-4 w-4" />}
      >
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <Badge variant="accent" className="px-3.5 py-1">
              Status: {project.status}
            </Badge>
            {project.live_url && (
              <a
                href={project.live_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[var(--accent-hover)]"
              >
                Open Prototype
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
            {project.repo_url && (
              <a
                href={project.repo_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:bg-[var(--surface-muted)]"
              >
                View Repository
                <GitBranch className="h-3.5 w-3.5" />
              </a>
            )}
          </div>

          {project.disclaimer && (
            <p className="rounded-xl border border-[var(--border)] bg-[var(--surface-muted)]/60 p-3.5 text-xs leading-relaxed text-[var(--text-muted)]">
              {project.disclaimer}
            </p>
          )}
        </div>
      </CaseStudySection>

      {/* Lightbox Modal for Gallery */}
      {lightboxImage && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-xs"
          onClick={() => setLightboxImage(null)}
        >
          <div
            className="relative max-h-[90vh] max-w-4xl overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLightboxImage(null)}
              aria-label="Close image preview"
              className="absolute right-3 top-3 z-10 rounded-xl bg-slate-950/70 p-2 text-white hover:bg-slate-950"
            >
              <X className="h-4 w-4" />
            </button>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={lightboxImage.url}
              alt={lightboxImage.caption || project.name}
              className="max-h-[78vh] w-full object-contain bg-black/90"
            />
            <div className="flex items-center justify-between px-4 py-3 text-xs text-[var(--text-secondary)]">
              <span>{lightboxImage.caption}</span>
              <Badge variant="outline">{lightboxImage.category}</Badge>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
