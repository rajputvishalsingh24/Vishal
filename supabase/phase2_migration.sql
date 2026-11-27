-- ============================================================================
-- PHASE 2 MIGRATION: Advanced Portfolio, Case Studies, Insights, Contact Inbox,
-- Analytics, Content History, Optional Modules & Opportunity Status
-- Safe to run on an existing Phase 1 Supabase database (idempotent).
-- ============================================================================

-- 1. Extend profile with CV updated timestamp, current journey & recruiter summary
alter table public.profile
  add column if not exists cv_updated_at timestamptz default now(),
  add column if not exists current_journey_summary text not null default 'MBA Candidate in Product Management at HSB (JKLU) & Part-time Product Owner Intern at Institute of Design, JKLU.',
  add column if not exists recruiter_summary text not null default 'MBA (Product Management) candidate with a Commerce background, hands-on Product Owner Intern experience at JKLU, and four early-stage ideas taken from problem framing to prototype.';

-- 2. Extend website_settings with Phase 2 section visibility toggles
alter table public.website_settings
  add column if not exists show_focus boolean not null default true,
  add column if not exists show_opportunity_status boolean not null default true,
  add column if not exists show_recruiter_summary boolean not null default true,
  add column if not exists show_articles boolean not null default true,
  add column if not exists show_credentials boolean not null default true;

-- 3. Extend projects with 13-part Case Study fields & image gallery
alter table public.projects
  add column if not exists target_users text not null default '',
  add column if not exists problem_research text not null default '',
  add column if not exists product_strategy text not null default '',
  add column if not exists user_journey jsonb not null default '[]'::jsonb,
  add column if not exists mvp_scope text not null default '',
  add column if not exists prioritisation_notes text not null default '',
  add column if not exists gallery_images jsonb not null default '[]'::jsonb,
  add column if not exists challenges_learnings jsonb not null default '[]'::jsonb;

-- 4. Current Focus ("What I'm Focused On")
create table if not exists public.current_focus (
  id uuid primary key default gen_random_uuid(),
  section_title text not null default 'What I''m Focused On',
  subtitle text not null default 'Current priorities across my MBA, product discovery work and prototyping practice.',
  items jsonb not null default '[]'::jsonb,
  is_visible boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 5. Opportunity Status ("Currently Exploring Opportunities")
create table if not exists public.opportunity_status (
  id uuid primary key default gen_random_uuid(),
  is_enabled boolean not null default true,
  headline text not null default 'Currently Exploring Opportunities',
  tagline text not null default 'MBA Product Management | Internship Opportunities | Product & Strategy',
  opportunity_type text not null default '6-Month Product Management Internship',
  preferred_roles text not null default 'Product Management Intern, Product Owner Intern, Product Strategy Intern',
  availability_dates text not null default 'April – September 2027',
  availability_end_date date default '2027-09-30',
  preferred_industries text not null default 'SaaS, B2B Marketplaces, Consumer Tech, FinTech, HealthTech',
  short_description text not null default 'Available for a six-month product management or strategy internship from April to September 2027, contributing across discovery, user journeys, MVP definition and prototyping.',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 6. Articles ("Notes, Ideas & Insights")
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

-- 7. Contact Submissions (Owner-only Inbox)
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

-- 8. Optional Reusable Modules (Certifications, Achievements, Workshops, etc.)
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

-- 9. Content Revisions (History & Restore)
create table if not exists public.content_revisions (
  id uuid primary key default gen_random_uuid(),
  entity_type text not null,
  entity_id text not null,
  entity_label text not null,
  snapshot jsonb not null,
  change_summary text default '',
  created_at timestamptz not null default now()
);

-- 10. Privacy-Conscious Analytics Events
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

-- 11. Admin Dashboard Notifications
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

-- Triggers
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

-- Enable RLS
alter table public.current_focus enable row level security;
alter table public.opportunity_status enable row level security;
alter table public.articles enable row level security;
alter table public.contact_submissions enable row level security;
alter table public.optional_highlights enable row level security;
alter table public.content_revisions enable row level security;
alter table public.analytics_events enable row level security;
alter table public.admin_notifications enable row level security;

-- Public Read Policies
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

-- Public Insert Policies (Contact Form & Privacy-Conscious Analytics)
create policy "Public submit contact form" on public.contact_submissions
  for insert with check (
    length(trim(name)) >= 2
    and length(trim(email)) >= 5
    and length(trim(message)) >= 10
  );

create policy "Public log analytics events" on public.analytics_events
  for insert with check (
    length(trim(path)) >= 1
  );

-- Strict Admin Policies (Owner-only Read/Write/Delete)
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

-- Seed Current Focus & Opportunity Status (Zero fake articles or fake highlights!)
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

-- Enrich the 4 existing projects with 13-part Case Study detail
update public.projects set
  target_users = 'Manufacturers, raw-material suppliers, third-party logistics providers and institutional B2B buyers.',
  problem_research = 'Mapped how each of the four supply-chain participants tracks enquiries, quotes and shipment handoffs across phone calls, spreadsheets and messaging apps.',
  product_strategy = 'Start with a unified request-to-delivery workflow and role-specific dashboards before introducing automated matching or payment settlement.',
  user_journey = '[
    {"step": "01", "actor": "Buyer", "action": "Submits product request with quantity and delivery timeline", "outcome": "Structured RFQ visible in unified workspace"},
    {"step": "02", "actor": "Supplier / Manufacturer", "action": "Reviews request and responds with pricing and lead time", "outcome": "Comparable quote ready for buyer confirmation"},
    {"step": "03", "actor": "Logistics Provider", "action": "Receives dispatch slot and updates transit milestones", "outcome": "Shared live order status across all four roles"}
  ]'::jsonb,
  mvp_scope = 'Core authentication, four role-based dashboards, structured listings and requests, buyer-supplier interaction, order progression and logistics tracking.',
  prioritisation_notes = 'Prioritised shared request visibility and order milestone tracking over complex ERP integrations to keep initial adoption lightweight.',
  challenges_learnings = '[
    "Designing distinct role dashboards without fragmenting the shared order state.",
    "Balancing information density for operations teams against clean onboarding."
  ]'::jsonb
