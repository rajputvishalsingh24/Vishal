-- ============================================================================
-- Vishal Kumar Singh Portfolio & Private Admin Dashboard
-- Complete Supabase PostgreSQL Schema, RLS Policies, Storage & Seed Data
-- ============================================================================

-- Enable UUID generation
create extension if not exists "pgcrypto";

-- ----------------------------------------------------------------------------
-- Helper Functions
-- ----------------------------------------------------------------------------

-- Automatically update updated_at timestamps
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- Strict owner-only authorization check (must match ADMIN_EMAIL)
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select
    auth.role() = 'authenticated'
    and lower(coalesce(auth.jwt() ->> 'email', '')) = '2026mbapm038@hsb.edu.in';
$$;

-- ----------------------------------------------------------------------------
-- Tables
-- ----------------------------------------------------------------------------

-- 1. Profile (single-row public identity)
create table if not exists public.profile (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  monogram text not null default 'VS',
  professional_title text not null,
  institution text not null,
  intro_label text not null default 'HELLO, I''M',
  hero_headline text not null,
  hero_description text not null,
  email text not null,
  location text not null default 'India',
  linkedin_url text not null,
  github_url text not null,
  profile_image_url text,
  cv_url text,
  cv_filename text,
  hero_badges jsonb not null default '[]'::jsonb,
  snapshot_items jsonb not null default '[]'::jsonb,
  is_published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Private / Conditional Contact Details (enforces phone visibility at DB level)
create table if not exists public.contact_details (
  id uuid primary key default gen_random_uuid(),
  phone text not null default '+91 95693 03799',
  contact_heading text not null default 'Have an Interesting Idea or Opportunity?',
  contact_subheading text not null default 'I''m always interested in connecting with people, learning from new perspectives and exploring opportunities around product management, business and technology.',
  footer_tagline text not null default 'Designed with curiosity and a product mindset.',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3. About Me
create table if not exists public.about (
  id uuid primary key default gen_random_uuid(),
  section_title text not null default 'A Little About Me',
  paragraphs jsonb not null default '[]'::jsonb,
  drives_title text not null default 'What Drives My Thinking',
  drives_items jsonb not null default '[]'::jsonb,
  is_published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 4. Experiences
create table if not exists public.experiences (
  id uuid primary key default gen_random_uuid(),
  organization text not null,
  role text not null,
  duration text not null,
  location text default '',
  description text not null,
  responsibilities jsonb not null default '[]'::jsonb,
  logo_url text,
  display_order integer not null default 0,
  is_visible boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 5. Projects
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  category text not null,
  status text not null check (status in ('Concept', 'Prototype', 'MVP', 'Prototype / MVP', 'Concept to Prototype')),
  short_description text not null,
  overview text not null,
  problem_statement text not null default '',
  proposed_solution text not null default '',
  my_contribution jsonb not null default '[]'::jsonb,
  mvp_features jsonb not null default '[]'::jsonb,
  key_outputs jsonb not null default '[]'::jsonb,
  disclaimer text default '',
  image_url text,
  live_url text,
  repo_url text,
  is_featured boolean not null default true,
  is_visible boolean not null default true,
  display_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 6. Skills
create table if not exists public.skills (
  id uuid primary key default gen_random_uuid(),
  category text not null,
  icon_name text not null default 'Layers',
  items jsonb not null default '[]'::jsonb,
  note text default '',
  display_order integer not null default 0,
  is_visible boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 7. Education
create table if not exists public.education (
  id uuid primary key default gen_random_uuid(),
  degree text not null,
  institution text not null,
  university text default '',
  duration text not null,
  score text default '',
  status_badge text default '',
  is_highlighted boolean not null default false,
  display_order integer not null default 0,
  is_visible boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 8. Personal Interests (Beyond Work)
create table if not exists public.interests (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null,
  icon_key text not null default 'sparkles',
  display_order integer not null default 0,
  is_visible boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 9. Website Settings
create table if not exists public.website_settings (
  id uuid primary key default gen_random_uuid(),
  site_status text not null default 'live' check (site_status in ('live', 'maintenance')),
  show_phone boolean not null default false,
  show_snapshot boolean not null default true,
  show_about boolean not null default true,
  show_experience boolean not null default true,
  show_projects boolean not null default true,
  show_product_thinking boolean not null default true,
  show_skills boolean not null default true,
  show_education boolean not null default true,
  show_interests boolean not null default true,
  show_contact boolean not null default true,
  hero_primary_cta_label text not null default 'Explore My Work',
  hero_secondary_cta_label text not null default 'Download My CV',
  hero_connect_cta_label text not null default 'Let''s Connect',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 10. Media Assets
create table if not exists public.media_assets (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text not null check (category in ('profile', 'project', 'logo', 'certificate', 'cv', 'other')),
  storage_path text not null,
  public_url text not null,
  mime_type text not null,
  size_bytes bigint not null default 0,
  alt_text text default '',
  is_public boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- Updated-at Triggers
-- ----------------------------------------------------------------------------

drop trigger if exists trg_profile_updated_at on public.profile;
create trigger trg_profile_updated_at before update on public.profile
  for each row execute function public.set_updated_at();

drop trigger if exists trg_contact_details_updated_at on public.contact_details;
create trigger trg_contact_details_updated_at before update on public.contact_details
  for each row execute function public.set_updated_at();

drop trigger if exists trg_about_updated_at on public.about;
create trigger trg_about_updated_at before update on public.about
  for each row execute function public.set_updated_at();

drop trigger if exists trg_experiences_updated_at on public.experiences;
create trigger trg_experiences_updated_at before update on public.experiences
  for each row execute function public.set_updated_at();

drop trigger if exists trg_projects_updated_at on public.projects;
create trigger trg_projects_updated_at before update on public.projects
  for each row execute function public.set_updated_at();

drop trigger if exists trg_skills_updated_at on public.skills;
create trigger trg_skills_updated_at before update on public.skills
  for each row execute function public.set_updated_at();

drop trigger if exists trg_education_updated_at on public.education;
create trigger trg_education_updated_at before update on public.education
  for each row execute function public.set_updated_at();

drop trigger if exists trg_interests_updated_at on public.interests;
create trigger trg_interests_updated_at before update on public.interests
  for each row execute function public.set_updated_at();

drop trigger if exists trg_website_settings_updated_at on public.website_settings;
create trigger trg_website_settings_updated_at before update on public.website_settings
  for each row execute function public.set_updated_at();

drop trigger if exists trg_media_assets_updated_at on public.media_assets;
create trigger trg_media_assets_updated_at before update on public.media_assets
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- Row Level Security (RLS)
-- ----------------------------------------------------------------------------

alter table public.profile enable row level security;
alter table public.contact_details enable row level security;
alter table public.about enable row level security;
alter table public.experiences enable row level security;
alter table public.projects enable row level security;
alter table public.skills enable row level security;
alter table public.education enable row level security;
alter table public.interests enable row level security;
alter table public.website_settings enable row level security;
alter table public.media_assets enable row level security;

-- Public Read Policies (Published / Visible Content Only)
create policy "Public read published profile" on public.profile
  for select using (is_published = true or public.is_admin());

create policy "Public read contact details when allowed" on public.contact_details
  for select using (
    public.is_admin()
    or exists (select 1 from public.website_settings ws where ws.show_phone = true)
  );

create policy "Public read published about" on public.about
  for select using (is_published = true or public.is_admin());

create policy "Public read visible experiences" on public.experiences
  for select using (is_visible = true or public.is_admin());

create policy "Public read visible projects" on public.projects
  for select using (is_visible = true or public.is_admin());

create policy "Public read visible skills" on public.skills
  for select using (is_visible = true or public.is_admin());

create policy "Public read visible education" on public.education
  for select using (is_visible = true or public.is_admin());

create policy "Public read visible interests" on public.interests
  for select using (is_visible = true or public.is_admin());

create policy "Public read website settings" on public.website_settings
  for select using (true);

create policy "Public read public media assets" on public.media_assets
  for select using (is_public = true or public.is_admin());

-- Admin-only Write Policies (INSERT, UPDATE, DELETE)
create policy "Admin manage profile" on public.profile
  for all using (public.is_admin()) with check (public.is_admin());

create policy "Admin manage contact_details" on public.contact_details
  for all using (public.is_admin()) with check (public.is_admin());

create policy "Admin manage about" on public.about
  for all using (public.is_admin()) with check (public.is_admin());

create policy "Admin manage experiences" on public.experiences
  for all using (public.is_admin()) with check (public.is_admin());

create policy "Admin manage projects" on public.projects
  for all using (public.is_admin()) with check (public.is_admin());

create policy "Admin manage skills" on public.skills
  for all using (public.is_admin()) with check (public.is_admin());

create policy "Admin manage education" on public.education
  for all using (public.is_admin()) with check (public.is_admin());

create policy "Admin manage interests" on public.interests
  for all using (public.is_admin()) with check (public.is_admin());

create policy "Admin manage website_settings" on public.website_settings
  for all using (public.is_admin()) with check (public.is_admin());

create policy "Admin manage media_assets" on public.media_assets
  for all using (public.is_admin()) with check (public.is_admin());

-- ----------------------------------------------------------------------------
-- Supabase Storage Bucket & Policies
-- ----------------------------------------------------------------------------

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'portfolio-media',
  'portfolio-media',
  true,
  10485760, -- 10 MB
  array['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml', 'application/pdf']
)
on conflict (id) do nothing;

-- Public read for portfolio-media
create policy "Public read portfolio media"
  on storage.objects for select
  using (bucket_id = 'portfolio-media');

-- Admin-only upload/update/delete for portfolio-media
create policy "Admin insert portfolio media"
  on storage.objects for insert
  with check (bucket_id = 'portfolio-media' and public.is_admin());

create policy "Admin update portfolio media"
  on storage.objects for update
  using (bucket_id = 'portfolio-media' and public.is_admin())
  with check (bucket_id = 'portfolio-media' and public.is_admin());

create policy "Admin delete portfolio media"
  on storage.objects for delete
  using (bucket_id = 'portfolio-media' and public.is_admin());

-- ----------------------------------------------------------------------------
-- Initial Seed Data (Idempotent)
-- ----------------------------------------------------------------------------

insert into public.profile (
  id,
  full_name,
  monogram,
  professional_title,
  institution,
  intro_label,
  hero_headline,
  hero_description,
  email,
  location,
  linkedin_url,
  github_url,
  profile_image_url,
  cv_url,
  cv_filename,
  hero_badges,
  snapshot_items
)
values (
  '00000000-0000-0000-0000-000000000001',
  'Vishal Kumar Singh',
  'VS',
  'MBA Candidate | Product Management',
  'Hari Shankar Singhania School of Business (HSB), JK Lakshmipat University',
  'HELLO, I''M',
  'Turning Problems into Product Experiences.',
  'I am an MBA candidate in Product Management at Hari Shankar Singhania School of Business, with a background in Commerce and a growing interest in building meaningful products. I enjoy understanding user problems, structuring ideas, defining MVPs and turning early-stage concepts into working prototypes.',
  '2026MBAPM038@HSB.edu.in',
  'India',
  'https://www.linkedin.com/in/vishalkumarsingh-hsb',
  'https://github.com/rajputvishalsingh24',
  '/images/vishal-profile.jpeg',
  '/api/cv',
  'Vishal_Kumar_Singh_CV.pdf',
  '[
    "MBA 2026–2028",
    "Product Management",
    "Product Owner Intern – JKLU",
    "4 Ideas Taken from Problem Statement to Prototype"
  ]'::jsonb,
  '[
    {
      "title": "Product Thinking",
      "description": "Framing ambiguous user problems, mapping journeys and scoping focused MVPs.",
      "icon": "Compass"
    },
    {
      "title": "Problem Solving",
      "description": "Breaking complex multi-stakeholder workflows into clear, testable product steps.",
      "icon": "Puzzle"
    },
    {
      "title": "Business Understanding",
      "description": "Grounded in Commerce and financial analysis to align user value with business viability.",
      "icon": "TrendingUp"
    },
    {
      "title": "Prototyping & Execution",
      "description": "Translating early product concepts into interactive prototypes using AI-assisted tools.",
      "icon": "Layers"
    }
  ]'::jsonb
)
on conflict (id) do nothing;

insert into public.contact_details (
  id,
  phone,
  contact_heading,
  contact_subheading,
  footer_tagline
)
values (
  '00000000-0000-0000-0000-000000000002',
  '+91 95693 03799',
  'Have an Interesting Idea or Opportunity?',
  'I''m always interested in connecting with people, learning from new perspectives and exploring opportunities around product management, business and technology.',
  'Designed with curiosity and a product mindset.'
)
on conflict (id) do nothing;

insert into public.website_settings (
  id,
  site_status,
  show_phone
)
values (
  '00000000-0000-0000-0000-000000000003',
  'live',
  false
)
on conflict (id) do nothing;

insert into public.about (
  id,
  section_title,
  paragraphs,
  drives_title,
  drives_items
)
values (
  '00000000-0000-0000-0000-000000000004',
  'A Little About Me',
  '[
    "I am currently pursuing an MBA in Product Management at Hari Shankar Singhania School of Business, JK Lakshmipat University. With an academic foundation in Commerce, I am interested in understanding how businesses operate, how users experience products and how technology can solve practical problems.",
    "My interest in product management comes from the process of taking an ambiguous problem, understanding the people affected by it, structuring a possible solution and gradually turning that solution into a product experience.",
    "I have worked on different early-stage product concepts, including a B2B supply-chain marketplace, a skill-to-job fit and career roadmap tool, a retail inventory management system and an autism-support product idea.",
    "I enjoy combining business understanding, structured thinking, research and AI-assisted prototyping to explore practical solutions."
  ]'::jsonb,
  'What Drives My Thinking',
  '[
    "Understanding real-world problems.",
    "Learning how businesses create value.",
    "Exploring technology-driven solutions.",
    "Converting ideas into practical product experiences.",
    "Continuously learning and improving."
  ]'::jsonb
)
on conflict (id) do nothing;

insert into public.experiences (
  id,
  organization,
  role,
  duration,
  location,
  description,
  responsibilities,
  display_order,
  is_visible
)
values (
  '00000000-0000-0000-0000-000000000010',
  'Institute of Design, JKLU',
  'Product Owner Intern (Part-time)',
  'Present',
  'Jaipur, India',
  'Working on two product initiatives at the Institute of Design, JKLU, taking them from the ideation stage towards market-ready products.',
  '[
    "Contributing to product initiatives from early-stage ideation.",
    "Working on a hospital-focused project to address user and business problems.",
    "Working on a design-related project to identify problems and develop potential solutions.",
    "Supporting the development of product concepts with a focus on user needs and practical implementation."
  ]'::jsonb,
  1,
  true
)
on conflict (id) do nothing;

insert into public.projects (
  id,
  slug,
  name,
  category,
  status,
  short_description,
  overview,
  problem_statement,
  proposed_solution,
  my_contribution,
  mvp_features,
  key_outputs,
  disclaimer,
  is_featured,
  is_visible,
  display_order
)
values
(
  '00000000-0000-0000-0000-000000000101',
  'b2b-supply-chain-marketplace',
  'B2B Supply Chain Marketplace',
  'Product Strategy | B2B Marketplace | Supply Chain',
  'Prototype / MVP',
  'A unified four-stakeholder digital platform concept connecting manufacturers, suppliers, logistics providers and buyers.',
  'A B2B supply-chain marketplace concept designed to connect manufacturers, suppliers, logistics providers and buyers through a unified digital platform.',
  'Four stakeholders coordinate through fragmented channels, without a shared view of requests and order status.',
  'Designed a four-stakeholder platform concept that brings different participants into one request-to-delivery workflow.',
  '[
    "Mapped stakeholder personas.",
    "Designed user journeys.",
    "Structured information architecture.",
    "Defined a unified workflow.",
    "Identified key MVP features."
  ]'::jsonb,
  '[
    "Login and authentication.",
    "Role-based dashboards.",
    "Product listings and requests.",
    "Buyer-supplier interaction.",
    "Order workflow.",
    "Logistics status tracking.",
    "Notifications."
  ]'::jsonb,
  '[]'::jsonb,
  'Early-stage prototype / MVP concept built to explore multi-stakeholder B2B coordination workflows.',
  true,
  true,
  1
),
(
  '00000000-0000-0000-0000-000000000102',
  'skill-to-job-fit-career-roadmap-tool',
  'Skill-to-Job Fit and Career Roadmap Tool',
  'Career Intelligence | Product Discovery | AI-Assisted Product Concept',
  'Prototype / MVP',
  'A career-intelligence concept that maps candidate profiles against target role requirements to flag skill gaps and prioritise learning.',
  'A career-intelligence product concept designed to help candidates understand the gap between their current skills and target job requirements.',
  'Candidates often struggle to understand how their skills compare with role requirements and what they should learn next.',
  'A product concept that takes a candidate''s skills, education, experience and target role, maps them against role requirements and identifies potential skill gaps.',
  '[
    "Framed the career-intelligence problem and target user workflow.",
    "Structured candidate profile inputs (skills, education, experience and target role).",
    "Defined the role-mapping logic and prioritised multi-month roadmap output."
  ]'::jsonb,
  '[]'::jsonb,
  '[
    "Current role-fit assessment.",
    "Identification of missing skills.",
    "Prioritised learning recommendations.",
    "Multi-month learning roadmap."
  ]'::jsonb,
  'Note: Fit scoring is a model-based prototype concept and is not statistically validated.',
  true,
  true,
  2
),
(
  '00000000-0000-0000-0000-000000000103',
  'electronics-retail-inventory-sales-management',
  'Electronics Retail Inventory and Sales Management',
  'Retail Technology | Inventory Management | MVP Definition',
  'Prototype / MVP',
  'A practical retail inventory and sales system MVP designed to give small electronics retailers real-time stock visibility.',
  'A retail inventory management concept designed for small electronics retailers.',
  'Small retailers need to sell products while maintaining visibility of available stock and recording sales accurately.',
  'A basic digital system that connects sales records with inventory information.',
  '[
    "Defined the core retailer workflow connecting point-of-sale entries to stock levels.",
    "Prioritised essential MVP features for low-friction daily retail operations."
  ]'::jsonb,
  '[
    "Product catalogue.",
    "Product details.",
    "Stock quantity management.",
    "Sales recording.",
    "Automatic inventory updates.",
    "Low-stock indicators.",
    "Inventory history.",
    "Basic dashboard."
  ]'::jsonb,
  '[]'::jsonb,
  'Prototype / MVP concept focused on practical retail inventory and sales synchronisation.',
  true,
  true,
  3
),
(
  '00000000-0000-0000-0000-000000000104',
  'autism-support-product-idea',
  'Autism-Support Product Idea',
  'User-Centric Design | Problem Solving | Product Ideation',
  'Concept to Prototype',
  'A user-centric ideation initiative taking an autism-support product concept from problem framing toward an initial prototype experience.',
  'Contributed to taking an autism-support product idea from concept towards prototype.',
  'Navigating early-stage support needs requires structured, empathetic workflows tailored around real user experiences.',
  'Explored a structured solution workflow and initial product experience grounded in user-centric ideation and team collaboration.',
  '[
    "Structured the problem.",
    "Explored the solution workflow.",
    "Contributed to the initial product experience.",
    "Worked through user-centric ideation.",
    "Collaborated with the team during the concept-to-prototype process."
  ]'::jsonb,
  '[]'::jsonb,
  '[]'::jsonb,
  'Concept-to-prototype exploration; no medical, clinical or efficacy claims are made.',
  true,
  true,
  4
)
on conflict (id) do nothing;

