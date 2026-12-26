# RoshZen Portfolio (`roshzen.in`) — Phase 02 Technical & Content Audit

- **Branch:** `redesign/audit` (branched cleanly from `main` at `603eead5`)
- **Remote Origin:** `https://github.com/roshzxn/roshzen.in.git`
- **Audit Scope:** Read-only code, build, SEO/accessibility/mobile, live DNS/HTTP header, and content audit. No application source files or packages were modified, `main` was untouched, and nothing was pushed or deployed.
- **Audit Date:** 2026-12-26 (IST)

---

## 1. Framework, Versions, Folder Structure, Routes & Hosting Setup

### 1.1 Runtime & Main Web App Versions ([package.json](file:///home/arun-roshan-gj/Projects/mif/roshzen.in/package.json), [package-lock.json](file:///home/arun-roshan-gj/Projects/mif/roshzen.in/package-lock.json))
- **Node / npm (audit environment):** Node `v24.22.1`, npm `11.19.1`
- **Build & Tooling:**
  - `vite`: `^8.3.2` (installed `8.3.2`, Rolldown bundler)
  - `@vitejs/plugin-react`: `^6.1.2` (installed `6.1.2`)
  - `typescript`: `^7.0.2` (installed `7.0.2`, `strict: true`, `allowJs: true` in [tsconfig.json](file:///home/arun-roshan-gj/Projects/mif/roshzen.in/tsconfig.json))
  - `tailwindcss` / `@tailwindcss/vite`: `^4.3.2` (installed `4.3.3`, Tailwind CSS v4)
  - `eslint`: `^10.12.0` (`@eslint/js` `10.0.1`, `eslint-plugin-react-hooks` `^7.1.1`, `eslint-plugin-react-refresh` `^0.5.7`, `globals` `^17.13.0`)
  - `concurrently`: `^10.0.5`
- **Frontend Dependencies:**
  - `react` / `react-dom`: `^19.3.0` (installed `19.3.0`)
  - `motion`: `^12.43.0` (installed `12.43.0`, imported via `motion/react`)
  - `gsap`: `^3.15.0` (installed `3.15.0`, used in `StaggeredMenu`)
  - `lucide-react`: `^1.52.0` (installed `1.52.0`)
  - `@supabase/supabase-js`: `^2.117.2` (installed `2.117.2`)
  - `@emailjs/browser`: `^4.4.1` (installed `4.4.1`)
  - `mathjs`: `^15.2.0` (installed `15.2.0`, dynamically imported from `mathjs/number` in terminal `calc`)
- **Backend / API Dependencies (root `package.json`):**
  - `express`: `^5.2.1` (installed `5.2.1`)
  - `@google/genai`: `^2.27.0` (installed `2.27.0`)
  - `cors`: `^2.8.6`, `dotenv`: `^18.0.5`
- **Sub-Projects in Repository:**
  - `links-app/` ([links-app/package.json](file:///home/arun-roshan-gj/Projects/mif/roshzen.in/links-app/package.json)): Standalone Vite + React `^19.2.7` + `react-router-dom` `^7.3.0` + `@supabase/supabase-js` `^2.49.1` + Tailwind `^4.3.2` + Vite `^8.1.1` app (excluded from root ESLint).
  - `cli/` ([cli/package.json](file:///home/arun-roshan-gj/Projects/mif/roshzen.in/cli/package.json)): `roshzen-links@1.0.0` Node CLI (`commander` `^13.1.0`, `@supabase/supabase-js` `^2.49.1`, `dotenv` `^17.4.2`, `open` `^10.1.0`).
  - `ai_agent/` & `agent.py` & [requirements.txt](file:///home/arun-roshan-gj/Projects/mif/roshzen.in/requirements.txt): Python standard-library ReAct agent + tutorial (`# No external Python dependencies required`).

### 1.2 Folder Structure
```text
roshzen.in/
├── .env.example                 # Template env vars (frontend VITE_* + backend secrets)
├── .env.local                   # Local env overrides (gitignored)
├── .vercel/repo.json            # Vercel project link (prj_zUB1NDU9Dxo7bBJFGwd2vhNMtGBW)
├── index.html                   # SPA shell, SEO/OG/Twitter tags, JSON-LD, Google Fonts
├── package.json / package-lock.json
├── vite.config.ts               # Vite + React + Tailwind v4 + manual chunking
├── tsconfig.json                # ES2022 strict TS config with allowJs: true
├── eslint.config.js             # ESLint flat config (targets **/*.{js,jsx} only)
├── vercel.json                  # Catch-all SPA rewrite -> /index.html
├── supabase_master_setup.sql    # Idempotent Postgres schema + RLS + seeds
├── supabase_schema_update.sql   # Incremental schema migration script
├── SUBDOMAIN_GUIDE.md           # Subdomain deployment instructions
├── TERMINAL_COMMANDS.md         # Terminal command reference doc
├── public/
│   ├── AR Logo.png              # 1024x1024 PNG (1.2 MB / 1,190,205 B)
│   ├── AR-resume.pdf            # 2-page PDF (102 KB / 104,234 B; page 2 blank)
│   ├── _redirects               # Netlify-style SPA fallback rule
│   └── .htaccess                # Apache mod_rewrite SPA fallback rule
├── src/
│   ├── main.tsx                 # React 19 createRoot mount
│   ├── App.tsx                  # Route resolver, edition switcher, CMS data loader
│   ├── Index.css                # Tailwind v4 entry, fonts, base scrollbar/theme rules
│   ├── vite-env.d.ts
│   ├── assets/
│   │   └── arun-roshan-avatar.webp  # 1086x1448 WebP portrait (67.89 kB bundled)
│   ├── types/portfolio.ts       # TS interfaces (Project, Certificate, CertificateItem, etc.)
│   ├── data/
│   │   ├── portfolio.ts         # Nav, heroStats, skillGroups, default projects, journey, services, socials
│   │   ├── certificates.ts      # Empty defaultCertificates = []
│   │   └── spiderverseIssues.ts # 5 comic issues, 3 dimensions, service->projectType map
│   ├── hooks/
│   │   ├── useContactForm.ts    # Contact validation + Supabase/EmailJS/Express submit
│   │   └── useModalEscapeAndLock.ts
│   ├── utils/
│   │   ├── portfolioTheme.ts    # 18-theme palette & Tailwind --color-red-* CSS var sync
│   │   ├── portfolioEvents.ts   # Cross-component CustomEvents & local-override flags
│   │   ├── urlUtils.ts          # sanitizeSafeUrl & resolveApiBaseUrl
│   │   └── aiKnowledgeEngine.js # Offline rule-based AI responder
│   ├── components/
│   │   ├── TypingTerminal.tsx   # Wrapper exporting terminal/Terminal
│   │   ├── CertificateInspectModal.tsx
│   │   ├── MouseSpotlight.tsx
│   │   ├── Reveal.tsx
│   │   ├── StaggeredMenu.jsx / .css
│   │   └── terminal/
│   │       ├── Terminal.jsx, TerminalInput.jsx, TerminalHistory.jsx, terminal.css
│   │       ├── command.js, adminCommands.js, theme.js, vfs.js, sound.js
│   │       ├── InteractiveComponents.jsx
│   │       └── TerminalGames.jsx
│   ├── editions/
│   │   ├── classic/             # ClassicPortfolio + 14 section/UI components + classic.css
│   │   └── spiderverse/         # SpiderversePortfolio (lazy) + 16 comic/HUD components + spiderverse.css
│   └── private-links/           # Integrated LinkHub, AuthContext, Login, ProtectedRoute, AdminDashboard
├── server/
│   ├── index.js                 # Express 5 API (/api/chat, /api/contact, /api/submissions, /api/health)
│   └── submissions.json         # Local file store for Express contact submissions (gitignored)
├── links-app/                   # Legacy/standalone React Router LinkHub Vite sub-app
├── cli/                         # roshzen-links Node CLI
└── ai_agent/ + agent.py + chat.js  # Standalone Python ReAct agent & Node Gemini CLI script
```

### 1.3 Routes
**Frontend SPA Routes ([src/App.tsx](file:///home/arun-roshan-gj/Projects/mif/roshzen.in/src/App.tsx), `resolveRouteFromLocation()`):**
No router library (`react-router-dom`) is used in the main app; routing reads `window.location.pathname` and `window.location.hash` with `hashchange`/`popstate` listeners:
- `/` (and any unmatched path): Renders Portfolio (`ClassicPortfolio` by default; `SpiderversePortfolio` session-only via terminal `switch` command).
- `/links`, `/private-links`, `#links`: Lazy-loads `LinkTreePublic`.
- `/login`, `/private-links/login`, `#login`: Lazy-loads `Login`.
- `/admin`, `/admin/<tab>`, `/private-links/admin`, `#admin`, `#admin/<tab>`: Lazy-loads `ProtectedRoute` -> `AdminDashboard` (stores sub-tab via `setPendingAdminTab`).

**Express API Routes ([server/index.js](file:///home/arun-roshan-gj/Projects/mif/roshzen.in/server/index.js)):**
- `POST /api/chat` — Gemini (`gemini-2.0-flash`, fallback `gemini-1.5-flash`) terminal AI endpoint (rate-limited: 20 req / 60s / IP).
- `POST /api/contact` — Validates & writes submissions to `server/submissions.json` (10 req / 15m / IP).
- `GET /api/submissions` — Returns `submissions.json` when `X-Submissions-Secret` matches `SUBMISSIONS_SECRET` via `timingSafeEqual` (30 req / 5m / IP).
- `GET /api/health` — Returns `{ status: 'ok', time }`.
- `GET {/*path}` — Serves `dist/index.html` if `dist/` exists.

**Standalone Sub-App Routes ([links-app/src/App.jsx](file:///home/arun-roshan-gj/Projects/mif/roshzen.in/links-app/src/App.jsx)):**
Uses `react-router-dom` with `/`, `/login`, `/admin`, and `* -> /`.

### 1.4 Hosting Setup
- **Frontend Hosting:** Linked to Vercel project `roshzen.in` (`prj_zUB1NDU9Dxo7bBJFGwd2vhNMtGBW`, org `team_Niios8zPhch95fXBNMuaJjUT` in [.vercel/repo.json](file:///home/arun-roshan-gj/Projects/mif/roshzen.in/.vercel/repo.json)) with catch-all SPA rewrite in [vercel.json](file:///home/arun-roshan-gj/Projects/mif/roshzen.in/vercel.json).
- **CDN / DNS Fronting (Live Verified):** Live DNS/HTTPS traffic routes through **Cloudflare** (`server: cloudflare`, `cf-ray`) in front of **Vercel** (`x-vercel-cache: HIT`, `x-vercel-id: sin1::...`, HSTS `max-age=63072000`). Apex `roshzen.in` redirects `308` to `https://www.roshzen.in/`.
- **Alternative Static Hosting Artifacts:** [public/_redirects](file:///home/arun-roshan-gj/Projects/mif/roshzen.in/public/_redirects) (Netlify) and [public/.htaccess](file:///home/arun-roshan-gj/Projects/mif/roshzen.in/public/.htaccess) (Apache) are also bundled into `dist/`.
- **Subdomain Support:** [SUBDOMAIN_GUIDE.md](file:///home/arun-roshan-gj/Projects/mif/roshzen.in/SUBDOMAIN_GUIDE.md) documents hosting `feat/spiderverse-ui` on `spiderverse.roshzen.in`; [server/index.js](file:///home/arun-roshan-gj/Projects/mif/roshzen.in/server/index.js) permits `https://*.roshzen.in` origins by default when `FRONTEND_URL` is unset.
- **Database / Auth:** Supabase (`@supabase/supabase-js`) with `profiles`, `links`, `certificates`, `projects`, `contact_submissions`, `analytics`, and `admin_users` tables + `public.is_admin()` RLS policies ([supabase_master_setup.sql](file:///home/arun-roshan-gj/Projects/mif/roshzen.in/supabase_master_setup.sql)). Gracefully falls back to `localStorage` + static seeds when unconfigured.
- **Backend Server Status:** Express server runs separately (`npm run server` on port `3001`); no Vercel serverless `/api` directory exists in the repo, and `resolveApiBaseUrl()` in [src/utils/urlUtils.ts](file:///home/arun-roshan-gj/Projects/mif/roshzen.in/src/utils/urlUtils.ts) automatically skips `/api/*` calls on remote origins if `VITE_API_URL` is unset or points to `localhost`.

---

## 2. Every Working Feature & File Location

### 2.1 Dual Portfolio Editions
- **Classic Edition (`default` on page load):**
  - Shell & background (radial gradient, tech grid, binary drift, scanline): [ClassicPortfolio.tsx](file:///home/arun-roshan-gj/Projects/mif/roshzen.in/src/editions/classic/ClassicPortfolio.tsx), [classic.css](file:///home/arun-roshan-gj/Projects/mif/roshzen.in/src/editions/classic/classic.css)
  - Entry preloader (0–100% circular HUD, `sessionStorage` once-per-session, Esc/Enter/Space/Skip dismiss, reduced-motion skip): [ClassicPreloader.jsx](file:///home/arun-roshan-gj/Projects/mif/roshzen.in/src/editions/classic/ClassicPreloader.jsx)
  - Desktop scrollspy navbar + Mobile `StaggeredMenu` drawer: [ClassicNavbar.tsx](file:///home/arun-roshan-gj/Projects/mif/roshzen.in/src/editions/classic/ClassicNavbar.tsx), [StaggeredMenu.jsx](file:///home/arun-roshan-gj/Projects/mif/roshzen.in/src/components/StaggeredMenu.jsx)
  - Hero with typing roles, marquee strip, WebP avatar card, embedded interactive `TypingTerminal`, and `heroStats`: [ClassicHero.tsx](file:///home/arun-roshan-gj/Projects/mif/roshzen.in/src/editions/classic/ClassicHero.tsx)
  - Sections: [ClassicAbout.tsx](file:///home/arun-roshan-gj/Projects/mif/roshzen.in/src/editions/classic/ClassicAbout.tsx), [ClassicSkills.tsx](file:///home/arun-roshan-gj/Projects/mif/roshzen.in/src/editions/classic/ClassicSkills.tsx), [ClassicProject.tsx](file:///home/arun-roshan-gj/Projects/mif/roshzen.in/src/editions/classic/ClassicProject.tsx) (tech-tag filters + 3D pointer tilt/glow), [ClassicCertificates.tsx](file:///home/arun-roshan-gj/Projects/mif/roshzen.in/src/editions/classic/ClassicCertificates.tsx) (issuer filters, copy ID, modal preview), [ClassicJourney.tsx](file:///home/arun-roshan-gj/Projects/mif/roshzen.in/src/editions/classic/ClassicJourney.tsx), [ClassicServices.tsx](file:///home/arun-roshan-gj/Projects/mif/roshzen.in/src/editions/classic/ClassicServices.tsx), [ClassicContact.tsx](file:///home/arun-roshan-gj/Projects/mif/roshzen.in/src/editions/classic/ClassicContact.tsx), [ClassicFooter.tsx](file:///home/arun-roshan-gj/Projects/mif/roshzen.in/src/editions/classic/ClassicFooter.tsx)
  - Visual polish: [ClassicCustomCursor.tsx](file:///home/arun-roshan-gj/Projects/mif/roshzen.in/src/editions/classic/ClassicCustomCursor.tsx), [MouseSpotlight.tsx](file:///home/arun-roshan-gj/Projects/mif/roshzen.in/src/components/MouseSpotlight.tsx), [ClassicScrollIndicator.tsx](file:///home/arun-roshan-gj/Projects/mif/roshzen.in/src/editions/classic/ClassicScrollIndicator.tsx), [ClassicBackToTop.tsx](file:///home/arun-roshan-gj/Projects/mif/roshzen.in/src/editions/classic/ClassicBackToTop.tsx), [Reveal.tsx](file:///home/arun-roshan-gj/Projects/mif/roshzen.in/src/components/Reveal.tsx)
- **Spider-Verse Edition (activated via terminal `switch` / `switch spiderverse`, lazy-loaded):**
  - Orchestrator (`spread` 5-issue comic mode with `ArrowLeft`/`ArrowRight` navigation vs `scroll` mode, dimensional portal transition overlay, `PORTAL JUMP` toast): [SpiderversePortfolio.tsx](file:///home/arun-roshan-gj/Projects/mif/roshzen.in/src/editions/spiderverse/SpiderversePortfolio.tsx), [spiderverse.css](file:///home/arun-roshan-gj/Projects/mif/roshzen.in/src/editions/spiderverse/spiderverse.css), [spiderverseIssues.ts](file:///home/arun-roshan-gj/Projects/mif/roshzen.in/src/data/spiderverseIssues.ts)
  - Dynamic multiverse SVG/hex backdrops (`E-1610` web, `E-65` rings, `E-928` hex grid): [MultiverseBackdrop.tsx](file:///home/arun-roshan-gj/Projects/mif/roshzen.in/src/editions/spiderverse/MultiverseBackdrop.tsx)
  - HUD Navbar + Bottom `IssueDock` + Slide-up `HoloTerminalDrawer` (supports global `'t'` shortcut): [SpiderverseNavbar.tsx](file:///home/arun-roshan-gj/Projects/mif/roshzen.in/src/editions/spiderverse/SpiderverseNavbar.tsx), [IssueDock.tsx](file:///home/arun-roshan-gj/Projects/mif/roshzen.in/src/editions/spiderverse/IssueDock.tsx), [HoloTerminalDrawer.tsx](file:///home/arun-roshan-gj/Projects/mif/roshzen.in/src/editions/spiderverse/HoloTerminalDrawer.tsx)
  - Comic Hero with Miles/Gwen/2099 live dimension switcher: [SpiderverseHero.tsx](file:///home/arun-roshan-gj/Projects/mif/roshzen.in/src/editions/spiderverse/SpiderverseHero.tsx)
  - Case deck + Spotlight + `ProjectDossierModal`: [SpiderverseProject.tsx](file:///home/arun-roshan-gj/Projects/mif/roshzen.in/src/editions/spiderverse/SpiderverseProject.tsx), [ProjectDossierModal.tsx](file:///home/arun-roshan-gj/Projects/mif/roshzen.in/src/editions/spiderverse/ProjectDossierModal.tsx)
  - Services prefilling Contact `projectType`: [SpiderverseServices.tsx](file:///home/arun-roshan-gj/Projects/mif/roshzen.in/src/editions/spiderverse/SpiderverseServices.tsx), [SpiderverseContact.tsx](file:///home/arun-roshan-gj/Projects/mif/roshzen.in/src/editions/spiderverse/SpiderverseContact.tsx)
  - Remaining Spider-Verse views: [SpiderverseAbout.tsx](file:///home/arun-roshan-gj/Projects/mif/roshzen.in/src/editions/spiderverse/SpiderverseAbout.tsx), [SpiderverseSkills.tsx](file:///home/arun-roshan-gj/Projects/mif/roshzen.in/src/editions/spiderverse/SpiderverseSkills.tsx), [SpiderverseJourney.tsx](file:///home/arun-roshan-gj/Projects/mif/roshzen.in/src/editions/spiderverse/SpiderverseJourney.tsx), [SpiderverseCertificates.tsx](file:///home/arun-roshan-gj/Projects/mif/roshzen.in/src/editions/spiderverse/SpiderverseCertificates.tsx), [SpiderverseFooter.tsx](file:///home/arun-roshan-gj/Projects/mif/roshzen.in/src/editions/spiderverse/SpiderverseFooter.tsx), [SpiderverseCustomCursor.tsx](file:///home/arun-roshan-gj/Projects/mif/roshzen.in/src/editions/spiderverse/SpiderverseCustomCursor.tsx), [SpiderverseScrollIndicator.tsx](file:///home/arun-roshan-gj/Projects/mif/roshzen.in/src/editions/spiderverse/SpiderverseScrollIndicator.tsx), [SpiderverseBackToTop.tsx](file:///home/arun-roshan-gj/Projects/mif/roshzen.in/src/editions/spiderverse/SpiderverseBackToTop.tsx)

### 2.2 Interactive Terminal CLI, VFS, Sound Synth, AI Co-Pilot, Games & Root Shell
- **Core Shell & Input/History:** [Terminal.jsx](file:///home/arun-roshan-gj/Projects/mif/roshzen.in/src/components/terminal/Terminal.jsx), [TerminalInput.jsx](file:///home/arun-roshan-gj/Projects/mif/roshzen.in/src/components/terminal/TerminalInput.jsx), [TerminalHistory.jsx](file:///home/arun-roshan-gj/Projects/mif/roshzen.in/src/components/terminal/TerminalHistory.jsx), [terminal.css](file:///home/arun-roshan-gj/Projects/mif/roshzen.in/src/components/terminal/terminal.css)
  - BIOS boot animation (`roshzen_visited`), typewriter welcome, `localStorage` command history (`roshzen_term_history`, max 100), Tab autocomplete with LCP + cycling, `;` and `&&` command chaining, `Ctrl+C`/`L`/`D`/`Z`/`U`/`K`/`W`/`A`/`E`, global `'t'` shortcut, fullscreen portal (`dt-fullscreen-root`), CRT scanline toggle (`crt`), Matrix rain (`matrix`/`stop`).
  - *Note:* Quick-action pill bar in `TerminalInput.jsx` is present in code but deactivated via `ENABLE_QUICK_ACTIONS = false`.
- **Command Registry & Virtual File System:** [command.js](file:///home/arun-roshan-gj/Projects/mif/roshzen.in/src/components/terminal/command.js), [vfs.js](file:///home/arun-roshan-gj/Projects/mif/roshzen.in/src/components/terminal/vfs.js)
  - Live-synced `projects`, `project <ref>`, `certificates`/`certs` queries; portfolio info & navigation (`open`, `goto`, `roshzen-links`); `localStorage`-persisted VFS (`roshzen_vfs`: `pwd`, `ls`, `cd`, `mkdir`, `touch`, `rm`, `rmdir`, `cp`, `mv`, `tree`, `cat`, `head`, `tail`, `wc`, `grep`, `find`, `chmod`, `chown`); Unix tools (`sed`, `awk`, `sort`, `uniq`, `tr`, `tee`, `diff`, `df`, `free`, `who`, `id`, `groups`, `alias`, `export`, `basename`, `dirname`); `calc` via dynamic `mathjs/number` + recursive fallback; `download`; `runall` batch runner.
- **Procedural Audio & Lo-Fi Synth:** [sound.js](file:///home/arun-roshan-gj/Projects/mif/roshzen.in/src/components/terminal/sound.js)
  - Web Audio API synthesizer (muted on initial page load; typing clicks, enter, error, boot, access granted/denied, notification, and 4-chord ambient Lo-Fi generator).
- **Rich Embedded Components & Mini-Games:**
  - [InteractiveComponents.jsx](file:///home/arun-roshan-gj/Projects/mif/roshzen.in/src/components/terminal/InteractiveComponents.jsx): `LiveClock`, `Stopwatch`, `FakeHacker`, `QrCodeGenerator` (`api.qrserver.com` + `quickchart.io` fallback), `InteractiveContactCard`, `LoFiPlayerCard`, `GitHubCard`, and `AiChatBox` (calls `POST /api/chat` with 3.5s timeout, seamlessly falling back to [aiKnowledgeEngine.js](file:///home/arun-roshan-gj/Projects/mif/roshzen.in/src/utils/aiKnowledgeEngine.js)).
  - [TerminalGames.jsx](file:///home/arun-roshan-gj/Projects/mif/roshzen.in/src/components/terminal/TerminalGames.jsx): 7 playable games — `TicTacToeGame`, `SnakeGame`, `PongGame`, `MemoryGame`, `Game2048`, `DeveloperQuizGame` (persists `roshzen_quiz_highscore`), and `TypingSpeedGame`.
- **Root / Godmode Admin Shell:** [adminCommands.js](file:///home/arun-roshan-gj/Projects/mif/roshzen.in/src/components/terminal/adminCommands.js)
  - Hidden root commands (`sudo rosh`, `godmode`, `godhelp`, `admin gui`, `proj`, `certs`, `link`, `inbox`, `profile`, `analytics`, `backup`, `db`, `nav`, `ui`) authenticating via `AuthContext.login()`, supporting masked password prompts, multi-step creation wizards, delete confirmations, password redaction in history, and live portfolio sync.

### 2.3 Universal Theme Synchronization Engine
- [portfolioTheme.ts](file:///home/arun-roshan-gj/Projects/mif/roshzen.in/src/utils/portfolioTheme.ts) & [theme.js](file:///home/arun-roshan-gj/Projects/mif/roshzen.in/src/components/terminal/theme.js):
  - **18 synced themes** (`default`, `red`, `green`, `blue`, `amber`, `purple`, `cyan`, `cyber`, `matrix`, `dracula`, `github`, `vscode`, `nord`, `synthwave`, `tokyo`, `spiderverse`, `gwen`, `2099`).
  - Persists uniformly to `roshzen_portfolio_theme`, `portfolio-theme`, and `roshzen_term_theme`; injects `--portfolio-*`, `--sv-*`, and Tailwind v4 `--color-red-50..950` CSS variables onto `:root`; emits `portfolio-theme-change` so Navbar, `StaggeredMenu`, Terminal, and Spider-Verse FX update in sync.
  - Triggerable via terminal `theme <name|random|reset>`, terminal header theme pill, or Spider-Verse dimension buttons.

### 2.4 Resume Download
- Static PDF served from [public/AR-resume.pdf](file:///home/arun-roshan-gj/Projects/mif/roshzen.in/public/AR-resume.pdf):
  - `<a href="/AR-resume.pdf" download="Arun_Roshan_Resume.pdf">` in [ClassicNavbar.tsx](file:///home/arun-roshan-gj/Projects/mif/roshzen.in/src/editions/classic/ClassicNavbar.tsx), [ClassicHero.tsx](file:///home/arun-roshan-gj/Projects/mif/roshzen.in/src/editions/classic/ClassicHero.tsx), [SpiderverseNavbar.tsx](file:///home/arun-roshan-gj/Projects/mif/roshzen.in/src/editions/spiderverse/SpiderverseNavbar.tsx), and [SpiderverseHero.tsx](file:///home/arun-roshan-gj/Projects/mif/roshzen.in/src/editions/spiderverse/SpiderverseHero.tsx).
  - Terminal triggers: `resume`, `cv`, `download resume`, `open resume` in [command.js](file:///home/arun-roshan-gj/Projects/mif/roshzen.in/src/components/terminal/command.js).
  - LinkHub link #6 in [supabaseService.js](file:///home/arun-roshan-gj/Projects/mif/roshzen.in/src/private-links/lib/supabaseService.js) (`https://www.roshzen.in/AR-resume.pdf`).

### 2.5 Contact Form & Submissions Pipeline
- Shared hook [useContactForm.ts](file:///home/arun-roshan-gj/Projects/mif/roshzen.in/src/hooks/useContactForm.ts) used by both [ClassicContact.tsx](file:///home/arun-roshan-gj/Projects/mif/roshzen.in/src/editions/classic/ClassicContact.tsx) and [SpiderverseContact.tsx](file:///home/arun-roshan-gj/Projects/mif/roshzen.in/src/editions/spiderverse/SpiderverseContact.tsx).
- Validates non-empty Name/Email/Message and email regex, then runs `Promise.allSettled` across **3 paths**:
  1. [submissionService.js](file:///home/arun-roshan-gj/Projects/mif/roshzen.in/src/private-links/lib/submissionService.js): Inserts into Supabase `contact_submissions` (if configured) and saves to `localStorage` (`roshzen_inquiries`).
  2. `@emailjs/browser`: Sends email using `VITE_EMAILJS_*` or hardcoded public fallback IDs (`service_eo8uktg`, `template_mlzrdgm`, `rhqTqDs_ZjQQv3mBy`). *Important:* UI success/error depends exclusively on `emailResult`; if EmailJS fails while Supabase/backend succeeds, the user sees an error banner noting inbox save succeeded.
  3. `POST ${apiUrl}/api/contact` in [server/index.js](file:///home/arun-roshan-gj/Projects/mif/roshzen.in/server/index.js): Skipped on remote hosts when `VITE_API_URL` is localhost/unset; otherwise persists to `server/submissions.json`.

### 2.6 Certificates Inspection, Private LinkHub, Auth & Admin CMS
- **Credential Lightbox:** [CertificateInspectModal.tsx](file:///home/arun-roshan-gj/Projects/mif/roshzen.in/src/components/CertificateInspectModal.tsx) with Esc/scroll-lock (`useModalEscapeAndLock.ts`) and URL sanitization (`sanitizeSafeUrl`).
- **Private LinkHub (`/links`):** [LinkTreePublic.jsx](file:///home/arun-roshan-gj/Projects/mif/roshzen.in/src/private-links/components/LinkTreePublic.jsx), [ProfileHeader.jsx](file:///home/arun-roshan-gj/Projects/mif/roshzen.in/src/private-links/components/ProfileHeader.jsx), [LinkCard.jsx](file:///home/arun-roshan-gj/Projects/mif/roshzen.in/src/private-links/components/LinkCard.jsx), [supabaseService.js](file:///home/arun-roshan-gj/Projects/mif/roshzen.in/src/private-links/lib/supabaseService.js) (records click events to Supabase `analytics`).
- **Auth & Protected Admin CMS (`/login`, `/admin`):** [AuthContext.jsx](file:///home/arun-roshan-gj/Projects/mif/roshzen.in/src/private-links/context/AuthContext.jsx), [Login.jsx](file:///home/arun-roshan-gj/Projects/mif/roshzen.in/src/private-links/components/Login.jsx), [ProtectedRoute.jsx](file:///home/arun-roshan-gj/Projects/mif/roshzen.in/src/private-links/components/ProtectedRoute.jsx), [AdminDashboard.jsx](file:///home/arun-roshan-gj/Projects/mif/roshzen.in/src/private-links/components/AdminDashboard.jsx) (8 tabs: Certificates, Projects + master Custom Projects toggle, Links, Inquiries inbox, Profile, Analytics, Backup & Tools JSON export/import/reset, Live Hub preview), backed by [projectService.js](file:///home/arun-roshan-gj/Projects/mif/roshzen.in/src/private-links/lib/projectService.js), [certificateService.js](file:///home/arun-roshan-gj/Projects/mif/roshzen.in/src/private-links/lib/certificateService.js), and [linkService.js](file:///home/arun-roshan-gj/Projects/mif/roshzen.in/src/private-links/lib/linkService.js).

---

## 3. Build, Typecheck, Lint & Bundle Sizes

Executed on `redesign/audit` in `/home/arun-roshan-gj/Projects/mif/roshzen.in`:

| Check | Command | Exit Code | Errors / Warnings | Notes |
| :--- | :--- | :---: | :--- | :--- |
| TypeScript | `npm run typecheck` (`tsc --noEmit`) | `0` | `0` errors, `0` warnings | Strict mode enabled (`allowJs: true`) |
| ESLint | `npm run lint` (`eslint .`) | `0` | `0` errors, `0` warnings | **Blind spot:** [eslint.config.js](file:///home/arun-roshan-gj/Projects/mif/roshzen.in/eslint.config.js) only matches `**/*.{js,jsx}` — `.ts`/`.tsx` files are not linted (`react-hooks/set-state-in-effect` and `react-hooks/purity` are disabled) |
| Production Build | `npm run build` (`vite build`) | `0` | `0` errors, `0` warnings | `vite v8.3.2`, 3,113 modules transformed in `1.12s` |

### 3.1 `dist/` Build Output & Bundle Sizes
| Output File | Raw Size (Vite) | Gzip Size | Load Timing / Notes |
| :--- | ---: | ---: | :--- |
| `dist/index.html` | `4.23 kB` | `1.37 kB` | Entry HTML with 5 modulepreload links |
| `dist/assets/index-CbXiOw2i.css` | `173.82 kB` | `25.91 kB` | Global + Classic + Terminal + Tailwind CSS |
| `dist/assets/SpiderversePortfolio-BfQ2Tkc2.css` | `16.39 kB` | `3.40 kB` | Lazy-loaded with Spider-Verse |
| `dist/assets/index-BzWI9pUJ.js` | `269.68 kB` | `77.19 kB` | Main app + Classic + Terminal + services |
| `dist/assets/vendor-supabase-Bl13M3oS.js` | `214.17 kB` | `55.01 kB` | Preloaded eagerly on entry |
| `dist/assets/vendor-animation-DEZAZ5EZ.js` | `212.55 kB` | `74.01 kB` | `motion` + `gsap`, preloaded eagerly |
| `dist/assets/vendor-react-GkMctIBb.js` | `210.63 kB` | `65.69 kB` | React 19 + ReactDOM, preloaded eagerly |
| `dist/assets/vendor-lucide--IM2s09j.js` | `25.03 kB` | `8.87 kB` | Lucide icons, preloaded eagerly |
| `dist/assets/rolldown-runtime-B0Z9INg1.js` | `0.90 kB` | `0.51 kB` | Rolldown helper runtime |
| `dist/assets/vendor-mathjs-Cn0J-uCj.js` | `408.22 kB` | `116.17 kB` | Dynamic import only on `calc`/`eval`/`runall` |
| `dist/assets/SpiderversePortfolio-nfl6n8OU.js` | `79.95 kB` | `18.87 kB` | Lazy-loaded on `switch` |
| `dist/assets/AdminDashboard-CP-GSvFQ.js` | `60.05 kB` | `10.26 kB` | Lazy-loaded on `/admin` |
| `dist/assets/TerminalGames-BF4FKzfp.js` | `38.96 kB` | `10.94 kB` | Lazy-loaded on game commands |
| `dist/assets/InteractiveComponents-CLOwO9vj.js` | `33.47 kB` | `9.58 kB` | Lazy-loaded on `ask`/`qr`/`clock`/etc. |
| `dist/assets/LinkTreePublic--07FJ7GN.js` | `8.47 kB` | `3.17 kB` | Lazy-loaded on `/links` |
| `dist/assets/Login-CuNEPLxZ.js` | `5.51 kB` | `1.94 kB` | Lazy-loaded on `/login` |
| `dist/assets/ProtectedRoute-D8QNj9IB.js` | `0.66 kB` | `0.44 kB` | Lazy-loaded on `/admin` |
| `dist/assets/arun-roshan-avatar-bPHMA576.webp` | `67.89 kB` | — | Hero avatar (`1086x1448` WebP) |
| `dist/AR Logo.png` (copied from `public/`) | `1,190,205 B` (`1.2M` ls) | — | Heavy 1024x1024 PNG used for favicon & `og:image` |
| `dist/AR-resume.pdf` (copied from `public/`) | `104,234 B` (`102K` ls) | — | 2-page PDF |

- **Initial Landing Eager JS:** `~932.96 kB` raw (`~281.28 kB` gzip) across `index`, `vendor-react`, `vendor-animation`, `vendor-supabase`, `vendor-lucide`, and `rolldown-runtime`, plus `173.82 kB` CSS (`25.91 kB` gzip). Notably, `Terminal` (`command.js` + `adminCommands.js` + `vfs.js`) is statically imported via `ClassicHero -> TypingTerminal -> terminal/Terminal`, pulling the terminal & admin-command bundles into the initial main chunk on Classic load (`HoloTerminalDrawer` in Spider-Verse lazy-loads it).

---

## 4. Canonical/www, Meta Tags, Accessibility & Mobile Layout

### 4.1 Live Canonical / `www` Behavior
Observed live on `2026-12-26` via `curl -sIL`:
- `http://roshzen.in` -> `308` -> `https://roshzen.in/` -> `308` -> `https://www.roshzen.in/` -> `200 OK`
- `http://www.roshzen.in` -> `308` -> `https://www.roshzen.in/` -> `200 OK`
- `https://roshzen.in` -> `308` -> `https://www.roshzen.in/` -> `200 OK`
- `https://www.roshzen.in/robots.txt` & `https://www.roshzen.in/sitemap.xml` -> both return `HTTP/2 200` with `content-type: text/html; charset=utf-8` and `content-disposition: inline; filename="index.html"` because `public/` lacks `robots.txt`/`sitemap.xml` and `vercel.json` rewrites `/(.*)` to `/index.html`.
- **Canonical / `www` Conflict:** Live production enforces **`https://www.roshzen.in/`** via `308` redirect, whereas [index.html](file:///home/arun-roshan-gj/Projects/mif/roshzen.in/index.html) declares `<link rel="canonical" href="https://roshzen.in" />`, `og:url="https://roshzen.in"`, `twitter:url="https://roshzen.in"`, `og:image="https://roshzen.in/AR%20Logo.png"`, and JSON-LD `"url": "https://roshzen.in"`. Codebase URLs are split too (`portfolio.ts` and `aiKnowledgeEngine.js` use `https://roshzen.in`, while `supabaseService.js` LinkHub defaults use `https://www.roshzen.in`).

### 4.2 Meta Tags & SEO ([index.html](file:///home/arun-roshan-gj/Projects/mif/roshzen.in/index.html))
- **Present:** `<title>`, `meta[name="title"]`, `description`, `keywords`, `author`, `robots="index, follow"`, `canonical`, `theme-color="#050505"`, Open Graph tags (`og:type`, `og:url`, `og:title`, `og:description`, `og:image`), Twitter tags, and Schema.org `Person` JSON-LD.
- **Issues Found:**
  1. **Canonical & `og:url` mismatch** with live `https://www.roshzen.in/` redirect (above).
  2. **Twitter meta attribute typo:** Uses `property="twitter:card"`, `property="twitter:url"`, `property="twitter:title"`, `property="twitter:description"`, `property="twitter:image"` instead of standard `name="twitter:*"`.
  3. **Oversized square `og:image`:** `/AR Logo.png` is `1024x1024` (`1.19 MB`) with a space in the filename (`%20`), rather than a compressed `1200x630` card for `summary_large_image`.
  4. **Static SPA metadata:** `/links`, `/login`, and `/admin` share the exact same `<title>`, `canonical`, and `robots="index, follow"` tags (no `noindex` on `/admin` or `/login`).
  5. **Seven Google Font families loaded upfront:** `Bangers`, `Inter`, `JetBrains Mono`, `Outfit`, `Plus Jakarta Sans`, `Space Grotesk`, `Syne` — even though `Bangers`, `Space Grotesk`, and `Syne` are Spider-Verse-only (`Classic` loads on entry).
  6. **Missing `robots.txt` and `sitemap.xml`:** Both currently return `index.html`.

### 4.3 Accessibility (a11y)
- **What works well:** `lang="en"`, semantic `<header>`, `<nav>`, `<main>`, `<footer>`, one `<h1>` per active view, `ClassicContact`/`SpiderverseContact` wrap inputs inside `<label>`, `ClassicPreloader` + both `CustomCursor`s + `classic.css`/`spiderverse.css` honor `prefers-reduced-motion: reduce`, `CertificateInspectModal`/`ProjectDossierModal` set `role="dialog"` + `aria-modal="true"` + Escape handling, and global `'t'` shortcut ignores `INPUT`/`TEXTAREA`/`SELECT`/`isContentEditable` and open dialogs.
- **Issues Found:**
  1. **No skip-to-content link** in any edition or `/links`.
  2. **Unfocusable/keyboard-inaccessible controls:**
     - Window controls (`.dt-close`, `.dt-minimize`, `.dt-maximize`) in [Terminal.jsx](file:///home/arun-roshan-gj/Projects/mif/roshzen.in/src/components/terminal/Terminal.jsx#L834-L872) use `<span role="button" tabIndex={0} onClick={...}>` without `onKeyDown` for `Enter`/`Space`.
     - TAB suggestion pills in [TerminalInput.jsx](file:///home/arun-roshan-gj/Projects/mif/roshzen.in/src/components/terminal/TerminalInput.jsx#L305-L315) use clickable `<span>` elements instead of `<button>`.
  3. **Closed mobile drawer remains Tab-focusable:** [StaggeredMenu.jsx](file:///home/arun-roshan-gj/Projects/mif/roshzen.in/src/components/StaggeredMenu.jsx#L454-L511) sets `aria-hidden={!open}` on `#staggered-menu-panel`, but without `inert` or `visibility: hidden` when closed, off-screen links stay in the keyboard Tab order and there is no `Escape` close handler.
  4. **Incomplete modal focus management:** `CertificateInspectModal`, `ProjectDossierModal`, and `HoloTerminalDrawer` lack Tab focus traps and do not restore focus to the triggering element on close; modals inside [AdminDashboard.jsx](file:///home/arun-roshan-gj/Projects/mif/roshzen.in/src/private-links/components/AdminDashboard.jsx) lack `role="dialog"`, `aria-modal="true"`, Escape handling, and body scroll locking.
  5. **Unassociated `<label>` elements:** [Login.jsx](file:///home/arun-roshan-gj/Projects/mif/roshzen.in/src/private-links/components/Login.jsx#L117-L143) and [AdminDashboard.jsx](file:///home/arun-roshan-gj/Projects/mif/roshzen.in/src/private-links/components/AdminDashboard.jsx) form inputs use sibling `<label>` tags without `htmlFor`/`id`.
  6. **Reduced motion gaps in Terminal:** [terminal.css](file:///home/arun-roshan-gj/Projects/mif/roshzen.in/src/components/terminal/terminal.css) has no `@media (prefers-reduced-motion: reduce)` rule for `.dt-cursor` blink, `.dt-pulse`, `.dt-matrix`, or `.is-crt` `crt-flicker`.
  7. **Low-contrast muted metadata:** Multiple micro-labels (`text-slate-500` on `#050505` / `#0c0914`, ~3.8:1–4.1:1) fall under WCAG 2.1 AA 4.5:1 contrast.
  8. **Custom cursor overlap:** `.custom-cursor` (`z-[9999]`) stays active when hovering the non-fullscreen terminal or `HoloTerminalDrawer` (`z-[95]`), while `terminal.css` enforces `cursor: auto !important` inside the terminal.

### 4.4 Mobile Layout & Responsiveness
- **Good foundations:** `body { min-width: 300px; overflow-x: hidden; }` ([Index.css](file:///home/arun-roshan-gj/Projects/mif/roshzen.in/src/Index.css)), `overflow-x-clip` in `App.tsx`, mobile `StaggeredMenu` under `1024px`, `backdrop-filter: none` and reduced binary-field opacity on coarse pointers / `<767px`, and `h-[78dvh]` on `HoloTerminalDrawer`.
- **Issues Found:**
  1. **Terminal header controls hidden on mobile (`<= 640px`):** `.dt-activity { display: none; }` in [terminal.css](file:///home/arun-roshan-gj/Projects/mif/roshzen.in/src/components/terminal/terminal.css#L579-L581) hides CRT, Sound mute/unmute, and Online indicator outside fullscreen mode.
  2. **Mobile typing game unusable without physical keyboard:** `TypingSpeedGame` in [TerminalGames.jsx](file:///home/arun-roshan-gj/Projects/mif/roshzen.in/src/components/terminal/TerminalGames.jsx#L1223-L1228) listens to `keydown` (`e.key.length === 1`) on a `tabIndex={0}` `<div>` with no `<input>`, so mobile virtual keyboards cannot trigger software IME input or type characters reliably.
  3. **iOS Safari input zoom risk:** `.dt-hidden-input` inherits mobile terminal `font-size: 0.78rem` (~12.5px < 16px).
  4. **Classic Hero mobile density & inline flex style:** [ClassicHero.tsx](file:///home/arun-roshan-gj/Projects/mif/roshzen.in/src/editions/classic/ClassicHero.tsx#L151-L157) places inline `flex: '1 1 0'` on the right column wrapper inside `flex-col lg:flex-row` and renders the full `Terminal` inside the hero card, creating a very tall vertical fold on phones (`min-h-screen` rather than `min-h-dvh`).
  5. **Spider-Verse mobile header crowding (`< 430px`) & dock overlap risk:** [SpiderverseNavbar.tsx](file:///home/arun-roshan-gj/Projects/mif/roshzen.in/src/editions/spiderverse/SpiderverseNavbar.tsx#L114-L143) hides the Spread/Scroll toggle below `430px` and the `CLI` text label below `460px` to fit beside `StaggeredMenu`; in scroll mode, `SpiderverseBackToTop` (`bottom-4 right-4 z-50`) sits near footer social buttons on narrow screens.

---

## 5. Outdated, Unverified, or Missing Content

*(Strictly observed from repository files and live endpoints; nothing invented.)*

### 5.1 Outdated / Contradictory Content
1. **Resume PDF ([public/AR-resume.pdf](file:///home/arun-roshan-gj/Projects/mif/roshzen.in/public/AR-resume.pdf)):**
   - Lists old GitHub handle `github.com/roshzxn1003` (site uses `github.com/roshzxn`).
   - Lists old URL `roshzens-portfolio.vercel.app` (site uses `roshzen.in` / `www.roshzen.in`).
   - Has **2 pages where Page 2 is completely blank**.
   - Lists `1st Year Completed` (`B.Tech, Computer Science Engineering`, `St. Peter's Institute of Higher Education and Research`), whereas [command.js](file:///home/arun-roshan-gj/Projects/mif/roshzen.in/src/components/terminal/command.js) `education` states `B.E Computer Science & Engineering (2022 - 2026)` and [aiKnowledgeEngine.js](file:///home/arun-roshan-gj/Projects/mif/roshzen.in/src/utils/aiKnowledgeEngine.js) states `B.E. / B.Tech CSE` (portfolio UI only says `CSE Student`).
   - Lists older/concept projects (`Zen Coder Learning App`, `Python Daily Practice App`, `Church Website & Poster Design`, `Love Vault App`) and omits `Zenith — Finance App`, `Study Vault`, and `AGM — Antigravity Multi-Account`.
2. **Terminal vs Portfolio Skill & Timeline Claims ([command.js](file:///home/arun-roshan-gj/Projects/mif/roshzen.in/src/components/terminal/command.js) vs [portfolio.ts](file:///home/arun-roshan-gj/Projects/mif/roshzen.in/src/data/portfolio.ts)):**
   - `command.js` claims `React (2.5 yrs, 92%, 12+ projects)`, `JavaScript (3.5 yrs, 95%, 25+ projects)`, `Python (3.0 yrs, 88%, 10+ projects)`, `HTML5/CSS3 (4.0 yrs, 96%, 30+ projects)`, `MongoDB (2.0 yrs, 82%, 8+ projects)`, `Next.js`, `Django`, `Flask`, `Redux`, and `Riverpod` — none of which appear in `portfolio.ts` (which describes `React Learner` and `Python Basics`).
   - `command.js` `timeline` starts in `2024` (`2024`, `2025`, `2026`), conflicting with `education` (`2022 - 2026`) in the same file.
   - `command.js` usage string still references legacy project name `project zensave` (renamed to `Zenith`).
3. **Inconsistent Feature & Model Claims Across Code/Docs:**
   - Command count claims: `40+` (`getWelcomeEntry`), `50+` (`version`), `80+` (`help`, `TERMINAL_COMMANDS.md`, `portfolio.ts`).
   - Theme count claims: `15 Synced Themes` (`portfolio.ts`, `server/index.js`, `supabase_master_setup.sql`) vs `18 Palettes` (`TERMINAL_COMMANDS.md` — `THEME_PALETTES` and `terminalThemes` actually contain **18** keys).
   - Featured project count in `command.js` `stats`: `3 Featured Fullstack Apps` (`portfolio.ts` has 5 projects).
   - Gemini models referenced: `gemini-2.0-flash` / `gemini-1.5-flash` (`server/index.js`, `chat.js`, `InteractiveComponents.jsx`) vs `gemini-2.5-flash` / `gemini-1.5-flash` (`ai_agent/README.md`).

### 5.2 Unverified / Hardcoded Mock Data
- **Fake Terminal Analytics & Diagnostics ([command.js](file:///home/arun-roshan-gj/Projects/mif/roshzen.in/src/components/terminal/command.js)):** `github stats` (`18 Repos`, `42 Followers`, `64 Stars`, `480+ Commits`), `visitors` (`142` today, `5,280` total, country breakdown), `stats`/`analytics`, `uptime` (`42 days`), `weather` (`Chennai, TN, India`, `29°C`), `git log`, `df`, `free`, `who`, `ifconfig`, `nslookup`, `traceroute`, `netstat`, and `top` are hardcoded strings rather than live data.
- **Sample Inquiries Seed ([submissionService.js](file:///home/arun-roshan-gj/Projects/mif/roshzen.in/src/private-links/lib/submissionService.js)):** Seeds fictional inquiries from `Alex Rivera` and `Sarah Chen` into the Admin Inbox whenever `localStorage` and Supabase `contact_submissions` are empty.
- **Hardcoded Public EmailJS Fallback Keys ([useContactForm.ts](file:///home/arun-roshan-gj/Projects/mif/roshzen.in/src/hooks/useContactForm.ts)):** Falls back to hardcoded `service_eo8uktg`, `template_mlzrdgm`, `rhqTqDs_ZjQQv3mBy` if `VITE_EMAILJS_*` vars are absent.

### 5.3 Missing Content & Infrastructure
- **Certificates (`src/data/certificates.ts`):** `defaultCertificates = []`. If Supabase has no active certificate rows (or env vars are missing), the entire `#certificates` section is hidden (`hasCertificates === false`).
- **Missing Project Links (`src/data/portfolio.ts`):** `Study Vault` has empty `github` and `live` URLs; `AGM` has empty `live` URL.
- **Missing SEO / Web Files:** No `public/robots.txt`, no `public/sitemap.xml`, no dedicated `404` page/route, and no privacy/data-handling notice for contact/analytics storage.
- **Unverified / Unwired Production Express API:** No hosted backend URL is configured in repo (`VITE_API_URL=http://localhost:3001` in `.env.example`), so remote clients skip `/api/contact` and `/api/chat`.

---

## 6. What in the Phase 01 Plan Should Change Based on the Real Code

> **Status: Pending Phase 01 Plan Input.**
> The **Phase 01 plan** was not attached to the prompt and does not exist in this repository or local user folders (`~/Downloads`, `~/Documents`, `~/Desktop`). Direct item-by-item comparison against Phase 01 assumptions cannot be completed until you share or attach it.

However, based on the **real codebase inspected above**, any Phase 01 / redesign plan should account for and revise around these verified facts:
1. **Dual Edition Surface (`Classic` + `Spider-Verse`):** `roshzen.in` is not a single-layout site — it ships two full parallel component trees (`src/editions/classic` and `src/editions/spiderverse`) plus `StaggeredMenu`, `CertificateInspectModal`, and `useContactForm`. Redesign changes must clarify whether both editions are kept, unified, or deprecated (and whether Spider-Verse remains session-only behind `switch`).
2. **Modern Baseline Already Present:** The codebase already runs **React `19.3.0` + Vite `8.3.2` + Tailwind CSS v4 (`4.3.3`) + TypeScript `7.0.2` + `motion` `12.43.0`**, so a redesign plan should not budget time for migrating off React 18, Tailwind v3, or CRA.
3. **ESLint Gap on TypeScript:** Because `eslint.config.js` only targets `**/*.{js,jsx}`, TypeScript/TSX refactoring has **zero lint coverage** unless `typescript-eslint` support is added first.
4. **Embedded Terminal & `sudo rosh` Godmode Coupling:** `ClassicHero` eagerly imports `Terminal` (`270 kB` main chunk), and `adminCommands.js` directly depends on `AuthContext`, `projectService`, `certificateService`, `linkService`, `submissionService`, `portfolioTheme`, and `portfolioEvents`. Moving or removing `Terminal` or `AuthProvider` affects both the Hero UX and the CLI CMS workflow.
5. **Live CMS & `localStorage` Override Architecture:** `/links`, `/login`, `/admin`, `#projects`, and `#certificates` rely on Supabase + `localStorage` fallback + `roshzen_local_override_*` sync flags (`portfolioEvents.ts`). Any redesign must preserve `AuthProvider` and `portfolioEvents` contracts or explicitly migrate Admin CMS out.
6. **Canonical `www` vs Apex Conflict:** Vercel/Cloudflare redirects `https://roshzen.in` (`308`) -> `https://www.roshzen.in/`, contradicting `index.html` canonical/OG/JSON-LD (`https://roshzen.in`). The plan must pick one canonical host and align DNS/Vercel redirects, `index.html`, `robots.txt`/`sitemap.xml`, and `links` seed URLs.
7. **Contact Form EmailJS Coupling:** Even when Supabase `contact_submissions` succeeds, `useContactForm.ts` throws an error banner if EmailJS fails, and Express `/api/contact` is skipped on remote origins unless `VITE_API_URL` is deployed and set.
8. **Legacy / Duplicate Sub-Projects in Repo:** `links-app/` duplicates `src/private-links/`, `ai_agent/` + `agent.py` + `chat.js` are unused by the web app, and `cli/` defaults `TARGET_HUB_URL` to `http://localhost:5173/links`. Decide whether to archive, update, or remove these in redesign cleanup.
9. **Heavy / Stale Public Assets:** `public/AR Logo.png` (`1.2 MB`, square, space in name) and `public/AR-resume.pdf` (blank page 2, old `roshzxn1003` handle, old URL, outdated project list) must be replaced/rebuilt alongside UI changes.

---
*Ready for your review on branch `redesign/audit`. Share the Phase 01 plan when ready so Section 6 can be mapped directly against it.*
