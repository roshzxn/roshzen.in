# RoshZen Portfolio (`roshzen.in`) — Security Hardening & Verification Summary

- **Branch:** `redesign/security` (branched from `redesign/audit` at `771570ba`)
- **Scope:** Security hardening across Admin Auth, `localStorage` fallback safety, Terminal root shell, Supabase RLS migration SQL, client secrets/fallbacks, Contact Form / EmailJS / Express anti-spam protections, and `links-app` / CLI hardening. Zero UI/layout/design changes were made, no git commits or pushes were executed, no live Supabase database was modified or queried, and **no secret values are printed**.
- **Date:** 2026-12-26 (IST)

---

## 1. What Was Fixed

### 1.1 Admin Authentication & Authorization
- **Server-Verified Admin Gate (`AuthContext` & `ProtectedRoute`):**
  - [src/private-links/lib/supabaseService.js](../src/private-links/lib/supabaseService.js): Added `verifyAdminSession(expectedUserId)` and `requireVerifiedAdmin()`, which call `supabase.auth.getUser()`, check `supabase.rpc('is_admin')` (requiring `true`), fall back to `public.admin_users` (`user_id` match) **only** when the RPC error indicates an undeployed function (`PGRST202` / `42883`), and fail closed on all errors or non-admin users.
  - [src/private-links/context/AuthContext.jsx](../src/private-links/context/AuthContext.jsx) & [links-app/src/context/AuthContext.jsx](../links-app/src/context/AuthContext.jsx): Added server-verified `isAdmin` session state, automatically sign out non-admin or revoked authenticated accounts, clear legacy `roshzen_admin_session` on init/auth-change/login/logout, persist `roshzen_admin_email` only after admin verification succeeds, and use a monotonic `authSeqRef` generation counter to drop stale/superseded in-flight `getSession()`, `verifyAdminSession()`, `TOKEN_REFRESHED`, or `login()` completions after `logout()` or `SIGNED_OUT`.
  - [src/private-links/components/ProtectedRoute.jsx](../src/private-links/components/ProtectedRoute.jsx), [links-app/src/components/ProtectedRoute.jsx](../links-app/src/components/ProtectedRoute.jsx), [src/private-links/components/Login.jsx](../src/private-links/components/Login.jsx), & [src/private-links/components/AdminDashboard.jsx](../src/private-links/components/AdminDashboard.jsx): Require `user && isAdmin` across route/dashboard gates before rendering or loading admin data, and removed hardcoded `admin@roshzen.in` placeholder/fallback text in the main app's `Login.jsx` (note `AdminDashboard.jsx` and `Login.jsx` keep exact layout/UI).
- **Removed Hardcoded Admin Email Candidates & Hardened Terminal `sudo rosh`:**
  - [src/components/terminal/adminCommands.js](../src/components/terminal/adminCommands.js) & [src/components/terminal/Terminal.jsx](../src/components/terminal/Terminal.jsx): Removed hardcoded `admin@roshzen.in` / `arunroshan1003@gmail.com` candidate email arrays (`getCandidateAdminEmails()` now reads only a caller-supplied email, `VITE_ADMIN_EMAIL`, or validated `roshzen_admin_email`, otherwise prompting `[sudo] admin email:` interactively). Auto-elevation from an existing web session requires verified `isAdmin`, `isRoot` automatically drops if admin auth ends, `executeConfirmedAction()` and `completeWizard()` enforce `isRoot` (except `inbox-send`), and wizard/confirm errors (including `saveSubmission()` validation/cooldown errors) are caught cleanly.

### 1.2 `localStorage` Fallback Safety & Service Guards
- **In-Memory Override Flags & Legacy Purge:**
  - [src/utils/portfolioEvents.ts](../src/utils/portfolioEvents.ts): Moved `markLocalOverride()`, `hasLocalOverride()`, and `clearLocalOverride()` from `localStorage` (`roshzen_local_override_*`) into in-memory `Set` state and actively purge any legacy `roshzen_local_override_*` keys so tampered `localStorage` cannot suppress Supabase reads.
