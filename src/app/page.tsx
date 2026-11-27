import React from "react";
import {
  getPublicPortfolioData,
  isOpportunityActive,
} from "@/lib/portfolio-service";
import { Navbar } from "@/components/portfolio/navbar";
import { HeroSection } from "@/components/portfolio/hero-section";
import { SnapshotSection } from "@/components/portfolio/snapshot-section";
import { RecruiterSummarySection } from "@/components/portfolio/recruiter-summary-section";
import { FocusSection } from "@/components/portfolio/focus-section";
import { AboutSection } from "@/components/portfolio/about-section";
import { ExperienceSection } from "@/components/portfolio/experience-section";
import { ProjectsSection } from "@/components/portfolio/projects-section";
import { ProductThinkingSection } from "@/components/portfolio/product-thinking-section";
import { SkillsSection } from "@/components/portfolio/skills-section";
import { EducationSection } from "@/components/portfolio/education-section";
import { OptionalHighlightsSection } from "@/components/portfolio/optional-highlights-section";
import { ArticlesSection } from "@/components/portfolio/articles-section";
import { InterestsSection } from "@/components/portfolio/interests-section";
import { ContactSection, Footer } from "@/components/portfolio/contact-section";
import { AnalyticsTracker } from "@/components/portfolio/analytics-tracker";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const data = await getPublicPortfolioData();
  const {
    profile,
    contact,
    about,
    currentFocus,
    opportunityStatus,
    experiences,
    projects,
    articles,
    optionalHighlights,
    skills,
    education,
    interests,
    settings,
  } = data;

  const publishedArticles = articles.filter((a) => a.status === "published");
  const showOpportunityCard =
    settings.show_opportunity_status && isOpportunityActive(opportunityStatus);

  if (settings.site_status === "maintenance") {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center bg-[var(--bg)] px-6 text-center">
        <div className="max-w-md rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-8 shadow-sm">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--text-primary)] text-sm font-bold text-[var(--bg)]">
            {profile.monogram || "VS"}
          </div>
          <h1 className="mt-5 text-2xl font-bold text-[var(--text-primary)]">
            Portfolio Refresh in Progress
          </h1>
          <p className="mt-2.5 text-sm leading-relaxed text-[var(--text-secondary)]">
            {profile.full_name}&apos;s portfolio is currently being updated and
            will be back shortly.
          </p>
          <a
            href={`mailto:${profile.email}`}
            className="mt-6 inline-flex items-center justify-center rounded-xl bg-[var(--accent)] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[var(--accent-hover)]"
          >
            Contact via Email
          </a>
        </div>
      </main>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text-primary)]">
      <AnalyticsTracker eventType="page_view" path="/" />

      <Navbar
        monogram={profile.monogram}
        brandName={profile.full_name}
        settings={settings}
        hasPublishedArticles={publishedArticles.length > 0}
      />

      <main id="main-content">
        <HeroSection
          profile={profile}
          settings={settings}
          opportunityStatus={opportunityStatus}
          showOpportunityCard={showOpportunityCard}
        />

        {settings.show_snapshot && (
          <SnapshotSection items={profile.snapshot_items} />
        )}

        {settings.show_recruiter_summary && (
          <RecruiterSummarySection
            profile={profile}
            experiences={experiences}
            projects={projects}
            skills={skills}
            education={education}
          />
        )}

        {settings.show_focus && <FocusSection focus={currentFocus} />}

        {settings.show_about && <AboutSection about={about} />}

        {settings.show_experience && (
          <ExperienceSection experiences={experiences} />
        )}

        {settings.show_projects && <ProjectsSection projects={projects} />}

        {settings.show_product_thinking && <ProductThinkingSection />}

        {settings.show_skills && <SkillsSection skills={skills} />}

        {settings.show_education && <EducationSection education={education} />}

        {settings.show_credentials && (
          <OptionalHighlightsSection highlights={optionalHighlights} />
        )}

        {settings.show_articles && (
          <ArticlesSection articles={publishedArticles} />
        )}

        {settings.show_interests && <InterestsSection interests={interests} />}

        {settings.show_contact && (
          <ContactSection
            profile={profile}
            contact={contact}
            settings={settings}
          />
        )}
      </main>

      <Footer
        fullName={profile.full_name}
        tagline={contact.footer_tagline}
      />
    </div>
  );
}
