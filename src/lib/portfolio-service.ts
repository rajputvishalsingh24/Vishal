import { createSupabaseServerClient } from "@/lib/supabase/server";
import { SEED_PORTFOLIO_DATA } from "@/lib/seed-data";
import { isSupabaseConfigured } from "@/lib/utils";
import type {
  About,
  AdminNotification,
  AnalyticsSummary,
  Article,
  ContactDetails,
  ContactSubmission,
  ContentRevision,
  CurrentFocus,
  EducationItem,
  Experience,
  InterestItem,
  MediaAsset,
  OpportunityStatus,
  OptionalHighlight,
  PortfolioData,
  Profile,
  Project,
  SkillCategory,
  WebsiteSettings,
} from "@/types/portfolio";

function sanitizePublicContact(
  contact: ContactDetails,
  settings: WebsiteSettings,
  includeHidden: boolean
): ContactDetails {
  if (includeHidden || settings.show_phone) {
    return contact;
  }
  return { ...contact, phone: "" };
}

export function isOpportunityActive(status: OpportunityStatus): boolean {
  if (!status.is_enabled) return false;
  if (!status.availability_end_date) return true;
  const end = new Date(`${status.availability_end_date}T23:59:59Z`);
  if (Number.isNaN(end.getTime())) return true;
  return end >= new Date();
}

function mergeProjectDefaults(raw: Partial<Project>, fallback?: Project): Project {
  return {
    id: raw.id ?? fallback?.id ?? "",
    slug: raw.slug ?? fallback?.slug ?? "",
    name: raw.name ?? fallback?.name ?? "",
    category: raw.category ?? fallback?.category ?? "",
    status: raw.status ?? fallback?.status ?? "Prototype / MVP",
    short_description: raw.short_description ?? fallback?.short_description ?? "",
    overview: raw.overview ?? fallback?.overview ?? "",
    problem_statement: raw.problem_statement ?? fallback?.problem_statement ?? "",
    target_users: raw.target_users ?? fallback?.target_users ?? "",
    problem_research: raw.problem_research ?? fallback?.problem_research ?? "",
    proposed_solution: raw.proposed_solution ?? fallback?.proposed_solution ?? "",
    my_contribution: raw.my_contribution ?? fallback?.my_contribution ?? [],
    product_strategy: raw.product_strategy ?? fallback?.product_strategy ?? "",
    user_journey: raw.user_journey ?? fallback?.user_journey ?? [],
    mvp_scope: raw.mvp_scope ?? fallback?.mvp_scope ?? "",
    mvp_features: raw.mvp_features ?? fallback?.mvp_features ?? [],
    prioritisation_notes:
      raw.prioritisation_notes ?? fallback?.prioritisation_notes ?? "",
    key_outputs: raw.key_outputs ?? fallback?.key_outputs ?? [],
    gallery_images: raw.gallery_images ?? fallback?.gallery_images ?? [],
    challenges_learnings:
      raw.challenges_learnings ?? fallback?.challenges_learnings ?? [],
    disclaimer: raw.disclaimer ?? fallback?.disclaimer ?? "",
    image_url: raw.image_url ?? null,
    live_url: raw.live_url ?? null,
    repo_url: raw.repo_url ?? null,
    is_featured: raw.is_featured ?? true,
    is_visible: raw.is_visible ?? true,
    display_order: raw.display_order ?? 0,
    updated_at: raw.updated_at ?? new Date().toISOString(),
  };
}

function computeAnalyticsSummary(
  events: Array<{
    event_type: string;
    path: string;
    entity_slug: string;
    referrer_host: string;
    visitor_hash: string;
    created_at: string;
  }>,
  submissionCount: number
): AnalyticsSummary {
  const pageViews = events.filter((e) => e.event_type === "page_view");
  const projectViews = events.filter((e) => e.event_type === "project_view");
  const cvDownloads = events.filter((e) => e.event_type === "cv_download").length;
  const uniqueHashes = new Set(
    events.map((e) => e.visitor_hash).filter(Boolean)
  );

  const countBy = (arr: string[]) => {
    const map = new Map<string, number>();
    for (const k of arr) {
      if (!k) continue;
      map.set(k, (map.get(k) ?? 0) + 1);
    }
    return [...map.entries()].sort((a, b) => b[1] - a[1]);
  };

  const topPages = countBy(pageViews.map((e) => e.path))
    .slice(0, 6)
    .map(([path, count]) => ({ path, count }));

  const topProjects = countBy(projectViews.map((e) => e.entity_slug))
    .slice(0, 6)
    .map(([slug, count]) => ({ slug, count }));

  const trafficSources = countBy(
    pageViews.map((e) => e.referrer_host || "direct")
  )
    .slice(0, 6)
    .map(([source, count]) => ({ source, count }));

  const dailyMap = new Map<string, number>();
  for (const ev of pageViews) {
    const day = ev.created_at.slice(0, 10);
    dailyMap.set(day, (dailyMap.get(day) ?? 0) + 1);
  }
  const dailyTrend = [...dailyMap.entries()]
    .sort((a, b) => a[0].localeCompare(b[0]))
    .slice(-14)
    .map(([date, count]) => ({ date, count }));

  return {
    totalVisits: pageViews.length,
    uniqueVisitors: uniqueHashes.size,
    cvDownloads,
    contactSubmissions: submissionCount,
    topPages,
    topProjects,
    trafficSources,
    dailyTrend,
  };
}

