"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowDown,
  ArrowRight,
  Briefcase,
  CalendarClock,
  ChevronDown,
  ChevronUp,
  Download,
  MapPin,
  MessageSquare,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { SharePortfolioButton } from "@/components/portfolio/share-portfolio-modal";
import type {
  OpportunityStatus,
  Profile,
  WebsiteSettings,
} from "@/types/portfolio";

interface HeroSectionProps {
  profile: Profile;
  settings: WebsiteSettings;
  opportunityStatus: OpportunityStatus;
  showOpportunityCard: boolean;
}

export function HeroSection({
  profile,
  settings,
  opportunityStatus,
  showOpportunityCard,
}: HeroSectionProps) {
  const [oppExpanded, setOppExpanded] = useState(false);
  const cvHref = profile.cv_url || "/api/cv";

  const cvUpdatedLabel = profile.cv_updated_at
    ? new Intl.DateTimeFormat("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      }).format(new Date(profile.cv_updated_at))
    : null;

  return (
    <section
      id="home"
      aria-labelledby="hero-name"
      className="relative overflow-hidden pb-12 pt-8 sm:pb-18 sm:pt-14 lg:pt-18"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Mobile Portrait First (Thoughtful Mobile Hierarchy) */}
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="order-1 lg:order-2 lg:col-span-5"
          >
            <div className="relative mx-auto max-w-[280px] sm:max-w-sm lg:max-w-none">
              <div
                aria-hidden="true"
                className="bg-subtle-grid absolute -inset-4 -z-10 rounded-3xl opacity-80"
              />
              <div
                aria-hidden="true"
                className="absolute -bottom-3 -right-3 -z-10 h-full w-full rounded-3xl border border-[var(--accent)]/20 bg-[var(--accent-soft)]/50"
              />

              <div className="overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-2.5 shadow-lg sm:p-3">
                <div className="relative aspect-[4/4.4] w-full overflow-hidden rounded-2xl bg-[var(--surface-muted)] sm:aspect-[4/4.6]">
                  {profile.profile_image_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={profile.profile_image_url}
                      alt={`${profile.full_name} — ${profile.professional_title}`}
                      className="h-full w-full object-cover object-top transition-transform duration-500 hover:scale-[1.02]"
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center bg-[var(--surface-muted)] p-8 text-center">
                      <div className="flex h-24 w-24 items-center justify-center rounded-2xl border border-[var(--border)] bg-[var(--surface)] text-3xl font-bold tracking-tight text-[var(--text-primary)] shadow-sm">
                        {profile.monogram || "VS"}
                      </div>
                      <p className="mt-4 text-sm font-semibold text-[var(--text-primary)]">
                        {profile.full_name}
                      </p>
                      <p className="mt-1 text-xs text-[var(--text-muted)]">
                        {profile.professional_title}
                      </p>
                    </div>
                  )}
                </div>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 px-2 pb-1 text-xs text-[var(--text-secondary)]">
                  <span className="inline-flex items-center gap-1.5 font-medium">
                    <span className="h-2 w-2 rounded-full bg-emerald-500" />
                    Product Owner Intern – JKLU
                  </span>
                  <span className="inline-flex items-center gap-1 text-[var(--text-muted)]">
                    <MapPin className="h-3.5 w-3.5" />
                    {profile.location}
                  </span>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Left Column Content */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="order-2 lg:order-1 lg:col-span-7"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1 text-xs font-medium text-[var(--text-secondary)] shadow-2xs">
              <Sparkles className="h-3.5 w-3.5 text-[var(--accent)]" />
              <span className="font-mono-meta uppercase tracking-[0.14em] text-[var(--accent)]">
                {profile.intro_label || "HELLO, I'M"}
              </span>
            </div>

            <h1
              id="hero-name"
              className="mt-4 text-3xl font-extrabold tracking-tight text-[var(--text-primary)] sm:text-5xl lg:text-[3.35rem] lg:leading-[1.08]"
            >
              {profile.full_name}
            </h1>

            <p className="mt-2.5 text-base font-semibold text-[var(--accent)] sm:text-xl">
              {profile.professional_title}
            </p>
            <p className="mt-1 text-sm font-medium text-[var(--text-muted)]">
              {profile.institution}
            </p>

            <h2 className="mt-5 text-xl font-bold leading-snug text-[var(--text-primary)] sm:mt-6 sm:text-3xl">
              {profile.hero_headline}
            </h2>

            <p className="mt-3.5 max-w-2xl text-sm leading-relaxed text-[var(--text-secondary)] sm:text-[1.05rem]">
              {profile.hero_description}
            </p>

            {/* Current Professional Journey Highlight */}
            {profile.current_journey_summary && (
              <div className="mt-5 flex items-start gap-2.5 rounded-2xl border border-[var(--border)] bg-[var(--surface)]/90 px-4 py-3 text-xs leading-relaxed text-[var(--text-secondary)] sm:text-sm">
                <Briefcase className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent)]" />
                <div>
                  <span className="font-semibold text-[var(--text-primary)]">
                    Current Journey:{" "}
                  </span>
                  {profile.current_journey_summary}
                </div>
              </div>
            )}

            {/* Primary CTA Buttons (Mobile-first grid / desktop flex) */}
            <div className="mt-7 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3">
              <a href="#projects" className="w-full sm:w-auto">
                <Button size="lg" className="w-full justify-center gap-2 sm:w-auto">
                  {settings.hero_primary_cta_label || "Explore My Work"}
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </a>

              <a
                href={cvHref}
                download={profile.cv_filename || "Vishal_Kumar_Singh_CV.pdf"}
                className="w-full sm:w-auto"
              >
                <Button
                  size="lg"
                  variant="outline"
                  className="w-full justify-center gap-2 sm:w-auto"
                >
                  <Download className="h-4 w-4" />
                  {settings.hero_secondary_cta_label || "Download My CV"}
                </Button>
              </a>

              <div className="grid grid-cols-2 gap-2.5 sm:flex sm:items-center">
                <a href="#contact">
                  <Button
                    size="lg"
                    variant="secondary"
                    className="w-full justify-center gap-2"
                  >
                    <MessageSquare className="h-4 w-4" />
                    {settings.hero_connect_cta_label || "Let's Connect"}
                  </Button>
                </a>

                <SharePortfolioButton
                  title={`${profile.full_name} | ${profile.professional_title}`}
                  size="lg"
                  variant="outline"
                  label="Share"
                />
              </div>
            </div>

            {cvUpdatedLabel && (
              <p className="mt-2.5 text-[11px] text-[var(--text-muted)]">
                CV PDF accessible publicly · Latest CV update:{" "}
                <span className="font-medium text-[var(--text-secondary)]">
                  {cvUpdatedLabel}
                </span>
              </p>
            )}

            {/* Professional Info Badges */}
            {profile.hero_badges.length > 0 && (
              <div className="mt-6 flex flex-wrap gap-2">
                {profile.hero_badges.map((badge) => (
                  <Badge key={badge} variant="default" className="px-3 py-1.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />
                    {badge}
                  </Badge>
                ))}
              </div>
            )}
          </motion.div>
        </div>

        {/* Opportunity & Internship Status Card */}
        {showOpportunityCard && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.15 }}
            className="mt-10 rounded-2xl border border-[var(--accent)]/30 bg-[var(--surface)] p-5 shadow-xs sm:p-6"
          >
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/12 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                    <span className="h-2 w-2 rounded-full bg-emerald-500" />
                    {opportunityStatus.headline}
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-soft)] px-2.5 py-0.5 text-xs font-semibold text-[var(--accent-text)]">
                    <CalendarClock className="h-3.5 w-3.5" />
                    {opportunityStatus.availability_dates}
                  </span>
                </div>
                <p className="text-sm font-semibold text-[var(--text-primary)] sm:text-base">
                  {opportunityStatus.tagline}
                </p>
              </div>

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setOppExpanded((prev) => !prev)}
                  className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface-muted)]/60 px-3.5 py-1.5 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--accent)]/40"
                >
                  {oppExpanded ? "Hide Details" : "Availability Details"}
                  {oppExpanded ? (
                    <ChevronUp className="h-3.5 w-3.5" />
                  ) : (
                    <ChevronDown className="h-3.5 w-3.5" />
                  )}
                </button>
                <a href="#contact">
                  <Button size="sm">Discuss Opportunity</Button>
                </a>
              </div>
            </div>

            {oppExpanded && (
              <div className="mt-4 grid gap-3 border-t border-[var(--border)] pt-4 text-xs sm:grid-cols-3 sm:text-sm">
                <div className="rounded-xl bg-[var(--surface-muted)]/50 p-3">
                  <p className="font-mono-meta text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                    Opportunity Type
                  </p>
                  <p className="mt-1 font-semibold text-[var(--text-primary)]">
                    {opportunityStatus.opportunity_type}
                  </p>
                </div>
                <div className="rounded-xl bg-[var(--surface-muted)]/50 p-3">
                  <p className="font-mono-meta text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                    Preferred Roles
                  </p>
                  <p className="mt-1 font-semibold text-[var(--text-primary)]">
                    {opportunityStatus.preferred_roles}
                  </p>
                </div>
                <div className="rounded-xl bg-[var(--surface-muted)]/50 p-3">
                  <p className="font-mono-meta text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                    Preferred Industries
                  </p>
                  <p className="mt-1 font-semibold text-[var(--text-primary)]">
                    {opportunityStatus.preferred_industries}
                  </p>
                </div>
                <p className="sm:col-span-3 text-xs leading-relaxed text-[var(--text-secondary)]">
                  {opportunityStatus.short_description}
                </p>
              </div>
            )}
          </motion.div>
        )}

        {/* Subtle Scrolling Indicator */}
        <div className="mt-10 flex justify-center sm:mt-14">
          <a
            href="#snapshot"
            className="group inline-flex flex-col items-center gap-1.5 text-xs font-medium text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)]"
          >
            <span className="font-mono-meta uppercase tracking-[0.16em]">
              Scroll to explore
            </span>
            <ArrowDown className="h-4 w-4 transition-transform duration-300 group-hover:translate-y-1" />
          </a>
        </div>
      </div>
    </section>
  );
}
