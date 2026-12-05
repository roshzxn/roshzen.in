-- ========================================================
-- RoshZen Admin & Portfolio Expansion Schema (IDEMPOTENT)
-- Database: Supabase PostgreSQL
-- ========================================================

-- Enable UUID extension if not already enabled
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Admin allowlist & helper function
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

-- Add custom_projects_enabled to profiles table if it exists
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'profiles') THEN
    ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS custom_projects_enabled BOOLEAN DEFAULT TRUE;
  END IF;
END $$;

-- 1. CERTIFICATES TABLE (Following Template Structure)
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

-- 2. DYNAMIC PROJECTS TABLE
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

-- Idempotent column additions for existing tables
ALTER TABLE public.projects ADD COLUMN IF NOT EXISTS is_custom BOOLEAN DEFAULT FALSE;
ALTER TABLE public.projects ADD COLUMN IF NOT EXISTS position INTEGER DEFAULT 0;

-- 3. CONTACT INQUIRIES TABLE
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

-- ROW LEVEL SECURITY (RLS)
ALTER TABLE public.certificates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_submissions ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if re-running (Prevents 42710 duplicate object errors)
DROP POLICY IF EXISTS "Public can view active certificates" ON public.certificates;
DROP POLICY IF EXISTS "Public can view active projects" ON public.projects;
DROP POLICY IF EXISTS "Public can submit contact inquiries" ON public.contact_submissions;
DROP POLICY IF EXISTS "Admin full access on certificates" ON public.certificates;
DROP POLICY IF EXISTS "Admin full access on projects" ON public.projects;
DROP POLICY IF EXISTS "Admin full access on contact submissions" ON public.contact_submissions;

-- Public Read Policies
CREATE POLICY "Public can view active certificates"
  ON public.certificates FOR SELECT USING (is_active = true);

CREATE POLICY "Public can view active projects"
  ON public.projects FOR SELECT USING (is_active = true);

CREATE POLICY "Public can submit contact inquiries"
  ON public.contact_submissions FOR INSERT
  WITH CHECK (char_length(name) > 0 AND char_length(email) > 2 AND char_length(message) > 0);

-- Authenticated Admin Policies (Strictly scoped via public.is_admin())
CREATE POLICY "Admin full access on certificates"
  ON public.certificates FOR ALL TO authenticated
  USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "Admin full access on projects"
  ON public.projects FOR ALL TO authenticated
  USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "Admin full access on contact submissions"
  ON public.contact_submissions FOR ALL TO authenticated
  USING (public.is_admin()) WITH CHECK (public.is_admin());
