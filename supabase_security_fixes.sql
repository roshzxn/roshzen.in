-- ==============================================================================
-- ROSHZEN PORTFOLIO — SUPABASE SECURITY & RLS HARDENING MIGRATION (IDEMPOTENT)
-- ==============================================================================
-- Review and run manually in Supabase Dashboard -> SQL Editor -> New query -> Run.
-- This script:
--   1. Ensures public.admin_users and public.is_admin() (SET search_path = public, auth)
--   2. Ensures RLS is enabled across all portfolio & LinkHub tables
--   3. Drops ALL legacy policies (including pre-2026-12-05 USING (true) policies)
--   4. Applies strict least-privilege RLS policies and contact/analytics constraints
--   5. Runs verification queries against pg_tables, pg_policies, and pg_proc
-- ==============================================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ------------------------------------------------------------------------------
-- 1. ADMIN ALLOWLIST & HARDENED is_admin() HELPER
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.admin_users (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- To grant admin access to a Supabase Auth user, run manually with your admin email:
-- INSERT INTO public.admin_users (user_id, email)
-- SELECT id, email FROM auth.users
-- WHERE lower(email) = lower('your-admin-email@example.com')
-- ON CONFLICT (user_id) DO NOTHING;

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

REVOKE ALL ON FUNCTION public.is_admin() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated;

-- ------------------------------------------------------------------------------
-- 2. ENSURE TARGET TABLES & COLUMNS EXIST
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

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS custom_projects_enabled BOOLEAN DEFAULT TRUE;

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

ALTER TABLE public.projects ADD COLUMN IF NOT EXISTS is_custom BOOLEAN DEFAULT FALSE;
ALTER TABLE public.projects ADD COLUMN IF NOT EXISTS position INTEGER DEFAULT 0;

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

CREATE TABLE IF NOT EXISTS public.analytics (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  link_id UUID REFERENCES public.links(id) ON DELETE CASCADE,
  event_type TEXT DEFAULT 'click',
  user_agent TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.audit_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  action TEXT NOT NULL,
  details JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ------------------------------------------------------------------------------
-- 3. ENABLE ROW LEVEL SECURITY & REVOKE EXCESS PRIVILEGES
-- ------------------------------------------------------------------------------
ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.links ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.certificates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.analytics ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE
  public.admin_users,
  public.profiles,
  public.links,
  public.certificates,
  public.projects,
  public.contact_submissions,
  public.analytics,
  public.audit_logs
FROM PUBLIC, anon;

GRANT SELECT ON TABLE
  public.profiles,
  public.links,
  public.certificates,
  public.projects
TO anon;

GRANT INSERT ON TABLE
  public.contact_submissions,
  public.analytics
TO anon;

REVOKE TRUNCATE, REFERENCES, TRIGGER ON TABLE
  public.admin_users,
  public.profiles,
  public.links,
  public.certificates,
  public.projects,
  public.contact_submissions,
  public.analytics,
  public.audit_logs
FROM authenticated;

REVOKE INSERT, UPDATE, DELETE ON TABLE public.admin_users FROM authenticated;
GRANT SELECT ON TABLE public.admin_users TO authenticated;

REVOKE UPDATE ON TABLE public.analytics FROM authenticated;
GRANT SELECT, INSERT, DELETE ON TABLE public.analytics TO authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE
  public.profiles,
  public.links,
  public.certificates,
  public.projects,
  public.contact_submissions,
  public.audit_logs
TO authenticated;

-- ------------------------------------------------------------------------------
-- 4. DROP ALL EXISTING POLICIES ON TARGET TABLES (CLEARS LEGACY USING (true))
-- ------------------------------------------------------------------------------
DO $$
DECLARE
  pol RECORD;
BEGIN
  FOR pol IN
    SELECT schemaname, tablename, policyname
    FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename IN (
        'admin_users',
        'profiles',
        'links',
        'certificates',
        'projects',
        'contact_submissions',
        'analytics',
        'audit_logs'
      )
  LOOP
    EXECUTE format(
      'DROP POLICY IF EXISTS %I ON %I.%I;',
      pol.policyname,
      pol.schemaname,
      pol.tablename
    );
  END LOOP;
END $$;

-- ------------------------------------------------------------------------------
-- 5. HARDENED RLS POLICIES
-- ------------------------------------------------------------------------------

-- admin_users: authenticated users can only read their own allowlist entry; no client writes
CREATE POLICY "Admins can view own admin record"
  ON public.admin_users
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- profiles: public read of public portfolio/linkhub profile; only verified admins can mutate
CREATE POLICY "Public profiles are viewable by everyone"
  ON public.profiles
  FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Authenticated admin full access on profiles"
  ON public.profiles
  FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- links: public reads only active links; only verified admins can view inactive or mutate
CREATE POLICY "Public active links are viewable by everyone"
  ON public.links
  FOR SELECT
  TO anon, authenticated
  USING (is_active = true);

CREATE POLICY "Authenticated admin full access on links"
  ON public.links
  FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- certificates: public reads only active certificates; only verified admins can view inactive or mutate
CREATE POLICY "Public can view active certificates"
  ON public.certificates
  FOR SELECT
  TO anon, authenticated
  USING (is_active = true);

CREATE POLICY "Admin full access on certificates"
  ON public.certificates
  FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- projects: public reads only active projects; only verified admins can view inactive or mutate
CREATE POLICY "Public can view active projects"
  ON public.projects
  FOR SELECT
  TO anon, authenticated
  USING (is_active = true);

CREATE POLICY "Admin full access on projects"
  ON public.projects
  FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- contact_submissions: hardened public INSERT + CHECK constraints (NOT VALID preserves legacy rows)
ALTER TABLE public.contact_submissions
  DROP CONSTRAINT IF EXISTS contact_submissions_name_check,
  DROP CONSTRAINT IF EXISTS contact_submissions_email_check,
  DROP CONSTRAINT IF EXISTS contact_submissions_project_type_check,
  DROP CONSTRAINT IF EXISTS contact_submissions_message_check;

ALTER TABLE public.contact_submissions
  ADD CONSTRAINT contact_submissions_name_check
    CHECK (char_length(btrim(name)) BETWEEN 1 AND 120 AND name !~ '[[:cntrl:]]') NOT VALID,
  ADD CONSTRAINT contact_submissions_email_check
    CHECK (
      char_length(btrim(email)) BETWEEN 5 AND 254
      AND btrim(email) ~ '^[^[:space:]@]+@([^[:space:]@.]+[.])+[^[:space:]@.]{2,}$'
      AND email !~ '[[:cntrl:]]'
    ) NOT VALID,
  ADD CONSTRAINT contact_submissions_project_type_check
    CHECK (
      project_type IS NULL
      OR (char_length(btrim(project_type)) <= 80 AND project_type !~ '[[:cntrl:]]')
    ) NOT VALID,
  ADD CONSTRAINT contact_submissions_message_check
    CHECK (
      char_length(btrim(message)) BETWEEN 10 AND 4000
      AND translate(message, chr(10) || chr(13) || chr(9), '') !~ '[[:cntrl:]]'
    ) NOT VALID;

CREATE POLICY "Public can submit contact inquiries"
  ON public.contact_submissions
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    char_length(btrim(name)) BETWEEN 1 AND 120
    AND name !~ '[[:cntrl:]]'
    AND char_length(btrim(email)) BETWEEN 5 AND 254
    AND btrim(email) ~ '^[^[:space:]@]+@([^[:space:]@.]+[.])+[^[:space:]@.]{2,}$'
    AND email !~ '[[:cntrl:]]'
    AND (
      project_type IS NULL
      OR (char_length(btrim(project_type)) <= 80 AND project_type !~ '[[:cntrl:]]')
    )
    AND char_length(btrim(message)) BETWEEN 10 AND 4000
    AND translate(message, chr(10) || chr(13) || chr(9), '') !~ '[[:cntrl:]]'
    AND coalesce(is_read, false) = false
    AND coalesce(starred, false) = false
  );

CREATE POLICY "Admin full access on contact submissions"
  ON public.contact_submissions
  FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- analytics: hardened public click/view insert tied to active links; admin-only reads/deletes
ALTER TABLE public.analytics
  DROP CONSTRAINT IF EXISTS analytics_event_type_check,
  DROP CONSTRAINT IF EXISTS analytics_user_agent_check;

ALTER TABLE public.analytics
  ADD CONSTRAINT analytics_event_type_check
    CHECK (
      event_type IS NULL
      OR (char_length(btrim(event_type)) BETWEEN 1 AND 32 AND event_type !~ '[[:cntrl:]]')
    ) NOT VALID,
  ADD CONSTRAINT analytics_user_agent_check
    CHECK (
      user_agent IS NULL
      OR (char_length(user_agent) <= 512 AND user_agent !~ '[[:cntrl:]]')
    ) NOT VALID;

CREATE POLICY "Public insert analytics"
  ON public.analytics
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    link_id IS NOT NULL
    AND EXISTS (
      SELECT 1
      FROM public.links l
      WHERE l.id = link_id
        AND l.is_active = true
    )
    AND coalesce(btrim(event_type), 'click') IN ('click', 'view')
    AND (
      user_agent IS NULL
      OR (char_length(user_agent) <= 512 AND user_agent !~ '[[:cntrl:]]')
    )
  );

