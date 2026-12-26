# RoshZen Portfolio (`roshzen.in`) — Read-Only Security Audit

- **Branch:** `redesign/audit` (branched from `main` at `603eead5`)
- **Scope:** Read-only inspection of authentication flows, Supabase SQL RLS definitions, client build output (`dist/`), git history, and contact form / spam controls. No application code or packages were modified, no live database writes or access-control bypasses were attempted, and **no secret values are printed**.
- **Audit Date:** 2026-12-26 (IST)

---

## Executive Summary

| Area | Current State (`redesign/audit` HEAD) | Risk / Action Required |
| :--- | :--- | :--- |
| 1. Admin Auth Fallback | **Secure in current code.** Neither `/admin` nor `sudo rosh` accepts `localStorage` sessions or hardcoded passwords when Supabase is unavailable. | **Medium (historical):** Legacy master password + `localStorage` bypass (`roshzen_admin_session`) existed prior to `5efcd7fa` and remains in git history. |
| 2. Supabase RLS Policies | **Strong in repo SQL (`supabase_master_setup.sql`), unverified on live DB.** `public.is_admin()` blocks non-admins from private reads/writes in SQL files. | **High (verification gap):** Cannot verify from repo alone whether live DB has the hardened `5efcd7fa` policies applied across all tables (older `USING (true)` policies existed before Dec 5, 2026). |
| 3. Secrets in Bundle & Git History | **Client bundle clean of server secrets; Git history exposed real secrets.** `GEMINI_API_KEY` and `SUBMISSIONS_SECRET` were committed in `.env.local` prior to `5efcd7fa`. | **Critical:** Rotate `GEMINI_API_KEY`, `SUBMISSIONS_SECRET`, and the legacy admin password immediately, and scrub git history (`git filter-repo` / BFG) before keeping the repo public. |
| 4. Spam Protection | **Minimal.** EmailJS and Supabase `contact_submissions` have no CAPTCHA, no honeypot, and no rate limiting; only Express `/api/contact` (unused on remote without `VITE_API_URL`) rate-limits. | **Medium–High:** Anyone with the public `anon` key or EmailJS IDs can spam `contact_submissions` and EmailJS templates directly. |

---

## 1. Admin Access via `localStorage` or Hardcoded Credentials When Supabase Is Unavailable

**Answer:** **No** in the current codebase on `redesign/audit` (`HEAD`). Both the web Admin Gateway (`/login` -> `/admin`) and the terminal `sudo rosh` godmode shell fail closed when Supabase is unconfigured or unreachable.

### 1.1 Verified Current Code Paths
- **Admin Web UI ([AuthContext.jsx](../src/private-links/context/AuthContext.jsx), [ProtectedRoute.jsx](../src/private-links/components/ProtectedRoute.jsx), [Login.jsx](../src/private-links/components/Login.jsx)):**
  - `AuthProvider` initializes `user = null` and `session = null`. When `!isSupabaseConfigured || !supabase`, it sets `loading = false` and returns without reading `localStorage`.
  - `login(email, password)` immediately throws `'Supabase authentication is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env.local.'` if Supabase is unconfigured, and otherwise calls `supabase.auth.signInWithPassword(...)`.
  - `ProtectedRoute` blocks rendering `AdminDashboard` whenever `!user` and redirects to `/login`.
  - `logout()` still calls `localStorage.removeItem('roshzen_admin_session')` solely to clean up any stale token from older versions.
- **Terminal `sudo rosh` / `godmode` ([adminCommands.js](../src/components/terminal/adminCommands.js), [Terminal.jsx](../src/components/terminal/Terminal.jsx)):**
  - `authenticateRootCredentials()` tries candidate email addresses (`VITE_ADMIN_EMAIL`, `localStorage.getItem('roshzen_admin_email')`, `'admin@roshzen.in'`, `'arunroshan1003@gmail.com'`) against `AuthContext.login(email, password)`.
  - No hardcoded password or offline credential fallback exists; if Supabase is offline or unconfigured, `authenticateRootCredentials()` catches the thrown error and returns `{ ok: false }`.
  - Non-root calls to `godhelp`, `admin`, `proj`, `link`, `links`, `certs`, `inbox`, `inquiries`, `profile`, `backup`, `db`, `supabase`, and `analytics` are rejected for unauthenticated visitors unless elevated via Supabase Auth (`isRoot`).
- **Standalone Sub-App ([links-app/src/context/AuthContext.jsx](../links-app/src/context/AuthContext.jsx), [links-app/src/lib/supabaseClient.js](../links-app/src/lib/supabaseClient.js)):**
  - Falls back to placeholder values (`https://placeholder-project.supabase.co`, `placeholder-anon-key`) when env vars are missing, so `signInWithPassword()` fails at the network/auth layer; no `localStorage` or hardcoded credential fallback exists.