export interface AdminDashboardExtras {
  mediaAssets: MediaAsset[];
  submissions: ContactSubmission[];
  revisions: ContentRevision[];
  notifications: AdminNotification[];
  analytics: AnalyticsSummary;
}

const EMPTY_ANALYTICS: AnalyticsSummary = {
  totalVisits: 0,
  uniqueVisitors: 0,
  cvDownloads: 0,
  contactSubmissions: 0,
  topPages: [],
  topProjects: [],
  trafficSources: [],
  dailyTrend: [],
};

async function fetchPortfolioRaw(includeHidden: boolean): Promise<{
  data: PortfolioData;
  extras: AdminDashboardExtras;
}> {
  const configured = isSupabaseConfigured();
  const emptyExtras: AdminDashboardExtras = {
    mediaAssets: [],
    submissions: [],
    revisions: [],
    notifications: [],
    analytics: EMPTY_ANALYTICS,
  };

  if (!configured) {
    return {
      data: {
        ...SEED_PORTFOLIO_DATA,
        contact: sanitizePublicContact(
          SEED_PORTFOLIO_DATA.contact,
          SEED_PORTFOLIO_DATA.settings,
          includeHidden
        ),
        isConfigured: false,
        source: "seed",
      },
      extras: emptyExtras,
    };
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return {
      data: {
        ...SEED_PORTFOLIO_DATA,
        contact: sanitizePublicContact(
          SEED_PORTFOLIO_DATA.contact,
          SEED_PORTFOLIO_DATA.settings,
          includeHidden
        ),
        isConfigured: false,
        source: "seed",
      },
      extras: emptyExtras,
    };
  }

  try {
    const [
      profileRes,
      settingsRes,
      aboutRes,
      focusRes,
      oppRes,
      experiencesRes,
      projectsRes,
      articlesRes,
      highlightsRes,
      skillsRes,
      educationRes,
      interestsRes,
    ] = await Promise.all([
      supabase.from("profile").select("*").limit(1).maybeSingle(),
      supabase.from("website_settings").select("*").limit(1).maybeSingle(),
      supabase.from("about").select("*").limit(1).maybeSingle(),
      supabase.from("current_focus").select("*").limit(1).maybeSingle(),
      supabase.from("opportunity_status").select("*").limit(1).maybeSingle(),
      includeHidden
        ? supabase
            .from("experiences")
            .select("*")
            .order("display_order", { ascending: true })
        : supabase
            .from("experiences")
            .select("*")
            .eq("is_visible", true)
            .order("display_order", { ascending: true }),
      includeHidden
        ? supabase
            .from("projects")
            .select("*")
            .order("display_order", { ascending: true })
        : supabase
            .from("projects")
            .select("*")
            .eq("is_visible", true)
            .order("display_order", { ascending: true }),
      includeHidden
        ? supabase
            .from("articles")
            .select("*")
            .order("updated_at", { ascending: false })
        : supabase
            .from("articles")
            .select("*")
            .eq("status", "published")
            .order("published_at", { ascending: false }),
      includeHidden
        ? supabase
            .from("optional_highlights")
            .select("*")
            .order("display_order", { ascending: true })
        : supabase
            .from("optional_highlights")
            .select("*")
            .eq("is_visible", true)
            .order("display_order", { ascending: true }),
      includeHidden
        ? supabase
            .from("skills")
            .select("*")
            .order("display_order", { ascending: true })
        : supabase
            .from("skills")
            .select("*")
            .eq("is_visible", true)
            .order("display_order", { ascending: true }),
      includeHidden
        ? supabase
            .from("education")
            .select("*")
            .order("display_order", { ascending: true })
        : supabase
            .from("education")
            .select("*")
            .eq("is_visible", true)
            .order("display_order", { ascending: true }),
      includeHidden
        ? supabase
            .from("interests")
            .select("*")
            .order("display_order", { ascending: true })
        : supabase
            .from("interests")
            .select("*")
            .eq("is_visible", true)
            .order("display_order", { ascending: true }),
    ]);

    const settings: WebsiteSettings = {
      ...SEED_PORTFOLIO_DATA.settings,
      ...((settingsRes.data as Partial<WebsiteSettings> | null) ?? {}),
    };

    const contactRes = await supabase
      .from("contact_details")
      .select("*")
      .limit(1)
      .maybeSingle();

    const rawContact: ContactDetails =
      (contactRes.data as ContactDetails | null) ?? SEED_PORTFOLIO_DATA.contact;

    const contact = sanitizePublicContact(rawContact, settings, includeHidden);

    let extras = emptyExtras;
    if (includeHidden) {
      const [mediaRes, subsRes, revRes, notifRes, eventsRes] = await Promise.all([
        supabase
          .from("media_assets")
          .select("*")
          .order("created_at", { ascending: false }),
        supabase
          .from("contact_submissions")
          .select("*")
          .order("created_at", { ascending: false })
          .limit(100),
        supabase
          .from("content_revisions")
          .select("*")
          .order("created_at", { ascending: false })
          .limit(60),
        supabase
          .from("admin_notifications")
          .select("*")
          .order("created_at", { ascending: false })
          .limit(40),
        supabase
          .from("analytics_events")
          .select(
            "event_type,path,entity_slug,referrer_host,visitor_hash,created_at"
          )
          .order("created_at", { ascending: false })
          .limit(2000),
      ]);

      const submissions =
        (subsRes.data as ContactSubmission[] | null) ?? [];
      const events = (eventsRes.data as Array<{
        event_type: string;
        path: string;
        entity_slug: string;
        referrer_host: string;
        visitor_hash: string;
        created_at: string;
      }> | null) ?? [];

      extras = {
        mediaAssets: (mediaRes.data as MediaAsset[] | null) ?? [],
        submissions,
        revisions: (revRes.data as ContentRevision[] | null) ?? [],
        notifications: (notifRes.data as AdminNotification[] | null) ?? [],
        analytics: computeAnalyticsSummary(events, submissions.length),
      };
    }

    const hasDbRows = Boolean(profileRes.data || projectsRes.data?.length);

    const rawProjects = (projectsRes.data as Partial<Project>[] | null) ?? [];
    const projects: Project[] =
      rawProjects.length || hasDbRows
        ? rawProjects.map((proj) => {
            const seedMatch = SEED_PORTFOLIO_DATA.projects.find(
              (s) => s.slug === proj.slug || s.id === proj.id
            );
            return mergeProjectDefaults(proj, seedMatch);
          })
        : SEED_PORTFOLIO_DATA.projects;

    const profile: Profile = {
      ...SEED_PORTFOLIO_DATA.profile,
      ...((profileRes.data as Partial<Profile> | null) ?? {}),
    };

    const currentFocus: CurrentFocus = {
      ...SEED_PORTFOLIO_DATA.currentFocus,
      ...((focusRes.data as Partial<CurrentFocus> | null) ?? {}),
    };

    const opportunityStatus: OpportunityStatus = {
      ...SEED_PORTFOLIO_DATA.opportunityStatus,
      ...((oppRes.data as Partial<OpportunityStatus> | null) ?? {}),
    };

    const data: PortfolioData = {
      isConfigured: true,
      source: hasDbRows ? "supabase" : "seed",
      profile,
      contact,
      about: (aboutRes.data as About | null) ?? SEED_PORTFOLIO_DATA.about,
      currentFocus,
      opportunityStatus,
      experiences:
        (experiencesRes.data as Experience[] | null)?.length || hasDbRows
          ? ((experiencesRes.data as Experience[] | null) ?? [])
          : SEED_PORTFOLIO_DATA.experiences,
      projects,
      articles: (articlesRes.data as Article[] | null) ?? [],
      optionalHighlights:
        (highlightsRes.data as OptionalHighlight[] | null) ?? [],
      skills:
        (skillsRes.data as SkillCategory[] | null)?.length || hasDbRows
          ? ((skillsRes.data as SkillCategory[] | null) ?? [])
          : SEED_PORTFOLIO_DATA.skills,
      education: (
        (educationRes.data as EducationItem[] | null)?.length || hasDbRows
          ? ((educationRes.data as EducationItem[] | null) ?? [])
          : SEED_PORTFOLIO_DATA.education
      ).map((edu) => ({
        ...edu,
        score: "",
      })),
      interests:
        (interestsRes.data as InterestItem[] | null)?.length || hasDbRows
          ? ((interestsRes.data as InterestItem[] | null) ?? [])
          : SEED_PORTFOLIO_DATA.interests,
      settings,
    };

    return { data, extras };
  } catch {
    return {
      data: {
        ...SEED_PORTFOLIO_DATA,
        contact: sanitizePublicContact(
          SEED_PORTFOLIO_DATA.contact,
          SEED_PORTFOLIO_DATA.settings,
          includeHidden
        ),
        isConfigured: configured,
        source: "seed",
      },
      extras: emptyExtras,
    };
  }
}

export async function getPublicPortfolioData(): Promise<PortfolioData> {
  const { data } = await fetchPortfolioRaw(false);
  return data;
}

export async function getAdminPortfolioData(): Promise<{
  data: PortfolioData;
  extras: AdminDashboardExtras;
}> {
  return fetchPortfolioRaw(true);
}

export async function getPublicProjectBySlug(
  slug: string
): Promise<Project | null> {
  const data = await getPublicPortfolioData();
  return data.projects.find((p) => p.slug === slug && p.is_visible) ?? null;
}

export async function getPublicArticleBySlug(
  slug: string
): Promise<Article | null> {
  const data = await getPublicPortfolioData();
  return (
    data.articles.find((a) => a.slug === slug && a.status === "published") ??
    null
  );
}
