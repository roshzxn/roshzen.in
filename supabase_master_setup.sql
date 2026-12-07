-- ==============================================================================
-- ROSHZEN MASTER SUPABASE SETUP SCRIPT (IDEMPOTENT & ADMIN-SCOPED RLS)
-- Copy and run this entire script in your Supabase SQL Editor:
-- Dashboard -> SQL Editor -> New query -> Paste & Click "Run"
-- ==============================================================================

-- 0. EXTENSIONS
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ------------------------------------------------------------------------------
-- 0.5 ADMIN ALLOWLIST TABLE & HELPER FUNCTION
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.admin_users (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Admins can view own admin record" ON public.admin_users;
CREATE POLICY "Admins can view own admin record"
  ON public.admin_users FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

-- Auto-register existing Supabase Auth admin accounts if already created
INSERT INTO public.admin_users (user_id, email)
SELECT id, email
FROM auth.users
WHERE lower(email) IN ('arunroshan1003@gmail.com', 'admin@roshzen.in')
ON CONFLICT (user_id) DO NOTHING;

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, auth
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.admin_users a
    WHERE a.user_id = auth.uid()
  );
$$;

-- ------------------------------------------------------------------------------
-- 1. PROFILES TABLE
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL DEFAULT 'Arun Roshan',
  username TEXT NOT NULL DEFAULT 'RoshZen ⚡',
  bio TEXT DEFAULT 'Developer • CSE Student • Builder • Tech Enthusiast',
  avatar_url TEXT DEFAULT 'https://github.com/roshzxn.png',
  verified BOOLEAN DEFAULT TRUE,
  theme TEXT DEFAULT 'cyber-dark',
  primary_color TEXT DEFAULT '#ef4444',
  custom_projects_enabled BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ------------------------------------------------------------------------------