CREATE POLICY "Authenticated admin view analytics"
  ON public.analytics
  FOR SELECT
  TO authenticated
  USING (public.is_admin());

CREATE POLICY "Authenticated admin delete analytics"
  ON public.analytics
  FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- audit_logs: strictly admin-only
CREATE POLICY "Admin full access on audit logs"
  ON public.audit_logs
  FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- ------------------------------------------------------------------------------
-- 6. VERIFICATION QUERIES (INSPECT OUTPUT IN SUPABASE SQL EDITOR)
-- ------------------------------------------------------------------------------

-- A. Verify RLS is enabled on every target table (all rowsecurity should be true)
SELECT
  schemaname,
  tablename,
  rowsecurity AS rls_enabled
FROM pg_tables
WHERE schemaname = 'public'
  AND tablename IN (
    'admin_users',
    'profiles',
    'links',
    'certificates',
    'projects',
    'contact_submissions',
    'analytics',
    'audit_logs'
  )
ORDER BY tablename;

-- B. Verify active RLS policies & confirm zero permissive USING (true) / WITH CHECK (true) write policies
SELECT
  schemaname,
  tablename,
  policyname,
  permissive,
  roles,
  cmd,
  qual,
  with_check
FROM pg_policies
WHERE schemaname = 'public'
  AND tablename IN (
    'admin_users',
    'profiles',
    'links',
    'certificates',
    'projects',
    'contact_submissions',
    'analytics',
    'audit_logs'
  )
ORDER BY tablename, cmd, policyname;

-- C. Verify public.is_admin() is SECURITY DEFINER with fixed search_path
SELECT
  n.nspname AS schema_name,
  p.proname AS function_name,
  p.prosecdef AS is_security_definer,
  p.proconfig AS function_config
FROM pg_proc p
JOIN pg_namespace n ON n.oid = p.pronamespace
WHERE n.nspname = 'public'
  AND p.proname = 'is_admin';

-- D. Verify at least one admin exists in public.admin_users
SELECT
  count(*) AS admin_count,
  array_agg(email ORDER BY created_at) AS admin_emails
FROM public.admin_users;