### 1.2 Nuances & Residual Risks
1. **Historical `localStorage` + hardcoded password bypass in git history:** Prior to commit `5efcd7fa` (`2026-12-05`), `src/private-links/context/AuthContext.jsx` implemented `getInitialAuth()` checking `localStorage.getItem('roshzen_admin_session')` against a hardcoded master password literal and allowed offline admin login when Supabase failed. That code is removed in `HEAD`, **but the old password literal remains readable in git history**.
2. **Visitor-local UI overrides via `localStorage` (not admin auth):** Data services ([projectService.js](../src/private-links/lib/projectService.js), [certificateService.js](../src/private-links/lib/certificateService.js), [linkService.js](../src/private-links/lib/linkService.js), [supabaseService.js](../src/private-links/lib/supabaseService.js), [submissionService.js](../src/private-links/lib/submissionService.js)) prioritize `localStorage` keys (`roshzen_local_override_*`, `roshzen_projects`, `roshzen_certificates`, `roshzen_links`, `roshzen_profile`, `roshzen_inquiries`) when `hasLocalOverride(...)` is true or Supabase fails. This only alters what the visitor sees in their own browser; it does not grant `/admin`, `sudo rosh`, or Supabase write privileges.
3. **Client-side route/bundle gating:** `AdminDashboard` JS (`dist/assets/AdminDashboard-*.js`) is publicly fetchable as a static chunk (standard SPA behavior); it contains UI code only and relies on Supabase RLS to reject unauthenticated writes.
4. **Admin email hints in client JS:** `adminCommands.js` embeds `admin@roshzen.in` and `arunroshan1003@gmail.com` in client code as login email candidates.

---

## 2. Supabase RLS Policies: SQL Files vs. Live Project Verification

### 2.1 What Is Only in the SQL Files (Static Policy Review)
Inspected [supabase_master_setup.sql](../supabase_master_setup.sql), [supabase_schema_update.sql](../supabase_schema_update.sql), and [links-app/supabase_schema.sql](../links-app/supabase_schema.sql):

- **Admin Allowlist & Helper Function:**
  - `public.admin_users` (`RLS enabled`): `SELECT` policy `"Admins can view own admin record"` (`TO authenticated USING (auth.uid() = user_id)`). No `INSERT`/`UPDATE`/`DELETE` policies exist, preventing client self-promotion. Seeded from `auth.users` where `lower(email) IN ('arunroshan1003@gmail.com', 'admin@roshzen.in')`.
  - `public.is_admin()`: `SECURITY DEFINER`, `STABLE`, `SET search_path = public, auth`; checks membership in `public.admin_users` via `auth.uid()`.
- **Per-Table Access Matrix (as written in `supabase_master_setup.sql` + `links-app/supabase_schema.sql`):**

| Table | `anon` / Non-Admin `SELECT` | `anon` / Non-Admin `INSERT` | `anon` / Non-Admin `UPDATE`/`DELETE` | Admin (`public.is_admin()`) |
| :--- | :--- | :--- | :--- | :--- |
| `admin_users` | Own row only (`auth.uid() = user_id`); `anon` denied | Denied | Denied | Read own row (managed via SQL Editor) |
| `contact_submissions` | **Denied** (private inbox) | Allowed (`name > 0`, `email > 2`, `message > 0`) | **Denied** | Full `ALL` (`SELECT`/`INSERT`/`UPDATE`/`DELETE`) |
| `analytics` | **Denied** (private click logs) | Allowed (`link_id IS NOT NULL`) | **Denied** | `SELECT` |
| `audit_logs` (`links-app` SQL) | **Denied** | **Denied** | **Denied** | Full `ALL` |
| `links` | Only `is_active = true` | **Denied** | **Denied** | Full `ALL` |
| `certificates` | Only `is_active = true` | **Denied** | **Denied** | Full `ALL` |
| `projects` | Only `is_active = true` | **Denied** | **Denied** | Full `ALL` |
| `profiles` | All rows (`USING (true)`) | **Denied** | **Denied** | Full `ALL` |

- **Design conclusion from SQL files:** If `supabase_master_setup.sql` (and `links-app/supabase_schema.sql` if `audit_logs` exists) is what is applied on the database, **non-admins (`anon` and non-allowlisted `authenticated` users) ARE blocked from reading `contact_submissions`, `analytics`, `audit_logs`, `admin_users` (other rows), and inactive (`is_active = false`) links/certificates/projects, and ARE blocked from writing/modifying any table except submitting rows to `contact_submissions` and `analytics`.**

### 2.2 What Is Verified vs. Unverified in the Live Project
- **Verified locally (from `.env.local` -> `dist/assets/index-BzWI9pUJ.js`):**
  - The configured Supabase project reference (`uijwztgrkkcuyltnqfkx`) uses a Supabase JWT with claim `role: anon` (not `service_role`).
