# jobs.apexsofteck.com — Worldwide IT Jobs, GitHub Skill Roadmaps & Monetag Portal

Built for **Apex Software Technology (`apexsofteck.com`)** using **Astro 7 + Tailwind CSS v4 + Bun + GitHub Actions**.

## Features

- **All 12 IT Disciplines (`/fields/`):** Software Engineering, AI/ML/MLOps, Data/Power BI, Cloud Architecture, DevOps/SRE, Cybersecurity/AppSec, Networking/SysAdmin, Databases/DBA, QA/SDET, UI/UX/Product, Mobile Engineering, and ERP/Support/Embedded/Web3.
- **Multi-Source Live Global Job Sync (`scripts/sync-it-ecosystem.ts`):** Pulls live worldwide tech jobs from Remotive, Arbeitnow, Himalayas, Jobicy, RemoteOK, We Work Remotely, and GitHub New Grad / Intl hiring lists.
- **High-End GitHub Skills & Certification Hub (`/skills/`, `/certifications/`):** Tracks live stars & roadmaps from `nilbuild/developer-roadmap`, `yangshun/tech-interview-handbook`, `remoteintech/remote-jobs`, and `6t9xstar` repositories (`ultimate-it-toolbox`, `AI-Engineers`, `learn-hacking`, `LaptopShield-Pro`, `one-step-seo`).
- **30+ Worldwide Hiring Platforms (`/platforms/`)** & **Remote Companies Directory (`/companies/`).**
- **Monetag Revenue Architecture:** Pre-wired MultiTag (`nap5k.com`), Push Notifications (`/sw.js`), In-Page Push, Vignette, Direct SmartLink partner cards, engagement-gated loading for 99+ Core Web Vitals, and GDPR/consent banner (`/admin/`, `/privacy/`, `/cookies/`).
- **SEO / AEO / GEO Ready:** Pre-rendered static HTML, `JobPosting`, `BlogPosting`, `FAQPage`, `BreadcrumbList`, `Organization` JSON-LD `@graph`, `sitemap-index.xml`, `sitemap-images.xml`, `rss.xml`, `llms.txt`, and `robots.txt`.

## Commands

```bash
bun install
bun run sync         # Pull fresh global IT jobs & GitHub repo metrics
bun run build        # Sync, build static dist/, verify SEO & sw.js
bun test tests/      # Run dataset and build output assertions
```

## Activating Monetag on `jobs.apexsofteck.com`

Set these environment variables (or configure GitHub Actions secrets in `.github/workflows/sync-deploy.yml`) or use `/admin/` to generate configs:

- `MONETAG_ENABLED=true`
- `MONETAG_META_TOKEN`
- `MONETAG_MULTITAG_ZONE`
- `MONETAG_PUSH_ZONE`
- `MONETAG_INPAGE_ZONE`
- `MONETAG_VIGNETTE_ZONE`
- `MONETAG_DIRECT_LINK`