-- 2. LINKS TABLE
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.links (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  url TEXT NOT NULL,
  icon TEXT DEFAULT 'Globe',
  platform TEXT DEFAULT 'web',
  position INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT TRUE,
  color TEXT DEFAULT '#ef4444',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ------------------------------------------------------------------------------
-- 3. CERTIFICATES TABLE (TEMPLATE-COMPLIANT)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.certificates (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  issuer TEXT NOT NULL,
  issue_date TEXT,
  credential_id TEXT,
  about TEXT,
  skills TEXT[] DEFAULT '{}',
  certificate_image TEXT,
  view_url TEXT,
  verify_url TEXT,
  position INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT TRUE,
  featured BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ------------------------------------------------------------------------------
-- 4. DYNAMIC PROJECTS TABLE
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.projects (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  idea TEXT NOT NULL,
  stack TEXT[] DEFAULT '{}',
  features TEXT[] DEFAULT '{}',
  github TEXT,
  live TEXT,
  position INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT TRUE,
  is_custom BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ------------------------------------------------------------------------------
-- 5. CONTACT INQUIRIES & SUBMISSIONS TABLE
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.contact_submissions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  project_type TEXT DEFAULT 'General Inquiry',
  message TEXT NOT NULL,
  is_read BOOLEAN DEFAULT FALSE,
  starred BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ------------------------------------------------------------------------------
-- 6. ANALYTICS TABLE
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.analytics (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  link_id UUID REFERENCES public.links(id) ON DELETE CASCADE,
  event_type TEXT DEFAULT 'click',
  user_agent TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ------------------------------------------------------------------------------
-- 7. ROW LEVEL SECURITY (RLS) POLICIES
-- ------------------------------------------------------------------------------
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.links ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.certificates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.analytics ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if re-running
DROP POLICY IF EXISTS "Public profiles are viewable by everyone" ON public.profiles;
DROP POLICY IF EXISTS "Authenticated admin full access on profiles" ON public.profiles;
DROP POLICY IF EXISTS "Public active links are viewable by everyone" ON public.links;
DROP POLICY IF EXISTS "Authenticated admin full access on links" ON public.links;
DROP POLICY IF EXISTS "Public can view active certificates" ON public.certificates;
DROP POLICY IF EXISTS "Admin full access on certificates" ON public.certificates;
DROP POLICY IF EXISTS "Public can view active projects" ON public.projects;
DROP POLICY IF EXISTS "Admin full access on projects" ON public.projects;
DROP POLICY IF EXISTS "Public can submit contact inquiries" ON public.contact_submissions;
DROP POLICY IF EXISTS "Admin full access on contact submissions" ON public.contact_submissions;
DROP POLICY IF EXISTS "Public insert analytics" ON public.analytics;
DROP POLICY IF EXISTS "Authenticated admin view analytics" ON public.analytics;

-- Public Read / Anonymous Submit Policies
CREATE POLICY "Public profiles are viewable by everyone"
  ON public.profiles FOR SELECT USING (true);

CREATE POLICY "Public active links are viewable by everyone"
  ON public.links FOR SELECT USING (is_active = true);

CREATE POLICY "Public can view active certificates"
  ON public.certificates FOR SELECT USING (is_active = true);

CREATE POLICY "Public can view active projects"
  ON public.projects FOR SELECT USING (is_active = true);

CREATE POLICY "Public can submit contact inquiries"
  ON public.contact_submissions FOR INSERT
  WITH CHECK (char_length(name) > 0 AND char_length(email) > 2 AND char_length(message) > 0);

CREATE POLICY "Public insert analytics"
  ON public.analytics FOR INSERT
  WITH CHECK (link_id IS NOT NULL);

-- Admin Policies (Strictly scoped via public.is_admin())
CREATE POLICY "Authenticated admin full access on profiles"
  ON public.profiles FOR ALL TO authenticated
  USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "Authenticated admin full access on links"
  ON public.links FOR ALL TO authenticated
  USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "Admin full access on certificates"
  ON public.certificates FOR ALL TO authenticated
  USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "Admin full access on projects"
  ON public.projects FOR ALL TO authenticated
  USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "Admin full access on contact submissions"
  ON public.contact_submissions FOR ALL TO authenticated
  USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "Authenticated admin view analytics"
  ON public.analytics FOR SELECT TO authenticated
  USING (public.is_admin());

-- ------------------------------------------------------------------------------
-- 8. IDEMPOTENT INITIAL SEED DATA
-- ------------------------------------------------------------------------------
INSERT INTO public.profiles (name, username, bio, avatar_url, verified, theme, primary_color, custom_projects_enabled)
SELECT
  'Arun Roshan',
  'RoshZen ⚡',
  'Developer • CSE Student • Builder • Tech Enthusiast',
  'https://github.com/roshzxn.png',
  true,
  'cyber-dark',
  '#ef4444',
  true
WHERE NOT EXISTS (SELECT 1 FROM public.profiles);

INSERT INTO public.links (title, description, url, icon, platform, position, is_active, color)
SELECT seed.title, seed.description, seed.url, seed.icon, seed.platform, seed.position, seed.is_active, seed.color
FROM (
  VALUES
    ('Portfolio Website', 'Explore my main personal portfolio & interactive projects', 'https://www.roshzen.in', 'Globe', 'web', 1, true, '#ef4444'),
    ('GitHub Repositories', 'Open source code, tools, and developer experiments', 'https://github.com/roshzxn', 'Github', 'github', 2, true, '#f8fafc'),
    ('LinkedIn Network', 'Connect with me professionally & read my updates', 'https://www.linkedin.com/in/arun-roshan-gj/', 'Linkedin', 'linkedin', 3, true, '#38bdf8'),
    ('YouTube Channel', 'Coding tutorials, tech walkthroughs & project demos', 'https://www.youtube.com/@roshzxn', 'Youtube', 'youtube', 4, true, '#f43f5e'),
    ('Instagram', 'Behind the scenes, dev setup, and daily tech life', 'https://instagram.com/rosh.zxn', 'Instagram', 'instagram', 5, true, '#ec4899'),
    ('Download Resume (PDF)', 'View my full academic background & technical experience', 'https://www.roshzen.in/AR-resume.pdf', 'FileText', 'document', 6, true, '#a855f7'),
    ('Direct Email', 'Get in touch for collaborations, projects & inquiries', 'mailto:arunroshan1003@gmail.com', 'Mail', 'email', 7, true, '#10b981')
) AS seed(title, description, url, icon, platform, position, is_active, color)
WHERE NOT EXISTS (SELECT 1 FROM public.links WHERE links.title = seed.title);

INSERT INTO public.projects (title, idea, stack, features, github, live, position, is_active, is_custom)
SELECT seed.title, seed.idea, seed.stack, seed.features, seed.github, seed.live, seed.position, seed.is_active, seed.is_custom
FROM (
  VALUES
    (
      'Zenith — Finance App',
      'Smart personal & shared family finance app with dual-space expense tracking, AI voice entry (Tamil & English), receipt scanning, UPI payment flow, and real-time Supabase sync.',
      ARRAY['Kotlin', 'Jetpack Compose', 'Supabase', 'Gemini AI'],
      ARRAY['Personal & Family Space Sync', 'Voice AI Entry & TTS Readout', 'Receipt Scanning & Budgets'],
      'https://github.com/roshzxn/zenith-app',
      'https://github.com/roshzxn/zenith-app/releases/tag/v2.0',
      1,
      true,
      false
    ),
    (
      'Love Vault',
      'A private couple memories keepsake app for saving moments, notes, dates, and emotional digital milestones — built with secure Supabase auth and a mobile-first UI.',
      ARRAY['React', 'TypeScript', 'Supabase', 'Tailwind CSS'],
      ARRAY['Private couple vault', 'Chronological memory timeline', 'Supabase auth & sync'],
      'https://github.com/roshzxn/zen-love-vault',
      'https://zen-love-vault.lovable.app',
      2,
      true,
      false
    ),
    (
      'Study Vault',
      'An offline-first academic companion & knowledge hub for organizing lecture slides, notes, and study packs across semesters with Gemini AI study assistance and QR peer sharing.',
      ARRAY['Flutter', 'Dart', 'SQLite', 'Supabase', 'Gemini AI'],
      ARRAY['Offline-first SQLite & Outbox Sync', 'QR Peer Sharing & Study Packs', 'Gemini AI Study Tutor'],
      '',
      '',
      3,
      true,
      false
    ),
    (
      'AGM — Antigravity Multi-Account',
      'Production-grade multi-account session manager and profile switcher for Google Antigravity CLI (agy) featuring isolated shadow homes, D-Bus keyring neutralization, and reboot-safe persistence.',
      ARRAY['Python', 'Linux CLI', 'D-Bus Isolation', 'Shell'],
      ARRAY['Shadow Home Profile Isolation', 'Concurrent Multi-Account Tabs', 'Diagnostics (agm doctor)'],
      'https://github.com/roshzxn/antigravity-multi-account',
      '',
      4,
      true,
      false
    ),
    (
      'RoshZen Portfolio',
      'My cyber-tech personal portfolio featuring an interactive bash-style developer terminal with 80+ commands, mini-games, WebGL shaders, synced themes, and a Supabase Admin CMS.',
      ARRAY['React', 'TypeScript', 'Tailwind CSS', 'Supabase'],
      ARRAY['80+ Command Hacker Terminal', '15 Synced Themes & CRT Mode', 'Admin CMS & Custom Display Toggle'],
      'https://github.com/roshzxn/roshzen.in',
      'https://roshzen.in',
      5,
      true,
      false
    )
) AS seed(title, idea, stack, features, github, live, position, is_active, is_custom)
WHERE NOT EXISTS (SELECT 1 FROM public.projects WHERE projects.title = seed.title);
