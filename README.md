# Vishal Kumar Singh — Personal Portfolio & Private Admin Dashboard

A production-ready, full-stack personal portfolio and private content management system built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, **Framer Motion**, and **Supabase** (PostgreSQL, Auth, Storage, and Row Level Security).

---

## Architecture Overview

- **Public Portfolio (`/`, `/projects/[slug]`, `/insights`, `/insights/[slug]`)**:
  - Editorial, minimal design inspired by Linear, Stripe, Apple, and Notion with light/dark mode support, reduced-motion support, and mobile-first ergonomics.
  - Recruiter Snapshot quick-brief, Opportunity & Internship Status card (with automatic date expiration), "What I'm Focused On", 13-part Project Case Studies with Prototype Galleries, Optional Reusable Highlights (hidden when empty), and Notes, Ideas & Insights (hidden until first published article).
  - Direct Contact Form with server-side Zod validation, honeypot spam protection, rate limiting, and owner-only inbox storage.
  - Share Portfolio modal with LinkedIn/WhatsApp share links, copy URL, and downloadable PNG QR code.
  - Strictly read-only for visitors; phone number visibility is disabled by default and enforced both in PostgreSQL RLS (`contact_details`) and server-side queries.
  - Dynamic CV download (`/api/cv`) serves your latest uploaded PDF from Supabase Storage (with updated timestamp), or generates a clean live PDF directly from your portfolio database if no custom PDF is uploaded yet.
  - SEO & LinkedIn Open Graph ready (`/opengraph-image`, `/icon.svg`, `/sitemap.xml`, `/robots.txt`).
- **Private Admin Dashboard (`/admin`, `/admin/login`)**:
  - Owner-only access restricted to `ADMIN_EMAIL` (`2026MBAPM038@HSB.edu.in`).
  - No public sign-up flow.
  - Multi-layer security: Request proxy (`src/proxy.ts`), Server Component session verification, API route guard (`requireAdminApi()`), and PostgreSQL Row Level Security (`public.is_admin()`).
  - Full SaaS CMS for Profile & Journey, Current Focus, Opportunity Status, About Me, Experience, 13-part Case Studies & Screenshot Galleries, Rich-Text Articles (Draft/Publish), Optional Modules, Skills, Education, Interests, Contact Inbox, Media Library, Resume/CV PDF replacement, Privacy-Conscious Analytics, Content Revision History & Restore, JSON/ZIP Backup Export, Dashboard Notifications, and Website Visibility Settings.

---

## 1. Local Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Create your environment file from the template:
   ```bash
   cp .env.example .env.local
   ```
   Fill in your Supabase credentials in `.env.local`:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
   ADMIN_EMAIL=2026MBAPM038@HSB.edu.in
   NEXT_PUBLIC_SITE_URL=http://localhost:3000
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) for the public portfolio and [http://localhost:3000/admin](http://localhost:3000/admin) for the private dashboard.

---

## 2. Supabase Database, Auth & Storage Setup

1. Create a new project at [supabase.com](https://supabase.com).
2. Open the **SQL Editor** in your Supabase Dashboard and execute [`supabase/schema.sql`](./supabase/schema.sql) for a fresh setup (or [`supabase/phase2_migration.sql`](./supabase/phase2_migration.sql) if upgrading an existing Phase 1 database).
   - This creates all tables, `updated_at` triggers, the `public.is_admin()` security function, strict Row Level Security (RLS) policies, the `portfolio-media` storage bucket + policies, and seeds your initial portfolio data.
3. **Create your Owner Auth Account**:
   - Go to **Authentication → Users → Add user → Create new user**.
   - Email: `2026MBAPM038@HSB.edu.in`
   - Password: choose a strong password (and mark **Auto Confirm User**).
4. **Disable Public Sign-ups in Supabase**:
   - Go to **Authentication → Sign In / Providers → Email** (or Auth Settings) and toggle **Allow new users to sign up** to **OFF** so no external visitor can create an account.
5. **Configure Redirect URLs (for Magic Link sign-in)**:
   - Go to **Authentication → URL Configuration**.
   - Add `http://localhost:3000/auth/callback` and your production domain `https://your-domain.vercel.app/auth/callback` to **Redirect URLs**.
6. Copy your **Project URL** and **Anon Key** from **Project Settings → API** into `.env.local` (and later into Vercel).

---

## 3. Deploying to Vercel

1. Push your repository to GitHub.
2. Import the repository in [vercel.com](https://vercel.com).
3. Add the following **Environment Variables** in Vercel Project Settings:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `ADMIN_EMAIL` (`2026MBAPM038@HSB.edu.in`)
   - `NEXT_PUBLIC_SITE_URL` (your deployed Vercel URL, e.g. `https://vishalkumarsingh.vercel.app`)
4. Deploy!
5. After deployment, test sharing your URL on LinkedIn Post Inspector to verify the Open Graph title, description, and preview card.

---

## Verification Scripts

```bash
npm run typecheck
npm run lint
npm run build
```