insert into public.skills (id, category, icon_name, items, note, display_order, is_visible)
values
(
  '00000000-0000-0000-0000-000000000201',
  'Product Management',
  'Compass',
  '["Product Discovery", "Problem Framing", "Product Strategy", "MVP Definition", "User Journey Mapping", "Prioritisation", "Product Roadmapping", "Market Analysis"]'::jsonb,
  '',
  1,
  true
),
(
  '00000000-0000-0000-0000-000000000202',
  'Analytics',
  'BarChart3',
  '["Data Analysis", "Data Interpretation", "Reporting", "Financial Analysis"]'::jsonb,
  '',
  2,
  true
),
(
  '00000000-0000-0000-0000-000000000203',
  'Execution',
  'Zap',
  '["Prototyping", "Agile Fundamentals", "Problem Solving", "Cross-Functional Collaboration", "Stakeholder Management"]'::jsonb,
  '',
  3,
  true
),
(
  '00000000-0000-0000-0000-000000000204',
  'Communication',
  'MessageSquare',
  '["Business Communication", "Presentation", "Storytelling", "Creative Writing"]'::jsonb,
  '',
  4,
  true
),
(
  '00000000-0000-0000-0000-000000000205',
  'AI & Product Building',
  'Sparkles',
  '["Lovable", "Replit", "Vercel", "Prompt Engineering", "AI-Assisted Research", "Ideation and Prototyping", "No-Code / Low-Code Development"]'::jsonb,
  '',
  5,
  true
),
(
  '00000000-0000-0000-0000-000000000206',
  'Business Tools',
  'Briefcase',
  '["Microsoft Excel", "Microsoft PowerPoint", "Microsoft Word"]'::jsonb,
  'Excel formulas, data organisation and reporting.',
  6,
  true
)
on conflict (id) do nothing;