where id = '00000000-0000-0000-0000-000000000101' and target_users = '';

update public.projects set
  target_users = 'Students, early-career graduates and job seekers evaluating role readiness and next learning steps.',
  problem_research = 'Reviewed common job descriptions alongside candidate resumes to see why applicants struggle to translate broad skills into concrete upskilling priorities.',
  product_strategy = 'Focus on transparent skill-gap breakdowns and realistic multi-month roadmaps instead of opaque match percentages.',
  user_journey = '[
    {"step": "01", "actor": "Candidate", "action": "Enters current skills, education, experience and target role", "outcome": "Baseline profile structured for comparison"},
    {"step": "02", "actor": "Mapping Engine", "action": "Compares profile against structured role requirements", "outcome": "Identifies matched capabilities and missing skills"},
    {"step": "03", "actor": "Candidate", "action": "Reviews prioritised gaps and multi-month plan", "outcome": "Actionable sequence of skills to build next"}
  ]'::jsonb,
  mvp_scope = 'Candidate input workflow, target role selector, current fit overview, missing-skill flags and a phased multi-month learning roadmap.',
  prioritisation_notes = 'Focused on clarity of missing-skill explanations and sequencing rather than unvalidated predictive scoring.',
  challenges_learnings = '[
    "Communicating fit assessments responsibly without claiming statistical validation.",
    "Turning long lists of role requirements into a manageable month-by-month roadmap."
  ]'::jsonb
where id = '00000000-0000-0000-0000-000000000102' and target_users = '';

update public.projects set
  target_users = 'Independent small electronics shop owners and store staff managing daily counter sales and stock.',
  problem_research = 'Examined how small retail stores track SKU counts manually and where stock discrepancies arise during busy sales periods.',
  product_strategy = 'Deliver a zero-complexity sales-to-stock loop that updates inventory automatically on every recorded sale.',
  user_journey = '[
    {"step": "01", "actor": "Retailer", "action": "Adds electronics SKUs and opening stock quantities", "outcome": "Searchable live product catalogue"},
    {"step": "02", "actor": "Store Staff", "action": "Records a customer sale in the system", "outcome": "Stock quantity deducts automatically and logs history"},
    {"step": "03", "actor": "Owner", "action": "Checks dashboard for low-stock indicators", "outcome": "Timely restocking decisions before stockouts"}
  ]'::jsonb,
  mvp_scope = 'Product catalogue, SKU details, stock quantity management, sales recording, automatic stock updates, low-stock alerts, history log and basic dashboard.',
  prioritisation_notes = 'Deferred multi-branch accounting and supplier invoicing to keep the core counter-sale and stock workflow fast.',
  challenges_learnings = '[
    "Ensuring every sale record updates stock atomically with a clear audit trail.",
    "Designing an uncluttered interface usable during quick counter checkouts."
  ]'::jsonb
where id = '00000000-0000-0000-0000-000000000103' and target_users = '';

update public.projects set
  target_users = 'Caregivers, families and support collaborators seeking structured, accessible everyday support workflows.',
  problem_research = 'Participated in team discovery and user-centric ideation sessions to map daily friction points and structure empathetic user needs.',
  product_strategy = 'Prioritise calm, low-friction interaction flows and clear visual hierarchy in the initial concept-to-prototype experience.',
  user_journey = '[
    {"step": "01", "actor": "Team & Caregiver", "action": "Identifies everyday routine and communication needs", "outcome": "Focused problem statement"},
    {"step": "02", "actor": "Product Workflow", "action": "Structures supportive guided interactions", "outcome": "Clear initial prototype flow"},
    {"step": "03", "actor": "User Experience", "action": "Evaluates clarity and usability in concept review", "outcome": "Iterative refinements to flow and tone"}
  ]'::jsonb,
  mvp_scope = 'Core structured workflow and initial user-centric prototype screens shaped through collaborative ideation.',
  prioritisation_notes = 'Focused on clear navigation, empathetic language and non-overwhelming visual structure.',
  challenges_learnings = '[
    "Translating sensitive, human-centred needs into structured product requirements without over-engineering.",
    "Collaborating across perspectives while maintaining strict accuracy around non-clinical boundaries."
  ]'::jsonb
where id = '00000000-0000-0000-0000-000000000104' and target_users = '';
