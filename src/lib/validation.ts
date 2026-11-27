import { z } from "zod";

const optionalUrl = z
  .string()
  .trim()
  .refine(
    (val) =>
      val === "" ||
      val.startsWith("/") ||
      val.startsWith("http://") ||
      val.startsWith("https://"),
    "Must be a valid URL or relative path"
  )
  .nullable()
  .optional();

export const snapshotItemSchema = z.object({
  title: z.string().trim().min(1, "Title is required").max(80),
  description: z.string().trim().min(1, "Description is required").max(260),
  icon: z.string().trim().min(1).max(40),
});

export const profileSchema = z.object({
  full_name: z.string().trim().min(2, "Full name is required").max(120),
  monogram: z.string().trim().min(1).max(6),
  professional_title: z.string().trim().min(2).max(140),
  institution: z.string().trim().min(2).max(200),
  intro_label: z.string().trim().min(1).max(60),
  hero_headline: z.string().trim().min(4).max(200),
  hero_description: z.string().trim().min(10).max(1000),
  current_journey_summary: z.string().trim().max(400).default(""),
  recruiter_summary: z.string().trim().max(600).default(""),
  email: z.string().trim().email("Valid email is required"),
  location: z.string().trim().min(1).max(120),
  linkedin_url: z.string().trim().url("Valid LinkedIn URL is required"),
  github_url: z.string().trim().url("Valid GitHub URL is required"),
  profile_image_url: optionalUrl,
  cv_url: optionalUrl,
  cv_filename: z.string().trim().max(180).nullable().optional(),
  cv_updated_at: z.string().nullable().optional(),
  hero_badges: z.array(z.string().trim().min(1).max(100)).max(8),
  snapshot_items: z.array(snapshotItemSchema).max(6),
});

export const contactSchema = z.object({
  phone: z.string().trim().min(5).max(40),
  contact_heading: z.string().trim().min(3).max(160),
  contact_subheading: z.string().trim().min(5).max(500),
  footer_tagline: z.string().trim().min(3).max(200),
});

export const aboutSchema = z.object({
  section_title: z.string().trim().min(2).max(120),
  paragraphs: z.array(z.string().trim().min(1).max(1200)).min(1).max(10),
  drives_title: z.string().trim().min(2).max(120),
  drives_items: z.array(z.string().trim().min(1).max(300)).min(1).max(12),
});

export const currentFocusSchema = z.object({
  section_title: z.string().trim().min(2).max(120),
  subtitle: z.string().trim().max(300).default(""),
  items: z.array(z.string().trim().min(1).max(300)).min(1).max(12),
  is_visible: z.boolean().default(true),
});

export const opportunityStatusSchema = z.object({
  is_enabled: z.boolean(),
  headline: z.string().trim().min(2).max(140),
  tagline: z.string().trim().min(2).max(200),
  opportunity_type: z.string().trim().min(2).max(140),
  preferred_roles: z.string().trim().min(2).max(300),
  availability_dates: z.string().trim().min(2).max(140),
  availability_end_date: z
    .string()
    .trim()
    .regex(/^(\d{4}-\d{2}-\d{2})?$/, "Use YYYY-MM-DD format")
    .nullable()
    .optional(),
  preferred_industries: z.string().trim().min(2).max(300),
  short_description: z.string().trim().min(5).max(500),
});

export const experienceSchema = z.object({
  id: z.string().uuid().optional(),
  organization: z.string().trim().min(2, "Organization is required").max(160),
  role: z.string().trim().min(2, "Role is required").max(160),
  duration: z.string().trim().min(1, "Duration is required").max(80),
  location: z.string().trim().max(120).optional().default(""),
  description: z.string().trim().min(5, "Description is required").max(1000),
  responsibilities: z.array(z.string().trim().min(1).max(400)).max(15),
  logo_url: optionalUrl,
  display_order: z.number().int().min(0).max(999).default(0),
  is_visible: z.boolean().default(true),
});

export const userJourneyStepSchema = z.object({
  step: z.string().trim().min(1).max(10),
  actor: z.string().trim().min(1).max(80),
  action: z.string().trim().min(1).max(240),
  outcome: z.string().trim().min(1).max(240),
});

export const projectGalleryImageSchema = z.object({
  url: z.string().trim().min(1),
  caption: z.string().trim().max(200).default(""),
  category: z.string().trim().max(60).default("Prototype"),
});

export const projectSchema = z.object({
  id: z.string().uuid().optional(),
  slug: z.string().trim().min(2).max(120).optional(),
  name: z.string().trim().min(2, "Project name is required").max(160),
  category: z.string().trim().min(2, "Category is required").max(180),
  status: z.enum([
    "Concept",
    "Prototype",
    "MVP",
    "Prototype / MVP",
    "Concept to Prototype",
  ]),
  short_description: z.string().trim().min(5).max(320),
  overview: z.string().trim().min(5).max(1600),
  problem_statement: z.string().trim().max(1200).default(""),
  target_users: z.string().trim().max(1000).default(""),
  problem_research: z.string().trim().max(1600).default(""),
  proposed_solution: z.string().trim().max(1200).default(""),
  my_contribution: z.array(z.string().trim().min(1).max(400)).max(20),
  product_strategy: z.string().trim().max(1600).default(""),
  user_journey: z.array(userJourneyStepSchema).max(12).default([]),
  mvp_scope: z.string().trim().max(1200).default(""),
  mvp_features: z.array(z.string().trim().min(1).max(400)).max(25),
  prioritisation_notes: z.string().trim().max(1200).default(""),
  key_outputs: z.array(z.string().trim().min(1).max(400)).max(20),
  gallery_images: z.array(projectGalleryImageSchema).max(20).default([]),
  challenges_learnings: z.array(z.string().trim().min(1).max(400)).max(15).default([]),
  disclaimer: z.string().trim().max(400).optional().default(""),
  image_url: optionalUrl,
  live_url: optionalUrl,
  repo_url: optionalUrl,
  is_featured: z.boolean().default(true),
  is_visible: z.boolean().default(true),
  display_order: z.number().int().min(0).max(999).default(0),
});

