import type { APIRoute } from 'astro';
import { SITE } from '../config/site';
import { IT_FIELDS, GLOBAL_REGIONS, JOB_PLATFORMS, CERTIFICATION_TRACKS } from '../data/taxonomy';
import { EDITORIAL_ARTICLES } from '../data/articles';
import { COMPARE_SUITES } from '../data/compares';
import { ROLE_TRACKS, IT_ROLES } from '../data/roles';
import jobsBundle from '../data/jobs.generated.json';
import reposBundle from '../data/repos.generated.json';
import type { NormalizedRepo } from '../../scripts/sync-it-ecosystem';

export const GET: APIRoute = async () => {
  const repos = (reposBundle.repos || []) as NormalizedRepo[];
  const catalogTotal = (jobsBundle as { catalogTotal?: number }).catalogTotal || jobsBundle.jobs?.length || 0;
  const lines = [
    `# ${SITE.name} (${SITE.domain})`,
    '',
    `> ${SITE.tagline}. Operated by ${SITE.brandLegalName} (${SITE.parentUrl}). Synchronizing ${catalogTotal.toLocaleString()} live worldwide IT jobs across ${IT_FIELDS.length} fields and ${IT_ROLES.length} specialized career tracks.`,
    '',
    '## Core Sections',
    `- [Live Worldwide IT Jobs Explorer](${SITE.url}/jobs/): Filter ${catalogTotal.toLocaleString()} synchronized global tech jobs across 12 IT fields.`,
    `- [Interactive IT Job Finder & Skill Matcher](${SITE.url}/finder/): Score and rank matching roles live across ${catalogTotal.toLocaleString()} openings by skills, region, work mode, and seniority.`,
    `- [107 Specialized IT Role Hubs](${SITE.url}/roles/): Individual career guides, salaries, active companies, and live jobs across ${ROLE_TRACKS.length} career tracks.`,
    `- [No-Login Employer Job Upload Studio](${SITE.url}/post-job/): Fast IT job posting, bulk CSV validation/export, and Greenhouse/Ashby/Lever ATS onboarding without account signup.`,
    `- [IT Stack & GitHub Star Compare](${SITE.url}/compare/): Side-by-side GitHub repository benchmarks across ${COMPARE_SUITES.length} suites.`,
    `- [All 12 IT Disciplines](${SITE.url}/fields/): Salary bands, skills, certifications, and open roles per discipline.`,
    `- [Global Regions & Visa Hubs](${SITE.url}/regions/): Worldwide Remote, USA, Europe EU Blue Card, UK, APAC, MENA, LATAM.`,
    `- [High-End GitHub Skill Repos](${SITE.url}/skills/): Curated learning roadmaps, interview handbooks, and Ultimate IT Toolbox.`,
    `- [30+ Worldwide IT Job Platforms](${SITE.url}/platforms/): Regional and remote-first job boards compared.`,
    `- [IT Certifications & Lab Map](${SITE.url}/certifications/): RHCSA, CCNA, CKA/CKS, AWS/Azure/GCP, Security+/OSCP, Power BI PL-300.`,
    `- [Career Blog & Playbooks](${SITE.url}/articles/): Answer-first engineering and IT hiring guides.`,
    '',
    '## Machine-Readable Feeds & Full Context',
    `- [Complete LLM Corpus (llms-full.txt)](${SITE.url}/llms-full.txt): Full structured dataset of 107 roles, 8 stack comparisons, 8 editorial guides + FAQs, and top live jobs.`,
    `- [Jobs JSON API](${SITE.url}/api/jobs.json): Clean JSON index of ${catalogTotal.toLocaleString()} global IT roles.`,
    `- [GitHub Skill Repos API](${SITE.url}/api/repos.json): Synced repository stars, forks, open issues, and licenses.`,
    `- [RSS 2.0 Feed](${SITE.url}/rss.xml): Latest editorial articles, stack benchmarks, and top IT openings.`,
    `- [Primary Sitemap Index](${SITE.url}/sitemap.xml) & [Image Sitemap](${SITE.url}/sitemap-images.xml)`,
    '',
    '## Star Compare Suites',
    ...COMPARE_SUITES.map((c) => `- [${c.title}](${SITE.url}/compare/${c.slug}/): ${c.description} (${c.repos.join(', ')})`),
    '',
    '## 12 Covered IT Fields',
    ...IT_FIELDS.map((f) => `- [${f.name}](${SITE.url}/fields/${f.slug}/): ${f.salaryRangeUsd} — ${f.summary}`),
    '',
    '## 14 Specialized Career Tracks (107 Roles)',
    ...ROLE_TRACKS.map((t) => `- [${t.track}](${SITE.url}/roles/): ${t.summary}`),
    '',
    '## Worldwide Regions',
    ...GLOBAL_REGIONS.map((r) => `- [${r.name}](${SITE.url}/regions/${r.slug}/): ${r.salaryNote}`),
    '',
    '## Featured Editorial Guides',
    ...EDITORIAL_ARTICLES.map((a) => `- [${a.title}](${SITE.url}/articles/${a.slug}/): ${a.metaDescription}`),
    '',
    '## Top GitHub Skill & Career Repositories',
    ...repos.slice(0, 12).map((r) => `- [${r.fullName} (${r.stars.toLocaleString()} stars)](${r.url}): ${r.whyUseIt}`),
    '',
    '## Certification Tracks',
    ...CERTIFICATION_TRACKS.map((c) => `- ${c.name} (${c.vendor}): ${c.salaryImpact}`),
    '',
    '## Verified Platform Count',
    `- ${JOB_PLATFORMS.length} vetted regional and global IT job platforms documented at ${SITE.url}/platforms/`,
  ];

  return new Response(lines.join('\n'), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
