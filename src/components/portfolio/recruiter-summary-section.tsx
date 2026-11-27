"use client";

import React from "react";
import {
  ArrowRight,
  Briefcase,
  Download,
  FolderKanban,
  GraduationCap,
  Mail,
  Wrench,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FadeIn } from "@/components/portfolio/motion-wrapper";
import type {
  EducationItem,
  Experience,
  Profile,
  Project,
  SkillCategory,
} from "@/types/portfolio";

export function RecruiterSummarySection({
  profile,
  experiences,
  projects,
  skills,
  education,
}: {
  profile: Profile;
  experiences: Experience[];
  projects: Project[];
  skills: SkillCategory[];
  education: EducationItem[];
}) {
  const primaryEdu =
    education.find((e) => e.is_highlighted) ?? education[0] ?? null;
  const primaryExp = experiences[0] ?? null;
  const topSkills = skills.flatMap((s) => s.items).slice(0, 8);
  const cvHref = profile.cv_url || "/api/cv";

  return (
    <section
      id="recruiter-brief"
      aria-label="Recruiter Quick Summary"
      className="py-12 sm:py-16"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <FadeIn>
          <Card className="overflow-hidden border-[var(--border)] bg-[var(--surface)] shadow-sm">
            <CardContent className="p-6 sm:p-8">
              <div className="flex flex-col justify-between gap-4 border-b border-[var(--border)]/80 pb-5 sm:flex-row sm:items-center">
                <div>
                  <p className="font-mono-meta text-xs font-semibold uppercase tracking-[0.14em] text-[var(--accent)]">
                    Recruiter Snapshot
                  </p>
                  <h2 className="mt-1 text-xl font-bold text-[var(--text-primary)] sm:text-2xl">
                    Quick Profile Overview
                  </h2>
                </div>

                <div className="flex flex-wrap gap-2.5">
                  <a
                    href={cvHref}
                    download={
                      profile.cv_filename || "Vishal_Kumar_Singh_CV.pdf"
                    }
                  >
                    <Button size="sm" className="gap-1.5">
                      <Download className="h-3.5 w-3.5" />
                      Download CV
                    </Button>
                  </a>
                  <a href="#contact">
                    <Button size="sm" variant="outline" className="gap-1.5">
                      <Mail className="h-3.5 w-3.5" />
                      Contact
                    </Button>
                  </a>
                </div>
              </div>

              {profile.recruiter_summary && (
                <p className="mt-4 text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
                  {profile.recruiter_summary}
                </p>
              )}

              <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <a
                  href="#education"
                  className="group rounded-2xl border border-[var(--border)] bg-[var(--surface-muted)]/45 p-4 transition-colors hover:border-[var(--accent)]/40"
                >
                  <div className="flex items-center justify-between text-xs font-semibold text-[var(--text-muted)]">
                    <span className="inline-flex items-center gap-1.5">
                      <GraduationCap className="h-3.5 w-3.5 text-[var(--accent)]" />
                      MBA Programme
                    </span>
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                  </div>
                  <p className="mt-2 text-sm font-bold text-[var(--text-primary)]">
                    {primaryEdu ? primaryEdu.degree : "MBA – Product Management"}
                  </p>
                  <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                    {primaryEdu
                      ? `${primaryEdu.institution} (${primaryEdu.duration})`
                      : profile.institution}
                  </p>
                </a>

                <a
                  href="#experience"
                  className="group rounded-2xl border border-[var(--border)] bg-[var(--surface-muted)]/45 p-4 transition-colors hover:border-[var(--accent)]/40"
                >
                  <div className="flex items-center justify-between text-xs font-semibold text-[var(--text-muted)]">
                    <span className="inline-flex items-center gap-1.5">
                      <Briefcase className="h-3.5 w-3.5 text-[var(--accent)]" />
                      Internship Experience
                    </span>
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                  </div>
                  <p className="mt-2 text-sm font-bold text-[var(--text-primary)]">
                    {primaryExp
                      ? primaryExp.role
                      : "Product Owner Intern (Part-time)"}
                  </p>
                  <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                    {primaryExp
                      ? `${primaryExp.organization} · ${primaryExp.duration}`
                      : "Institute of Design, JKLU"}
                  </p>
                </a>

                <a
                  href="#projects"
                  className="group rounded-2xl border border-[var(--border)] bg-[var(--surface-muted)]/45 p-4 transition-colors hover:border-[var(--accent)]/40"
                >
                  <div className="flex items-center justify-between text-xs font-semibold text-[var(--text-muted)]">
                    <span className="inline-flex items-center gap-1.5">
                      <FolderKanban className="h-3.5 w-3.5 text-[var(--accent)]" />
                      Selected Projects
                    </span>
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                  </div>
                  <p className="mt-2 text-sm font-bold text-[var(--text-primary)]">
                    {projects.length} Product Case Studies
                  </p>
                  <p className="mt-0.5 line-clamp-2 text-xs text-[var(--text-secondary)]">
                    {projects
                      .slice(0, 2)
                      .map((p) => p.name)
                      .join(", ")}
                  </p>
                </a>

                <a
                  href="#skills"
                  className="group rounded-2xl border border-[var(--border)] bg-[var(--surface-muted)]/45 p-4 transition-colors hover:border-[var(--accent)]/40"
                >
                  <div className="flex items-center justify-between text-xs font-semibold text-[var(--text-muted)]">
                    <span className="inline-flex items-center gap-1.5">
                      <Wrench className="h-3.5 w-3.5 text-[var(--accent)]" />
                      Core Skills
                    </span>
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                  </div>
                  <p className="mt-2 text-sm font-bold text-[var(--text-primary)]">
                    Product, Analytics &amp; Prototyping
                  </p>
                  <p className="mt-0.5 line-clamp-2 text-xs text-[var(--text-secondary)]">
                    {topSkills.slice(0, 4).join(" · ")}
                  </p>
                </a>
              </div>
            </CardContent>
          </Card>
        </FadeIn>
      </div>
    </section>
  );
}