- **NOT verified in the live Supabase project (cannot be verified read-only from this repo):**
  - There is no `supabase/` directory, no `supabase` CLI installed, and no database/Management API credentials locally (and no unauthorized live write/probe queries were attempted against production).
  - Live `pg_policies`, `pg_tables` (`rowsecurity`), `public.admin_users` rows, and Supabase Auth settings (whether public signups are disabled) **could not be verified**.
  - Downloading the live deployed JS chunk (`https://www.roshzen.in/assets/index-2BBc0EGo.js`) via non-browser HTTP client returned `HTTP 403` from Cloudflare, so live deployed bundle contents were not directly compared.
- **Critical Live-Migration Drift Risks to Check in Supabase SQL Editor:**
  1. **Pre-`5efcd7fa` permissive policies:** Prior to commit `5efcd7fa` (`2026-12-05`), all three `.sql` files used `TO authenticated USING (true) WITH CHECK (true)`, which allowed *any* signed-in Supabase user (not just admins) to read `contact_submissions`/`analytics` and modify all tables. If the live DB was created before `2026-12-05` and `supabase_master_setup.sql` wasn't re-run afterward, those permissive policies could still be active.
  2. **Partial migration gap in `supabase_schema_update.sql`:** [supabase_schema_update.sql](../supabase_schema_update.sql) only updates RLS policies on `certificates`, `projects`, and `contact_submissions` — it **omits** dropping/updating policies on `profiles`, `links`, and `analytics`. Only [supabase_master_setup.sql](../supabase_master_setup.sql) hardens all 6 tables.

---

## 3. Secrets in the Client Bundle and Git History

*(File locations and secret types only — **no secret values are reported**.)*

### 3.1 Built Client Bundle (`dist/`)
- **Server-only secrets (`GEMINI_API_KEY`, `SUBMISSIONS_SECRET`, `VERCEL_OIDC_TOKEN`, Supabase `service_role`):**
  - **Not present** in `dist/assets/*.js` or `dist/index.html` (Vite only exposes `VITE_*` env vars).