export const articleSchema = z.object({
  id: z.string().uuid().optional(),
  slug: z.string().trim().min(2).max(140).optional(),
  title: z.string().trim().min(3, "Article title is required").max(200),
  excerpt: z.string().trim().max(400).default(""),
  content: z.string().trim().min(10, "Article content is required").max(30000),
  cover_image_url: optionalUrl,
  category: z.string().trim().min(2).max(80).default("Product Management"),
  tags: z.array(z.string().trim().min(1).max(50)).max(12).default([]),
  status: z.enum(["draft", "published"]).default("draft"),
  published_at: z.string().nullable().optional(),
  reading_time_minutes: z.number().int().min(1).max(120).optional(),
  is_featured: z.boolean().default(false),
});

export const optionalHighlightSchema = z.object({
  id: z.string().uuid().optional(),
  module_type: z.enum([
    "certification",
    "achievement",
    "workshop",
    "case_competition",
    "volunteering",
    "recommendation",
    "professional_activity",
  ]),
  title: z.string().trim().min(2, "Title is required").max(180),
  issuer_or_org: z.string().trim().max(160).default(""),
  date_label: z.string().trim().max(80).default(""),
  description: z.string().trim().max(800).default(""),
  credential_url: optionalUrl,
  image_url: optionalUrl,
  display_order: z.number().int().min(0).max(999).default(0),
  is_visible: z.boolean().default(true),
});

export const publicContactSubmissionSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name").max(120),
  email: z.string().trim().email("Please enter a valid email address").max(160),
  organisation: z.string().trim().max(160).optional().default(""),
  purpose: z.string().trim().min(2, "Please select or enter a purpose").max(120),
  message: z
    .string()
    .trim()
    .min(10, "Please share at least 10 characters in your message")
    .max(3000),
  website: z.string().max(100).optional().default(""), // honeypot spam field
  formStartedAt: z.number().optional(), // anti-bot timing signal
});

export const analyticsTrackSchema = z.object({
  event_type: z.enum([
    "page_view",
    "project_view",
    "article_view",
    "cv_download",
    "contact_submit",
  ]),
  path: z.string().trim().min(1).max(240),
  entity_slug: z.string().trim().max(140).optional().default(""),
  referrer_host: z.string().trim().max(160).optional().default("direct"),
});

export const skillSchema = z.object({
  id: z.string().uuid().optional(),
  category: z.string().trim().min(2, "Category name is required").max(100),
  icon_name: z.string().trim().min(1).max(40).default("Layers"),
  items: z.array(z.string().trim().min(1).max(120)).min(1).max(30),
  note: z.string().trim().max(240).optional().default(""),
  display_order: z.number().int().min(0).max(999).default(0),
  is_visible: z.boolean().default(true),
});

export const educationSchema = z.object({
  id: z.string().uuid().optional(),
  degree: z.string().trim().min(2, "Degree is required").max(160),
  institution: z.string().trim().min(2, "Institution is required").max(180),
  university: z.string().trim().max(180).optional().default(""),
  duration: z.string().trim().min(2, "Duration is required").max(60),
  score: z.string().trim().max(80).optional().default(""),
  status_badge: z.string().trim().max(60).optional().default(""),
  is_highlighted: z.boolean().default(false),
  display_order: z.number().int().min(0).max(999).default(0),
  is_visible: z.boolean().default(true),
});

export const interestSchema = z.object({
  id: z.string().uuid().optional(),
  title: z.string().trim().min(2, "Title is required").max(100),
  description: z.string().trim().min(5, "Description is required").max(500),
  icon_key: z.string().trim().min(1).max(40).default("sparkles"),
  display_order: z.number().int().min(0).max(999).default(0),
  is_visible: z.boolean().default(true),
});

export const websiteSettingsSchema = z.object({
  site_status: z.enum(["live", "maintenance"]),
  show_phone: z.boolean(),
  show_snapshot: z.boolean(),
  show_focus: z.boolean().default(true),
  show_opportunity_status: z.boolean().default(true),
  show_recruiter_summary: z.boolean().default(true),
  show_about: z.boolean(),
  show_experience: z.boolean(),
  show_projects: z.boolean(),
  show_product_thinking: z.boolean(),
  show_skills: z.boolean(),
  show_education: z.boolean(),
  show_interests: z.boolean(),
  show_articles: z.boolean().default(true),
  show_credentials: z.boolean().default(true),
  show_contact: z.boolean(),
  hero_primary_cta_label: z.string().trim().min(1).max(60),
  hero_secondary_cta_label: z.string().trim().min(1).max(60),
  hero_connect_cta_label: z.string().trim().min(1).max(60),
});

export const reorderSchema = z.object({
  items: z
    .array(
      z.object({
        id: z.string().uuid(),
        display_order: z.number().int().min(0),
      })
    )
    .min(1),
});