insert into public.education (id, degree, institution, university, duration, score, status_badge, is_highlighted, display_order, is_visible)
values
(
  '00000000-0000-0000-0000-000000000301',
  'MBA – Product Management',
  'Hari Shankar Singhania School of Business',
  'JK Lakshmipat University',
  '2026–2028',
  '',
  'Currently Pursuing',
  true,
  1,
  true
),
(
  '00000000-0000-0000-0000-000000000302',
  'Bachelor of Commerce (B.Com)',
  'Mahatma Gandhi Kashi Vidyapith',
  '',
  '2022–2025',
  'CGPA: 7.2',
  'Completed',
  false,
  2,
  true
),
(
  '00000000-0000-0000-0000-000000000303',
  'Class XII',
  'St. Mary''s School',
  '',
  '2022',
  '63.2%',
  'Completed',
  false,
  3,
  true
),
(
  '00000000-0000-0000-0000-000000000304',
  'Class X',
  'St. Mary''s School',
  '',
  '2020',
  '67.5%',
  'Completed',
  false,
  4,
  true
)
on conflict (id) do nothing;

insert into public.interests (id, title, description, icon_key, display_order, is_visible)
values
(
  '00000000-0000-0000-0000-000000000401',
  'Cricket',
  'Team play builds collaboration and calm decision-making under pressure.',
  'cricket',
  1,
  true
),
(
  '00000000-0000-0000-0000-000000000402',
  'Formula 1',
  'Race strategy and data-led pit calls sharpen how I think about trade-offs, risk and prioritisation.',
  'formula1',
  2,
  true
),
(
  '00000000-0000-0000-0000-000000000403',
  'Writing',
  'Creative writing helps me develop clarity and storytelling skills, allowing me to turn complex ideas into simple and meaningful communication.',
  'writing',
  3,
  true
)
on conflict (id) do nothing;

