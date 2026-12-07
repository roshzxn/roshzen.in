# Deploying `feat/spiderverse-ui` to a Subdomain (e.g., `spiderverse.roshzen.in`)

Because this Vite app builds to root `/` (`base: '/'` in `vite.config.ts`) and uses SPA rewrites in `vercel.json`, you can host the Spider-Verse edition on any subdomain (such as `spiderverse.roshzen.in`, `comics.roshzen.in`, or `v2.roshzen.in`) without changing any build paths.

---

## Option A: Vercel Branch Domain (Recommended — Zero Duplicate Projects)

If your main `roshzen.in` site is already hosted on **Vercel**:

1. **Push this branch to GitHub:**
   ```bash
   git add .
   git commit -m "feat: spiderverse comic UI/UX overhaul and spacing polish"
   git push -u origin feat/spiderverse-ui
   ```
2. **Assign the subdomain in Vercel:**
   - Open your existing Vercel project → **Settings → Domains**
   - Click **Add** and enter `spiderverse.roshzen.in`
   - Click **Edit** next to `spiderverse.roshzen.in`
   - Under **Git Branch**, select **`feat/spiderverse-ui`** and save
3. **Add the DNS `CNAME` record** at your DNS provider (Cloudflare, Namecheap, GoDaddy, etc.):
   - **Type:** `CNAME`
   - **Name / Host:** `spiderverse`
   - **Target / Value:** `cname.vercel-dns.com`
   - **Proxy (Cloudflare):** Set to **DNS only (grey cloud)** initially until Vercel issues the SSL certificate, then optionally re-enable proxy with SSL mode **Full (strict)**.

Vercel will automatically build `feat/spiderverse-ui` whenever you push to it and serve it on `https://spiderverse.roshzen.in`!

---

## Option B: Separate Vercel / Netlify / Static Project

If you want completely separate environment variables or analytics for the subdomain:

1. Create a **new project** in Vercel/Netlify importing the same GitHub repository.
2. Set the **Production Branch** to `feat/spiderverse-ui`.
3. Build settings:
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
4. Copy your environment variables (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_API_URL`, and optional `VITE_EMAILJS_*`).
5. Add custom domain `spiderverse.roshzen.in` and point your `CNAME` record (`spiderverse`) to your host's target (`cname.vercel-dns.com` for Vercel or `<site>.netlify.app` for Netlify).

---

## Required Post-Setup Checks

### 1. Backend CORS (`server/index.js`)
- `server/index.js` now automatically allows any `https://*.roshzen.in` subdomain when `FRONTEND_URL` is unset.
- If your deployed backend explicitly sets `FRONTEND_URL`, append your subdomain to it:
  ```env
  FRONTEND_URL=https://roshzen.in,https://www.roshzen.in,https://spiderverse.roshzen.in
  ```

### 2. Supabase Authentication Redirects (for `/login` & `/admin`)
In your **Supabase Dashboard → Authentication → URL Configuration → Redirect URLs**, add:
```text
https://spiderverse.roshzen.in/**
```
This ensures admin login and session redirects on `/admin` and `/links` work cleanly on the subdomain.

### 3. Verify DNS & SSL Propagation
Once DNS updates (usually 1–5 minutes), verify:
```bash
dig spiderverse.roshzen.in CNAME +short
curl -I https://spiderverse.roshzen.in
```