- **Public client identifiers embedded in `dist/` (expected for SPA operation):**
  - [dist/assets/index-BzWI9pUJ.js](../dist/assets/index-BzWI9pUJ.js) (sourced from `.env.local` via [src/private-links/lib/supabaseClient.js](../src/private-links/lib/supabaseClient.js), plus [dist/assets/Login-CuNEPLxZ.js](../dist/assets/Login-CuNEPLxZ.js) and [dist/assets/vendor-supabase-Bl13M3oS.js](../dist/assets/vendor-supabase-Bl13M3oS.js)):
    - `VITE_SUPABASE_URL` (`uijwztgrkkcuyltnqfkx.supabase.co`) and `VITE_SUPABASE_ANON_KEY` (verified JWT claim `role: anon`).
  - [dist/assets/index-BzWI9pUJ.js](../dist/assets/index-BzWI9pUJ.js) (from hardcoded fallbacks in [src/hooks/useContactForm.ts](../src/hooks/useContactForm.ts#L59-L61)):
    - EmailJS Service ID, Template ID, and Public Key.
  - [dist/assets/index-BzWI9pUJ.js](../dist/assets/index-BzWI9pUJ.js) (from [src/components/terminal/adminCommands.js](../src/components/terminal/adminCommands.js#L231)):
    - Fallback admin login email strings (`admin@roshzen.in`, `arunroshan1003@gmail.com`).

### 3.2 Git History (CRITICAL Exposure)
Although removed from `HEAD` in commits `cb293c81` (`2026-11-28`) and `5efcd7fa` (`2026-12-05`), **private secrets and legacy credentials remain reachable in git commit history** across the following locations:

| Historical File Path | Commits / Window | Exposed Items (Values Omitted) |
| :--- | :--- | :--- |
| `.env.local` | Committed in `65f3528a` (`2026-07-27`), `27a03f48` (`2026-08-10`), `8cf31aa0` (`2026-09-05`), `cb293c81` (`2026-11-28`); removed in `5efcd7fa` (`2026-12-05`) | **`GEMINI_API_KEY`** (53 chars, in `27a03f48`..`cb293c81`), **`SUBMISSIONS_SECRET`** (36 chars, in `cb293c81`), `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_API_URL` |
| `links-app/.env.local` | Committed in `f2f62773` (`2026-08-13`), `8cf31aa0` (`2026-09-05`); removed in `5efcd7fa` | `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_PRIVATE_MODE` |
| `src/private-links/context/AuthContext.jsx` | Prior to `5efcd7fa` (e.g., `8cf31aa0`, `59cce4ce`, `eaf00048`) | **Hardcoded legacy admin master password literal** for `roshzen_admin_session` |
| `src/private-links/lib/supabaseClient.js` | Prior to `cb293c81` (`f2f62773`, `8cf31aa0`) | Hardcoded fallback Supabase project URL and `anon` JWT |
| `cli/bin/roshzen-links.js` | Prior to `5efcd7fa` (`f2f62773`, `8cf31aa0`) | Hardcoded fallback Supabase project URL and `anon` JWT |
| `links-app/dist/assets/index-3PTvBsmz.js` & `links-app/dist/assets/index-DVbEoX6Y.js` | Prior git history | Committed Vite build bundles containing Supabase URL and `anon` JWT |
| `server/submissions.json` | — | Never committed to git history (confirmed clean) |

---

## 4. Spam Protection on EmailJS and the Contact Table

### 4.1 EmailJS ([src/hooks/useContactForm.ts](../src/hooks/useContactForm.ts), [ClassicContact.tsx](../src/editions/classic/ClassicContact.tsx), [SpiderverseContact.tsx](../src/editions/spiderverse/SpiderverseContact.tsx))
- **Current protections:**
  - Client-side trimmed non-empty checks for `name`, `email`, and `message`.
  - Basic regex check on `email` (`/^[^\s@]+@[^\s@]+\.[^\s@]+$/`).
  - Submit button disabled while `status === 'loading'` (prevents accidental double-click during request).
- **Missing protections:**
  - **No CAPTCHA** (Turnstile, reCAPTCHA, or hCaptcha).
  - **No honeypot field** or minimum form-fill timing check.
  - **No rate limiting / cooldown** (neither client-side nor Edge Function proxy).
  - **No max length limits** on `name`, `email`, or `message`.
  - Because `serviceId`, `templateId`, and `publicKey` are shipped in the client bundle, automated callers can invoke the EmailJS REST endpoint directly unless EmailJS Dashboard origin allowlists / reCAPTCHA enforcement are configured externally (cannot be verified from repo code).

### 4.2 Supabase `contact_submissions` Table ([supabase_master_setup.sql](../supabase_master_setup.sql), [submissionService.js](../src/private-links/lib/submissionService.js))
- **Current protections:**
  - RLS `INSERT` check only validates:
    `WITH CHECK (char_length(name) > 0 AND char_length(email) > 2 AND char_length(message) > 0)`
- **Missing protections:**
  - **No rate limiting or anti-bot gate:** Direct `POST` calls to Supabase PostgREST `/rest/v1/contact_submissions` with the public `anon` key can insert unlimited spam rows.
  - **No max-length `CHECK` constraints:** Multi-megabyte `name`, `email`, `project_type`, or `message` values are accepted at the SQL schema level.
  - **Weak SQL email validation:** `char_length(email) > 2` accepts non-email strings like `"abc"`.
  - Terminal `inbox send` (`adminCommands.js`) calls `saveSubmission()` directly without `useContactForm.ts` regex validation.
  - *(Note: `analytics` public `INSERT` also lacks rate limiting beyond `link_id IS NOT NULL`.)*

### 4.3 Express Contact Endpoint ([server/index.js](../server/index.js))
- **Current protections:** In-memory sliding-window rate limit (`10` requests / `15` min per IP), `32kb` JSON body limit, string type enforcement, email regex + `<= 254` chars, `name <= 120` chars, `projectType <= 80` chars, `message` `10–4000` chars.
- **Gaps:** Skipped by remote clients unless `VITE_API_URL` is deployed and set (`resolveApiBaseUrl()`), no `trust proxy` setting for reverse-proxied IPs, in-memory store resets on process restart, and no CAPTCHA/honeypot.

---

## 5. Recommended Security Hardening Actions (For Redesign Phase — Not Applied Here)
1. **Rotate exposed historical secrets immediately:** Rotate `GEMINI_API_KEY`, `SUBMISSIONS_SECRET`, and the legacy admin password if reused anywhere, then rewrite git history (`git filter-repo`) and force-push if the repository remains public.
2. **Verify live Supabase RLS & Auth settings in Dashboard:** Run `supabase_master_setup.sql` (or inspect `pg_policies`) to ensure zero legacy `USING (true)` policies remain on `profiles`, `links`, `analytics`, `certificates`, `projects`, `contact_submissions`, or `audit_logs`, confirm `admin_users` rows, and disable public Auth signups if only you log in.
3. **Move contact writes behind a CAPTCHA + rate-limited endpoint:** Gate contact form submissions with Cloudflare Turnstile (or Supabase Edge Function / Vercel Function) verifying the CAPTCHA token server-side before emailing or writing to `contact_submissions`, and disable direct anonymous `INSERT` on `contact_submissions` (or add SQL `CHECK` length/email constraints).
4. **Harden Express (`server/index.js`) if hosted:** Enable `app.set('trust proxy', 1)` when behind Vercel/Cloudflare/Nginx, and protect `analytics` inserts similarly if needed.