-- ============================================================================
-- Phase 2 Schema Extensions (Case Studies, Focus, Opportunity Status, Articles,
-- Contact Inbox, Optional Modules, Revisions, Analytics, Notifications)
-- ============================================================================

alter table public.profile
  add column if not exists cv_updated_at timestamptz default now(),
  add column if not exists current_journey_summary text not null default 'MBA Candidate in Product Management at HSB (JKLU) & Part-time Product Owner Intern at Institute of Design, JKLU.',
  add column if not exists recruiter_summary text not null default 'MBA (Product Management) candidate with a Commerce background, hands-on Product Owner Intern experience at JKLU, and four early-stage ideas taken from problem framing to prototype.';

alter table public.website_settings
  add column if not exists show_focus boolean not null default true,
  add column if not exists show_opportunity_status boolean not null default true,
  add column if not exists show_recruiter_summary boolean not null default true,
  add column if not exists show_articles boolean not null default true,
  add column if not exists show_credentials boolean not null default true;

alter table public.projects
  add column if not exists target_users text not null default '',
  add column if not exists problem_research text not null default '',
  add column if not exists product_strategy text not null default '',
  add column if not exists user_journey jsonb not null default '[]'::jsonb,
  add column if not exists mvp_scope text not null default '',
  add column if not exists prioritisation_notes text not null default '',
  add column if not exists gallery_images jsonb not null default '[]'::jsonb,
  add column if not exists challenges_learnings jsonb not null default '[]'::jsonb;

