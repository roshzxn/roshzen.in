# RoshZen Portfolio (`roshzen.in`)

Personal portfolio of **Arun Roshan (RoshZen)** — CSE student, frontend & mobile app developer, video/photo editor, photographer, and YouTube live broadcast creator based in Chennai, India.

## Features
- **Classic Kinetic Studio Deck + Dual Edition:** Crisp graphite & `#E50914` theme-synced UI with an interactive terminal switch to the hidden Spider-Verse edition (`switch`).
- **Liquid Glass Navigation:** Optical Crystal Neutral `rounded-full` pill navbars on desktop and mobile with specular meniscus rims and convex droplet active indicators.
- **Edit Suite Skills (`#skills`):** Scroll-scrubbed horizontal filmstrip on desktop with live timecode ruler, IDE → Cinema viewfinder shutter transition, instant `Edit Suite ⇄ Grid` toggle, interactive domain micro-visuals (Frontend responsive preview, Git branch pulse, scrubbable NLE timeline, RAW↔Graded split slider, OBS scene switcher), and skill-to-project cross-highlighting.
- **Light-Table Blueprint Services (`#services`):** Scroll-driven sticky blueprint sheets with camera-shutter `clip-path` wipes, desktop Frame Dial, SEO/GEO/Docs readiness mockup, and one-click `#contact` project pre-selection.
- **Live GitHub Releases & APK Sync:** Automatically polls `/releases/latest` for `roshzxn/zenith-app` and `roshzxn/study-vault` (15-min `localStorage` cache with offline fallback) to keep release tags, APK download links, and file sizes up to date across the Hero deck and `#projects`.
- **Interactive Developer Terminal:** 80+ bash-style commands, mini-games, 15+ synced themes, and mobile-safe prompt focus (never pops the phone keyboard unless tapping the prompt line).
- **Admin CMS & Private Links:** Supabase-backed dynamic projects, certificates, links, and contact submissions.

## Project Structure
```text
public/
  llms.txt              # GEO context file for AI search engines
  robots.txt            # Crawler rules & sitemap reference
  sitemap.xml           # XML sitemap
  site.webmanifest      # Web app manifest
src/
  components/           # Shared UI, Terminal, StaggeredMenu, Reveal, Logo
  data/                 # Portfolio copy, projects, skills, services, certificates
  editions/classic/     # Classic Kinetic Studio Deck components & styles
  editions/spiderverse/ # Alternate Spider-Verse edition
  hooks/                # useContactForm, useGitHubReleases
  private-links/        # Supabase CMS, LinkHub, Auth, AdminDashboard
  utils/                # githubReleases, portfolioEvents, portfolioTheme, urlUtils
```

## Local Development
```bash
npm install
cp .env.example .env.local   # Add your Supabase / EmailJS values as needed
npm run dev                  # Local dev server
npm run dev:mobile           # Expose on LAN for phone testing
```

## Quality Checks & Build
```bash
npm run typecheck            # TypeScript check (tsc --noEmit)
npm run lint                 # ESLint check
npm run build                # Production Vite build (dist/)
npm run preview              # Preview production bundle locally
```

## SEO & GEO Files
- `index.html`: Canonical URL, Open Graph, standard `twitter:*` meta tags, and JSON-LD `@graph` (`Person`, `WebSite`, `OfferCatalog`, `SoftwareApplication`).
- `public/robots.txt`: Allows public indexing & AI search crawlers (`OAI-SearchBot`, `PerplexityBot`, `ClaudeBot`, `Google-Extended`); disallows `/admin`, `/login`, `/links`.
- `public/sitemap.xml`: Canonical sitemap for `https://roshzen.in/`.
- `public/llms.txt`: Plain-text structured identity/project/service summary for LLM/AI citation.
- `public/site.webmanifest`: Manifest metadata and icons.

## Deployment
Hosted on Vercel using `vercel.json` (SPA fallback rewrite + security and UTF-8 content-type headers for `llms.txt` and `sitemap.xml`).
