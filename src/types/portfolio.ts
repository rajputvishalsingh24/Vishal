export type ProjectStatus =
  | "Concept"
  | "Prototype"
  | "MVP"
  | "Prototype / MVP"
  | "Concept to Prototype";

export type MediaCategory =
  | "profile"
  | "project"
  | "logo"
  | "certificate"
  | "cv"
  | "other";

export type ArticleStatus = "draft" | "published";

export type OptionalModuleType =
  | "certification"
  | "achievement"
  | "workshop"
  | "case_competition"
  | "volunteering"
  | "recommendation"
  | "professional_activity";

export type SubmissionStatus = "unread" | "read" | "archived";

export type AnalyticsEventType =
  | "page_view"
  | "project_view"
  | "article_view"
  | "cv_download"
  | "contact_submit";

export type NotificationType =
  | "content_saved"
  | "contact_received"
  | "project_published"
  | "cv_replaced";

export interface SnapshotItem {
  title: string;
  description: string;
  icon: string;
}

export interface UserJourneyStep {
  step: string;
  actor: string;
  action: string;
  outcome: string;
}

export interface ProjectGalleryImage {
  url: string;
  caption: string;
  category: string;
}

export interface Profile {
  id: string;
  full_name: string;
  monogram: string;
  professional_title: string;
  institution: string;
  intro_label: string;
  hero_headline: string;
  hero_description: string;
  current_journey_summary: string;
  recruiter_summary: string;
  email: string;
  location: string;
  linkedin_url: string;
  github_url: string;
  profile_image_url: string | null;
  cv_url: string | null;
  cv_filename: string | null;
  cv_updated_at: string | null;
  hero_badges: string[];
  snapshot_items: SnapshotItem[];
  is_published: boolean;
  updated_at: string;
}

export interface ContactDetails {
  id: string;
  phone: string;
  contact_heading: string;
  contact_subheading: string;
  footer_tagline: string;
  updated_at: string;
}

export interface About {
  id: string;
  section_title: string;
  paragraphs: string[];
  drives_title: string;
  drives_items: string[];
  is_published: boolean;
  updated_at: string;
}

export interface CurrentFocus {
  id: string;
  section_title: string;
  subtitle: string;
  items: string[];
  is_visible: boolean;
  updated_at: string;
}

export interface OpportunityStatus {
  id: string;
  is_enabled: boolean;
  headline: string;
  tagline: string;
  opportunity_type: string;
  preferred_roles: string;
  availability_dates: string;
  availability_end_date: string | null;
  preferred_industries: string;
  short_description: string;
  updated_at: string;
}

export interface Experience {
  id: string;
  organization: string;
  role: string;
  duration: string;
  location: string;
  description: string;
  responsibilities: string[];
  logo_url: string | null;
  display_order: number;
  is_visible: boolean;
  updated_at: string;
}

export interface Project {
  id: string;
  slug: string;
  name: string;
  category: string;
  status: ProjectStatus;
  short_description: string;
  overview: string;
  problem_statement: string;
  target_users: string;
  problem_research: string;
  proposed_solution: string;
  my_contribution: string[];
  product_strategy: string;
  user_journey: UserJourneyStep[];
  mvp_scope: string;
  mvp_features: string[];
  prioritisation_notes: string;
  key_outputs: string[];
  gallery_images: ProjectGalleryImage[];
  challenges_learnings: string[];
  disclaimer: string;
  image_url: string | null;
  live_url: string | null;
  repo_url: string | null;
  is_featured: boolean;
  is_visible: boolean;
  display_order: number;
  updated_at: string;
}

export interface Article {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  cover_image_url: string | null;
  category: string;
  tags: string[];
  status: ArticleStatus;
  published_at: string | null;
  reading_time_minutes: number;
  is_featured: boolean;
  created_at: string;
  updated_at: string;
}

export interface OptionalHighlight {
  id: string;
  module_type: OptionalModuleType;
  title: string;
  issuer_or_org: string;
  date_label: string;
  description: string;
  credential_url: string | null;
  image_url: string | null;
  display_order: number;
  is_visible: boolean;
  updated_at: string;
}

export interface ContactSubmission {
  id: string;
  name: string;
  email: string;
  organisation: string;
  purpose: string;
  message: string;
  status: SubmissionStatus;
  created_at: string;
  updated_at: string;
}

export interface ContentRevision {
  id: string;
  entity_type: string;
  entity_id: string;
  entity_label: string;
  snapshot: Record<string, unknown>;
  change_summary: string;
  created_at: string;
}

export interface AdminNotification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  is_read: boolean;
  created_at: string;
}

export interface AnalyticsSummary {
  totalVisits: number;
  uniqueVisitors: number;
  cvDownloads: number;
  contactSubmissions: number;
  topPages: Array<{ path: string; count: number }>;
  topProjects: Array<{ slug: string; count: number }>;
  trafficSources: Array<{ source: string; count: number }>;
  dailyTrend: Array<{ date: string; count: number }>;
}

export interface SkillCategory {
  id: string;
  category: string;
  icon_name: string;
  items: string[];
  note: string;
  display_order: number;
  is_visible: boolean;
  updated_at: string;
}

export interface EducationItem {
  id: string;
  degree: string;
  institution: string;
  university: string;
  duration: string;
  score: string;
  status_badge: string;
  is_highlighted: boolean;
  display_order: number;
  is_visible: boolean;
  updated_at: string;
}

export interface InterestItem {
  id: string;
  title: string;
  description: string;
  icon_key: string;
  display_order: number;
  is_visible: boolean;
  updated_at: string;
}

export interface WebsiteSettings {
  id: string;
  site_status: "live" | "maintenance";
  show_phone: boolean;
  show_snapshot: boolean;
  show_focus: boolean;
  show_opportunity_status: boolean;
  show_recruiter_summary: boolean;
  show_about: boolean;
  show_experience: boolean;
  show_projects: boolean;
  show_product_thinking: boolean;
  show_skills: boolean;
  show_education: boolean;
  show_interests: boolean;
  show_articles: boolean;
  show_credentials: boolean;
  show_contact: boolean;
  hero_primary_cta_label: string;
  hero_secondary_cta_label: string;
  hero_connect_cta_label: string;
  updated_at: string;
}

export interface MediaAsset {
  id: string;
  name: string;
  category: MediaCategory;
  storage_path: string;
  public_url: string;
  mime_type: string;
  size_bytes: number;
  alt_text: string;
  is_public: boolean;
  created_at: string;
  updated_at: string;
}

export interface PortfolioData {
  profile: Profile;
  contact: ContactDetails;
  about: About;
  currentFocus: CurrentFocus;
  opportunityStatus: OpportunityStatus;
  experiences: Experience[];
  projects: Project[];
  articles: Article[];
  optionalHighlights: OptionalHighlight[];
  skills: SkillCategory[];
  education: EducationItem[];
  interests: InterestItem[];
  settings: WebsiteSettings;
  isConfigured: boolean;
  source: "supabase" | "seed";
}