- **Admin Service Fail-Closed Mutation Gates & URL Sanitization:**
  - [src/private-links/lib/projectService.js](../src/private-links/lib/projectService.js), [src/private-links/lib/certificateService.js](../src/private-links/lib/certificateService.js), [src/private-links/lib/linkService.js](../src/private-links/lib/linkService.js), & [src/private-links/lib/supabaseService.js](../src/private-links/lib/supabaseService.js): All admin reads/writes (`getAllLinksAdmin`, `create*`, `update*`, `delete*`, `reorder*`, `updateProfile`, `setCustomProjectsEnabled`, `getAnalyticsSummary`) require `requireVerifiedAdmin()` first, sanitize stored/input URLs via `sanitizeSafeUrl()` (blocking `javascript:`, `data:`, `vbscript:` schemes), refuse to seed remote Supabase mutations from tampered `localStorage`, fail cleanly on database errors, and gate `recordAnalyticsEvent()` on configured Supabase + valid UUID links.

### 1.3 Supabase SQL RLS Migration File
- Created [supabase_security_fixes.sql](../supabase_security_fixes.sql) (idempotent SQL migration script for manual execution in Supabase Dashboard SQL Editor), integrating both the admin/table RLS hardening and the hardened `contact_submissions` / `analytics` constraints and policies (detailed in [Section 2](#2-sql-changes-explained-for-approval-supabase_security_fixessql)).

### 1.4 Client Secrets, Fallback Credentials, CLI & `links-app`
- **Removed Hardcoded EmailJS IDs/Keys & Fixed Error Masking:**
  - [src/hooks/useContactForm.ts](../src/hooks/useContactForm.ts): Removed hardcoded EmailJS IDs/key fallbacks; loads `VITE_EMAILJS_SERVICE_ID`, `VITE_EMAILJS_TEMPLATE_ID`, and `VITE_EMAILJS_PUBLIC_KEY` exclusively from `import.meta.env` (ignoring unedited `your-*` placeholders), dynamically imports `@emailjs/browser` only when configured, and skips EmailJS cleanly when unset. Fixed the delivery-status bug so EmailJS errors no longer mask successful Supabase (`contact_submissions`) or Express (`/api/contact`) saves.
- **Supabase Client Hardening (`roshzen.in` & `links-app`):**
  - [src/private-links/lib/supabaseClient.js](../src/private-links/lib/supabaseClient.js) & [links-app/src/lib/supabaseClient.js](../links-app/src/lib/supabaseClient.js): Removed hardcoded `placeholder-project` / `placeholder-anon-key` fallbacks in `links-app`, trimmed env inputs, validated `http:`/`https:` Supabase URLs, rejected placeholder strings, and exported `supabase = null` whenever unconfigured.
- **CLI Hardening (`roshzen-links`):**
  - [cli/bin/roshzen-links.js](../cli/bin/roshzen-links.js): Rejects missing/placeholder/non-HTTP(S) Supabase URLs and keys; enforces `0o600` permissions via `fs.chmodSync` when writing `~/.roshzen-links-session.json`; clears expired/invalid sessions; adds `verifyCliAdmin()` (requiring `rpc('is_admin') === true`, with `admin_users` fallback only on `PGRST202`/`42883`, failing closed on HTTP errors, `null`, or `false`) in both `login` and `requireAuthenticatedClient()`; restricts `TARGET_HUB_URL` (`open`) to `http:`/`https:`; and strips control chars / validates length & ID formats on `add` and `remove`.
- **Environment Variable Documentation:**
  - [.env.example](../.env.example): Documented optional `VITE_EMAILJS_*` variables and optional Cloudflare Turnstile variables (`VITE_TURNSTILE_SITE_KEY` for frontend widget and server-only `TURNSTILE_SECRET_KEY`).

### 1.5 Contact Form, `submissionService.js` & Express API Spam Protection
- **Invisible Honeypot, Dwell Timer, Cooldown, Caps & Sanitization:**
  - [src/editions/classic/ClassicContact.tsx](../src/editions/classic/ClassicContact.tsx) & [src/editions/spiderverse/SpiderverseContact.tsx](../src/editions/spiderverse/SpiderverseContact.tsx): Added an offscreen non-interactive honeypot input (`aria-hidden="true"`, `tabIndex={-1}`, `autoComplete="off"`, `name="website"`), `maxLength`/`minLength` HTML bounds, and an optional Turnstile widget container rendered only when `VITE_TURNSTILE_SITE_KEY` is configured (zero visual/layout change).
  - [src/hooks/useContactForm.ts](../src/hooks/useContactForm.ts): Added honeypot rejection, `>= 1500ms` human dwell check, `localStorage` cooldown (`60s` / max `5` submissions per hour), optional Turnstile widget lifecycle (`render`/`reset`/`remove`), and deferred cooldown recording (`{ deferCooldown: true }`) so failed remote delivery attempts do not lock the user out from retrying while successful deliveries record cooldown once.
  - [src/private-links/lib/submissionService.js](../src/private-links/lib/submissionService.js): Removed fictional `Alex Rivera` / `Sarah Chen` sample seed inquiries (`getLocalSubmissions()` now returns `[]` when empty and filters legacy `sub-seed-1`/`sub-seed-2` IDs); added shared `stripControlChars()`, `sanitizeAndValidateContactInput()` (`name` `1..120`, `email` `<= 254` + regex, `projectType <= 80`, `message` `10..4000`, preserving `\n`/`\t` in messages while neutralizing CR/LF/control chars), and `localStorage` rate limiting enforced inside `saveSubmission()` for direct callers (such as terminal `inbox send`); removed `.select()` from the anonymous Supabase `contact_submissions` `INSERT` so `anon` inserts succeed without requiring `SELECT` RLS permissions.
- **Express Backend Hardening:**
  - [server/index.js](../server/index.js): Added `app.set('trust proxy', 1)` with explanatory comment so `req.ip` reflects the client IP behind one reverse-proxy hop (e.g., Vercel/Cloudflare/Nginx) for per-IP rate limiting and Turnstile checks; hardened `POST /api/contact` to inspect `website`, `honeypot`, and `_gotcha` individually (rejecting any non-string or non-empty value), enforce pre-sanitization size bounds, strip control characters, validate `projectType <= 80` and email/message limits, and verify Cloudflare Turnstile tokens against `siteverify` (failing closed) when `TURNSTILE_SECRET_KEY` is set.

---

## 2. SQL Changes Explained for Approval (`supabase_security_fixes.sql`)

[supabase_security_fixes.sql](../supabase_security_fixes.sql) is designed to be safe to re-run (idempotent) in **Supabase Dashboard -> SQL Editor**. Nothing has been run against your live database yet.

### 2.1 Admin Allowlist & `public.is_admin()`
- Ensures `public.admin_users (user_id, email, created_at)` exists and includes a commented manual `INSERT` template so you explicitly verify/seed your real admin Supabase Auth user(s).
- Defines `public.is_admin()` as `SECURITY DEFINER`, `STABLE`, with `SET search_path = public, auth`, checking `EXISTS (SELECT 1 FROM public.admin_users a WHERE a.user_id = auth.uid())`.
- Revokes `EXECUTE` from `PUBLIC` and grants `EXECUTE` only to `authenticated`.

### 2.2 Schema & Table Coverage (All 8 Tables)
Ensures tables exist and enables RLS (`ENABLE ROW LEVEL SECURITY`) on all 8 tables:
`admin_users`, `profiles`, `links`, `certificates`, `projects`, `contact_submissions`, `analytics`, `audit_logs` (and ensures `profiles.custom_projects_enabled`, `projects.is_custom`, `projects.position` exist).

### 2.3 Least-Privilege Table Grants (`REVOKE` / `GRANT`)
- **`PUBLIC` & `anon`:** `REVOKE ALL` across all 8 tables first (clearing any default `TRUNCATE`/`REFERENCES`/`TRIGGER`/write privileges), then re-grants only:
  - `SELECT` on `profiles`, `links`, `certificates`, `projects`
  - `INSERT` on `contact_submissions`, `analytics`
- **`authenticated`:** `REVOKE TRUNCATE, REFERENCES, TRIGGER` across all 8 tables; `REVOKE INSERT, UPDATE, DELETE` on `admin_users` (`SELECT` only); `REVOKE UPDATE` on `analytics` (`SELECT, INSERT, DELETE` only); and `SELECT, INSERT, UPDATE, DELETE` on `profiles`, `links`, `certificates`, `projects`, `contact_submissions`, `audit_logs` (governed by RLS).

### 2.4 Dynamic Legacy Policy Cleanup
A `DO $$ ... END $$;` block queries `pg_policies` for `schemaname = 'public'` across all 8 tables and runs `DROP POLICY IF EXISTS ...` on every existing policy before recreating the hardened policies. This guarantees any pre-`2026-12-05` permissive `USING (true)` / `WITH CHECK (true)` policies are eliminated even if they had custom/old names.

### 2.5 Per-Table Hardened Policies & `CHECK` Constraints (`NOT VALID`)
| Table | Public (`anon` / Non-Admin `authenticated`) | Admin (`public.is_admin()`) |
| :--- | :--- | :--- |
| `admin_users` | Read **own row only** (`auth.uid() = user_id` for `authenticated`); no client writes | Read own row (manage allowlist rows via SQL Editor) |
| `profiles` | `SELECT` (`USING (true)`) | Full `ALL` (`USING` & `WITH CHECK` `public.is_admin()`) |
| `links` | `SELECT` only `is_active = true` | Full `ALL` (`public.is_admin()`) |
| `certificates` | `SELECT` only `is_active = true` | Full `ALL` (`public.is_admin()`) |
| `projects` | `SELECT` only `is_active = true` | Full `ALL` (`public.is_admin()`) |
| `contact_submissions` | `INSERT` only, subject to strict `WITH CHECK` (length, email regex, no control chars except `\n`/`\r`/`\t` in `message`, `is_read = false`, `starred = false`) | Full `ALL` (`public.is_admin()`) |
| `analytics` | `INSERT` only when `link_id` references an active row in `public.links`, `event_type` is `'click'` or `'view'`, and `user_agent` `<= 512` chars without control chars | `SELECT` and `DELETE` (`public.is_admin()`) |
| `audit_logs` | Denied (`SELECT`/writes blocked) | Full `ALL` (`public.is_admin()`) |

- **`CHECK` Constraints with `NOT VALID`:**
  - On `public.contact_submissions`: `contact_submissions_name_check`, `contact_submissions_email_check`, `contact_submissions_project_type_check`, `contact_submissions_message_check`.
  - On `public.analytics`: `analytics_event_type_check`, `analytics_user_agent_check`.
  - Marked `NOT VALID` so existing historical rows will not break the migration when applied, while every new `INSERT` and `UPDATE` enforces the constraints at the database level.

### 2.6 Verification Queries Included at the Bottom of the Script
Section 6 of `supabase_security_fixes.sql` runs four read-only diagnostic queries (`A`–`D`):
- **A (`pg_tables`):** Confirms `rowsecurity = true` on all 8 tables.
- **B (`pg_policies`):** Lists all active policies, roles, commands, `USING` (`qual`), and `WITH CHECK` expressions so you can confirm zero permissive write policies remain.
- **C (`pg_proc`):** Confirms `public.is_admin()` has `prosecdef = true` and `search_path=public, auth`.
- **D (`public.admin_users`):** Displays `admin_count` and `admin_emails` so you confirm your admin account is seeded.

---

## 3. How It Was Tested

All checks below were executed on `redesign/security` after the final edits and passed cleanly without modifying `server/submissions.json` or touching any live database:

1. **Static Analysis, Syntax & Production Build:**
   - `npm run typecheck` (`tsc --noEmit`): exit `0` (`0` errors).
   - `npm run lint` (`eslint .`): exit `0` (`0` errors, `0` warnings).
   - `npx eslint --no-ignore links-app/src/context/AuthContext.jsx links-app/src/components/ProtectedRoute.jsx links-app/src/lib/supabaseClient.js` and `cli/bin/roshzen-links.js`: exit `0` (`0` errors).
   - `node --check cli/bin/roshzen-links.js && node --check server/index.js`: exit `0`.
   - `npm run build` (`vite build`): exit `0` (`3,113` modules transformed in `1.87s`).
2. **Route & Bundle Verification:**
   - Local `vite preview --port 43999` route check: `/`, `/links`, `/login`, and `/admin` all returned HTTP `200` with the SPA shell (`<div id="root">`).
   - Post-build secret & legacy scan across `src/`, `links-app/`, `cli/`, `dist/`, and `server/`: `0` server secrets (`GEMINI_API_KEY`, `SUBMISSIONS_SECRET`, `VERCEL_OIDC_TOKEN`, `TURNSTILE_SECRET_KEY`), `0` `service_role` or Google API keys, `0` hardcoded EmailJS IDs/keys, `0` hardcoded `admin@roshzen.in` / `arunroshan1003@gmail.com` candidates in main `src/`, and `0` `Alex Rivera` / `Sarah Chen` seeds.
3. **Adversarial & Bypass Verification Suite (Local / Mocked):**
   - **Auth & `AuthContext` / `ProtectedRoute` / `AdminDashboard` / `supabaseService`:** Confirmed non-admin authenticated users (`is_admin = false`), RPC HTTP errors, `PGRST202` without `admin_users` match, UID mismatch, and mid-session revocation all fail closed and call `signOut()`; confirmed `authSeqRef` prevents stale `TOKEN_REFRESHED` / in-flight `verifyAdminSession()` completions from restoring session state after `logout()`; verified SSR render of `/admin` leaks no dashboard markup.
   - **`localStorage` & Terminal `sudo rosh`:** Confirmed tampered `roshzen_admin_session` is cleared/ignored; `roshzen_local_override_*` is ignored/purged in favor of in-memory state; unsafe URLs (`javascript:`, `data:`, `vbscript:`) are stripped by `sanitizeSafeUrl()`; all 17 admin service operations reject when unauthenticated/non-admin; `adminCommands.js` fails closed offline, guards `executeConfirmedAction()` / `completeWizard()` on `isRoot`, and redacts inline passwords.
   - **CLI (`cli/bin/roshzen-links.js`) Regression Fix:** Verified against mock Supabase responses that `verifyCliAdmin()` in `login` and `requireAuthenticatedClient()` fails closed on `false`, HTTP `500`, `null`, and `PGRST202` without `admin_users` match, passes on `is_admin = true` or `PGRST202` with matching `admin_users` row, writes `0o600` session file, and clears revoked sessions.
   - **Contact Form, `saveSubmission()`, & `server/index.js` Regression Fixes:** Verified multi-key honeypot check (`website`, `honeypot`, `_gotcha` evaluated individually so `website: ""` + `honeypot: "http://spam.example"` returns HTTP `400`), `>= 1500ms` dwell check, `deferCooldown` preventing failed remote sends from locking retry for 60s while direct `saveSubmission()` (`inbox send`) still enforces cooldown, strict field length caps, CR/LF control-char neutralization, `trust proxy: 1` per-IP `X-Forwarded-For` isolation (`429` vs `400`), `32kb` JSON limit (`413`), Turnstile fail-closed (`400` when `TURNSTILE_SECRET_KEY` is set without token), `timingSafeEqual` on `/api/submissions` (`401`), and EmailJS-unset / EmailJS-outage non-masking when Supabase succeeds.
   - **SQL Static Review:** Verified all 8 tables in `supabase_security_fixes.sql` have RLS enabled, minimal `PUBLIC`/`anon` grants, `TRUNCATE`/`REFERENCES`/`TRIGGER` revoked from `authenticated`, dynamic `pg_policies` cleanup, `public.is_admin()` with `SET search_path = public, auth`, `NOT VALID` `CHECK` constraints, and verification queries.

---

## 4. What Is Still Unverified

1. **Live Supabase Database State:** Live `pg_tables`, `pg_policies`, `pg_proc`, `public.admin_users` rows, and live Supabase Auth signup configuration have not been queried or modified. Whether any legacy `USING (true)` policies still exist on production cannot be confirmed until you run `supabase_security_fixes.sql` in the Supabase Dashboard.
2. **Live Production Deployment & Cloudflare-Fronted Bundles:** Live `https://www.roshzen.in` still serves the currently deployed build until this branch is merged/deployed.
3. **Live EmailJS & Cloudflare Turnstile Flows:** EmailJS Dashboard origin allowlist / reCAPTCHA enforcement and actual EmailJS email delivery (since `VITE_EMAILJS_*` is unset locally) were not exercised live, nor was a live Cloudflare Turnstile challenge/token exchange against Cloudflare's edge.
4. **Unmodified Standalone Sub-App Admin Files (`links-app/`):** Outside the main `roshzen.in` app, unmodified files [links-app/src/components/Login.jsx](../links-app/src/components/Login.jsx#L98) and [links-app/src/components/AdminDashboard.jsx](../links-app/src/components/AdminDashboard.jsx#L219) still display `admin@roshzen.in` placeholder/fallback text, and [links-app/src/lib/linkService.js](../links-app/src/lib/linkService.js) / `AdminDashboard.jsx` do not run internal `requireVerifiedAdmin()` calls (though [links-app/src/components/ProtectedRoute.jsx](../links-app/src/components/ProtectedRoute.jsx) blocks non-admin access at the route level and `links-app` is isolated from the main bundle).
5. **Interactive End-to-End Browser Session:** Automated checks verified builds, SSR/hook logic, local HTTP API endpoints, and preview routing; an interactive real-browser login/admin/contact walkthrough against live Supabase Auth remains a manual smoke test after applying the SQL migration.

---

## 5. What You Must Do Manually

1. **Review & Run `supabase_security_fixes.sql` in Supabase:**
   - Open [supabase_security_fixes.sql](../supabase_security_fixes.sql), review every section, and paste/run it in **Supabase Dashboard -> SQL Editor -> New query**.
   - Seed your real admin account(s) in `public.admin_users` using the commented `INSERT` query at the top of the script.
   - Inspect the output of all four verification queries (`A`–`D`): confirm all 8 tables show `rls_enabled = true`, zero legacy `USING (true)` / `WITH CHECK (true)` write policies appear in `pg_policies`, `is_admin()` shows `is_security_definer = true` with `search_path=public, auth`, and `admin_users` lists only your intended admin account(s).
2. **Lock Down Supabase Auth Public Signups:**
   - In **Supabase Dashboard -> Authentication -> Providers / Sign In**, disable new user signups (if only you log in) so random visitors cannot create authenticated accounts.
3. **Rotate Exposed Historical Secrets & Scrub Git History (Critical):**
   - As documented in [docs/SECURITY.md](./SECURITY.md), `GEMINI_API_KEY`, `SUBMISSIONS_SECRET`, and the legacy master admin password existed in `.env.local` / `AuthContext.jsx` in earlier git commits prior to `5efcd7fa`. Rotate `GEMINI_API_KEY`, `SUBMISSIONS_SECRET`, and any reused legacy password immediately, and scrub git history (`git filter-repo` or BFG) + force-push if the repository remains public.
4. **Configure Optional Contact Email & Anti-Bot Env Vars:**
   - If you want email alerts via EmailJS, set `VITE_EMAILJS_SERVICE_ID`, `VITE_EMAILJS_TEMPLATE_ID`, and `VITE_EMAILJS_PUBLIC_KEY` in `.env.local` / Vercel project environment variables, and lock down allowed origins in the EmailJS Dashboard.
   - For server-enforced Turnstile CAPTCHA, create a Turnstile widget in Cloudflare and configure `VITE_TURNSTILE_SITE_KEY` (frontend) and `TURNSTILE_SECRET_KEY` (backend only, never prefixed with `VITE_`).
   - If hosting [server/index.js](../server/index.js) in production, set `VITE_API_URL` and `FRONTEND_URL` appropriately.
5. **Run a Post-Deploy Smoke Test:**
   - After deploying and running `supabase_security_fixes.sql`, verify: (a) submitting the Contact form on `/` saves cleanly to `contact_submissions` (even without EmailJS configured), (b) `/links` opens and logs clicks for active UUID links, (c) `/login` -> `/admin` and terminal `sudo rosh` work with your admin account and reject non-admin accounts, and (d) `roshzen_inquiries` in `/admin` shows real submissions without fictional seed rows.
