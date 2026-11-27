"use client";

import React from "react";
import {
  BarChart3,
  BookOpen,
  Briefcase,
  CheckCircle2,
  Clock,
  FileText,
  FolderKanban,
  Globe,
  Inbox,
  Settings,
  Sparkles,
  Target,
  User,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatDateTime } from "@/lib/utils";
import type { AdminDashboardExtras } from "@/lib/portfolio-service";
import type { PortfolioData } from "@/types/portfolio";

export type AdminTabKey =
  | "overview"
  | "profile"
  | "focus"
  | "opportunity"
  | "about"
  | "experience"
  | "projects"
  | "articles"
  | "skills"
  | "education"
  | "highlights"
  | "interests"
  | "contact"
  | "inbox"
  | "media"
  | "resume"
  | "analytics"
  | "history"
  | "settings";

export function OverviewPanel({
  data,
  extras,
  onNavigate,
}: {
  data: PortfolioData;
  extras: AdminDashboardExtras;
  onNavigate: (tab: AdminTabKey) => void;
}) {
  const { profile, experiences, projects, articles, skills, education, settings } =
    data;

  const completenessChecks = [
    {
      label: "Profile name & headline",
      done: Boolean(profile.full_name && profile.hero_headline),
    },
    { label: "Profile photograph", done: Boolean(profile.profile_image_url) },
    { label: "CV / Resume PDF linked", done: Boolean(profile.cv_url) },
    { label: "Professional experience added", done: experiences.length > 0 },
    { label: "Project case studies added", done: projects.length > 0 },
    { label: "Skills & toolkit configured", done: skills.length > 0 },
    { label: "Education timeline populated", done: education.length > 0 },
    {
      label: "Social links (LinkedIn & GitHub)",
      done: Boolean(profile.linkedin_url && profile.github_url),
    },
  ];

  const completedCount = completenessChecks.filter((c) => c.done).length;
  const completenessPercent = Math.round(
    (completedCount / completenessChecks.length) * 100
  );

  const visibleProjects = projects.filter((p) => p.is_visible).length;
  const publishedArticles = articles.filter((a) => a.status === "published").length;
  const unreadSubmissions = extras.submissions.filter(
    (s) => s.status === "unread"
  ).length;

  const timestamps = [
    profile.updated_at,
    settings.updated_at,
    ...projects.map((p) => p.updated_at),
    ...experiences.map((e) => e.updated_at),
  ]
    .filter(Boolean)
    .sort()
    .reverse();

  const lastUpdate = timestamps[0] || profile.updated_at;

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card>
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                Website Status
              </span>
              <Globe className="h-4 w-4 text-[var(--accent)]" />
            </div>
            <div className="mt-3 flex items-center gap-2.5">
              <span
                className={`h-2.5 w-2.5 rounded-full ${
                  settings.site_status === "live"
                    ? "bg-emerald-500"
                    : "bg-amber-500"
                }`}
              />
              <span className="text-xl font-bold capitalize text-[var(--text-primary)]">
                {settings.site_status}
              </span>
            </div>
            <p className="mt-1.5 text-xs text-[var(--text-muted)]">
              Database:{" "}
              <span className="font-medium text-[var(--text-secondary)]">
                {data.source === "supabase" ? "Supabase Live" : "Seed Fallback"}
              </span>
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                Profile Completeness
              </span>
              <Sparkles className="h-4 w-4 text-[var(--accent)]" />
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="text-2xl font-bold text-[var(--text-primary)]">
                {completenessPercent}%
              </span>
              <span className="text-xs text-[var(--text-muted)]">
                ({completedCount}/{completenessChecks.length})
              </span>
            </div>
            <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-[var(--surface-muted)]">
              <div
                className="h-full rounded-full bg-[var(--accent)] transition-all"
                style={{ width: `${completenessPercent}%` }}
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                Portfolio &amp; Writing
              </span>
              <FolderKanban className="h-4 w-4 text-[var(--accent)]" />
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="text-2xl font-bold text-[var(--text-primary)]">
                {visibleProjects}
              </span>
              <span className="text-xs text-[var(--text-muted)]">
                case studies · {publishedArticles} published articles
              </span>
            </div>
            <p className="mt-1.5 text-xs text-[var(--text-muted)]">
              {extras.analytics.totalVisits} visits ·{" "}
              {extras.analytics.cvDownloads} CV downloads
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                Contact Inbox &amp; Updates
              </span>
              <Clock className="h-4 w-4 text-[var(--accent)]" />
            </div>
            <div className="mt-3 flex items-center gap-2">
              <span className="text-2xl font-bold text-[var(--text-primary)]">
                {extras.submissions.length}
              </span>
              {unreadSubmissions > 0 && (
                <Badge variant="success">{unreadSubmissions} unread</Badge>
              )}
            </div>
            <p className="mt-1.5 text-xs text-[var(--text-muted)]">
              Updated {formatDateTime(lastUpdate)}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Quick Editing Shortcuts & Checklist */}
      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <CardContent className="p-6">
            <h2 className="text-base font-bold text-[var(--text-primary)]">
              Quick Editing Shortcuts
            </h2>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              Jump straight to the module you want to manage.
            </p>

            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <Button
                type="button"
                variant="outline"
                className="h-auto justify-start gap-3 p-3.5 text-left"
                onClick={() => onNavigate("profile")}
              >
                <User className="h-4 w-4 shrink-0 text-[var(--accent)]" />
                <div>
                  <div className="text-sm font-semibold">Profile &amp; Photo</div>
                  <div className="text-[11px] text-[var(--text-muted)]">
                    Headline, headshot &amp; recruiter brief
                  </div>
                </div>
              </Button>

              <Button
                type="button"
                variant="outline"
                className="h-auto justify-start gap-3 p-3.5 text-left"
                onClick={() => onNavigate("opportunity")}
              >
                <Target className="h-4 w-4 shrink-0 text-[var(--accent)]" />
                <div>
                  <div className="text-sm font-semibold">Opportunity Status</div>
                  <div className="text-[11px] text-[var(--text-muted)]">
                    Internship dates &amp; preferred roles
                  </div>
                </div>
              </Button>

              <Button
                type="button"
                variant="outline"
                className="h-auto justify-start gap-3 p-3.5 text-left"
                onClick={() => onNavigate("projects")}
              >
                <FolderKanban className="h-4 w-4 shrink-0 text-[var(--accent)]" />
                <div>
                  <div className="text-sm font-semibold">Case Studies</div>
                  <div className="text-[11px] text-[var(--text-muted)]">
                    13-part case studies &amp; galleries
                  </div>
                </div>
              </Button>

              <Button
                type="button"
                variant="outline"
                className="h-auto justify-start gap-3 p-3.5 text-left"
                onClick={() => onNavigate("articles")}
              >
                <BookOpen className="h-4 w-4 shrink-0 text-[var(--accent)]" />
                <div>
                  <div className="text-sm font-semibold">Notes &amp; Insights</div>
                  <div className="text-[11px] text-[var(--text-muted)]">
                    Draft &amp; publish articles
                  </div>
                </div>
              </Button>

              <Button
                type="button"
                variant="outline"
                className="h-auto justify-start gap-3 p-3.5 text-left"
                onClick={() => onNavigate("inbox")}
              >
                <Inbox className="h-4 w-4 shrink-0 text-[var(--accent)]" />
                <div>
                  <div className="text-sm font-semibold">Contact Inbox</div>
                  <div className="text-[11px] text-[var(--text-muted)]">
                    {unreadSubmissions} unread message
                    {unreadSubmissions === 1 ? "" : "s"}
                  </div>
                </div>
              </Button>

              <Button
                type="button"
                variant="outline"
                className="h-auto justify-start gap-3 p-3.5 text-left"
                onClick={() => onNavigate("analytics")}
              >
                <BarChart3 className="h-4 w-4 shrink-0 text-[var(--accent)]" />
                <div>
                  <div className="text-sm font-semibold">Analytics</div>
                  <div className="text-[11px] text-[var(--text-muted)]">
                    Visits, top pages &amp; CV clicks
                  </div>
                </div>
              </Button>

              <Button
                type="button"
                variant="outline"
                className="h-auto justify-start gap-3 p-3.5 text-left"
                onClick={() => onNavigate("resume")}
              >
                <FileText className="h-4 w-4 shrink-0 text-[var(--accent)]" />
                <div>
                  <div className="text-sm font-semibold">Resume / CV PDF</div>
                  <div className="text-[11px] text-[var(--text-muted)]">
                    Replace downloadable PDF CV
                  </div>
                </div>
              </Button>

              <Button
                type="button"
                variant="outline"
                className="h-auto justify-start gap-3 p-3.5 text-left"
                onClick={() => onNavigate("settings")}
              >
                <Settings className="h-4 w-4 shrink-0 text-[var(--accent)]" />
                <div>
                  <div className="text-sm font-semibold">Visibility &amp; Export</div>
                  <div className="text-[11px] text-[var(--text-muted)]">
                    Section toggles &amp; phone privacy
                  </div>
                </div>
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-5">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-[var(--text-primary)]">
                Portfolio Readiness
              </h2>
              <Badge variant="accent">{completenessPercent}% Ready</Badge>
            </div>

            <ul className="mt-4 space-y-2.5">
              {completenessChecks.map((check) => (
                <li
                  key={check.label}
                  className="flex items-center gap-2.5 text-xs text-[var(--text-secondary)]"
                >
                  <CheckCircle2
                    className={`h-4 w-4 shrink-0 ${
                      check.done
                        ? "text-emerald-500"
                        : "text-[var(--text-muted)]/40"
                    }`}
                  />
                  <span>{check.label}</span>
                </li>
              ))}
            </ul>

            <div className="mt-5 border-t border-[var(--border)] pt-4">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                className="w-full justify-center gap-2"
                onClick={() => onNavigate("experience")}
              >
                <Briefcase className="h-3.5 w-3.5" />
                Manage Experience Timeline
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