create table if not exists public.current_focus (
  id uuid primary key default gen_random_uuid(),
  section_title text not null default 'What I''m Focused On',
  subtitle text not null default 'Current priorities across my MBA, product discovery work and prototyping practice.',
  items jsonb not null default '[]'::jsonb,
  is_visible boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.opportunity_status (
  id uuid primary key default gen_random_uuid(),
  is_enabled boolean not null default true,
  headline text not null default 'Currently Exploring Opportunities',
  tagline text not null default 'MBA Product Management | Internship Opportunities | Product & Strategy',
  opportunity_type text not null default '6-Month Internship',
  preferred_roles text not null default 'Product Management Intern, Product Owner Intern, Product Strategy Intern',
  availability_dates text not null default 'April – September 2027',
  availability_end_date date default '2027-09-30',
  preferred_industries text not null default 'SaaS, B2B Marketplaces, Consumer Technology, FinTech, HealthTech',
  short_description text not null default 'Available for a six-month internship from April to September 2027, supporting product discovery, user research, MVP scoping and iterative prototyping.',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.articles (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  excerpt text not null default '',
  content text not null default '',
  cover_image_url text,
  category text not null default 'Product Management',
  tags jsonb not null default '[]'::jsonb,
  status text not null default 'draft' check (status in ('draft', 'published')),
  published_at timestamptz,
  reading_time_minutes integer not null default 3,
  is_featured boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.contact_submissions (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  organisation text default '',
  purpose text not null,
  message text not null,
  status text not null default 'unread' check (status in ('unread', 'read', 'archived')),
  ip_hash text default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.optional_highlights (
  id uuid primary key default gen_random_uuid(),
  module_type text not null check (module_type in (
    'certification',
    'achievement',
    'workshop',
    'case_competition',
    'volunteering',
    'recommendation',
    'professional_activity'
  )),
  title text not null,
  issuer_or_org text not null default '',
  date_label text not null default '',
  description text not null default '',
  credential_url text,
  image_url text,
  display_order integer not null default 0,
  is_visible boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.content_revisions (
  id uuid primary key default gen_random_uuid(),
  entity_type text not null,
  entity_id text not null,
  entity_label text not null,
  snapshot jsonb not null,
  change_summary text default '',
  created_at timestamptz not null default now()
);

create table if not exists public.analytics_events (
  id uuid primary key default gen_random_uuid(),
  event_type text not null check (event_type in (
    'page_view',
    'project_view',
    'article_view',
    'cv_download',
    'contact_submit'
  )),
  path text not null,
  entity_slug text default '',
  referrer_host text default 'direct',
  visitor_hash text default '',
  created_at timestamptz not null default now()
);

create table if not exists public.admin_notifications (
  id uuid primary key default gen_random_uuid(),
  type text not null check (type in (
    'content_saved',
    'contact_received',
    'project_published',
    'cv_replaced'
  )),
  title text not null,
  message text not null,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

drop trigger if exists trg_current_focus_updated_at on public.current_focus;
create trigger trg_current_focus_updated_at before update on public.current_focus
  for each row execute function public.set_updated_at();

drop trigger if exists trg_opportunity_status_updated_at on public.opportunity_status;
create trigger trg_opportunity_status_updated_at before update on public.opportunity_status
  for each row execute function public.set_updated_at();

drop trigger if exists trg_articles_updated_at on public.articles;
create trigger trg_articles_updated_at before update on public.articles
  for each row execute function public.set_updated_at();

drop trigger if exists trg_contact_submissions_updated_at on public.contact_submissions;
create trigger trg_contact_submissions_updated_at before update on public.contact_submissions
  for each row execute function public.set_updated_at();

drop trigger if exists trg_optional_highlights_updated_at on public.optional_highlights;
create trigger trg_optional_highlights_updated_at before update on public.optional_highlights
  for each row execute function public.set_updated_at();

alter table public.current_focus enable row level security;
alter table public.opportunity_status enable row level security;
alter table public.articles enable row level security;
alter table public.contact_submissions enable row level security;
alter table public.optional_highlights enable row level security;
alter table public.content_revisions enable row level security;
alter table public.analytics_events enable row level security;
alter table public.admin_notifications enable row level security;

create policy "Public read visible current_focus" on public.current_focus
  for select using (is_visible = true or public.is_admin());

create policy "Public read active opportunity_status" on public.opportunity_status
  for select using (
    public.is_admin()
    or (
      is_enabled = true
      and (availability_end_date is null or availability_end_date >= current_date)
    )
  );

create policy "Public read published articles" on public.articles
  for select using (status = 'published' or public.is_admin());

create policy "Public read visible optional_highlights" on public.optional_highlights
  for select using (is_visible = true or public.is_admin());

create policy "Public submit contact form" on public.contact_submissions
  for insert with check (
    length(trim(name)) >= 2
    and length(trim(email)) >= 5
    and length(trim(message)) >= 10
  );

create policy "Public log analytics events" on public.analytics_events
  for insert with check (length(trim(path)) >= 1);

create policy "Admin manage current_focus" on public.current_focus
  for all using (public.is_admin()) with check (public.is_admin());

create policy "Admin manage opportunity_status" on public.opportunity_status
  for all using (public.is_admin()) with check (public.is_admin());

create policy "Admin manage articles" on public.articles
  for all using (public.is_admin()) with check (public.is_admin());

create policy "Admin read and manage contact_submissions" on public.contact_submissions
  for select using (public.is_admin());
create policy "Admin update contact_submissions" on public.contact_submissions
  for update using (public.is_admin()) with check (public.is_admin());
create policy "Admin delete contact_submissions" on public.contact_submissions
  for delete using (public.is_admin());

create policy "Admin manage optional_highlights" on public.optional_highlights
  for all using (public.is_admin()) with check (public.is_admin());

create policy "Admin manage content_revisions" on public.content_revisions
  for all using (public.is_admin()) with check (public.is_admin());

create policy "Admin read and delete analytics_events" on public.analytics_events
  for select using (public.is_admin());
create policy "Admin delete analytics_events" on public.analytics_events
  for delete using (public.is_admin());

create policy "Admin manage admin_notifications" on public.admin_notifications
  for all using (public.is_admin()) with check (public.is_admin());

insert into public.current_focus (id, section_title, subtitle, items, is_visible)
values (
  '00000000-0000-0000-0000-000000000005',
  'What I''m Focused On',
  'Current priorities across my MBA, product discovery work and prototyping practice.',
  '[
    "Currently pursuing MBA in Product Management.",
    "Exploring product strategy and product discovery.",
    "Building and improving product prototypes.",
    "Learning about business strategy, analytics and technology.",
    "Exploring opportunities to work on real-world product challenges."
  ]'::jsonb,
  true
)
on conflict (id) do nothing;

insert into public.opportunity_status (
  id,
  is_enabled,
  headline,
  tagline,
  opportunity_type,
  preferred_roles,
  availability_dates,
  availability_end_date,
  preferred_industries,
  short_description
)
values (
  '00000000-0000-0000-0000-000000000006',
  true,
  'Currently Exploring Opportunities',
  'MBA Product Management | Internship Opportunities | Product & Strategy',
  '6-Month Internship',
  'Product Management Intern, Product Owner Intern, Product Strategy Intern',
  'April – September 2027',
  '2027-09-30',
  'SaaS, B2B Marketplaces, Consumer Technology, FinTech, HealthTech',
  'Available for a six-month internship from April to September 2027, supporting product discovery, user research, MVP scoping and iterative prototyping.'
)
on conflict (id) do nothing;
