import type { APIRoute } from 'astro';
import { SITE } from '../config/site';
import { IT_FIELDS, GLOBAL_REGIONS, JOB_PLATFORMS, CERTIFICATION_TRACKS } from '../data/taxonomy';
import { EDITORIAL_ARTICLES } from '../data/articles';
import { COMPARE_SUITES } from '../data/compares';
import reposBundle from '../data/repos.generated.json';
import type { NormalizedRepo } from '../../scripts/sync-it-ecosystem';

export const GET: APIRoute = async () => {
  const repos = (reposBundle.repos || []) as NormalizedRepo[];
  const lines = [
    `# ${SITE.name} (${SITE.domain})`,
    '',
    `> ${SITE.tagline}. Operated by ${SITE.brandLegalName} (${SITE.parentUrl}).`,
    '',
    '## Core Sections',
    `- [Live Worldwide IT Jobs Explorer](${SITE.url}/jobs/): Filter synchronized global tech jobs across 12 IT fields.`,
    `- [107 Specialized IT Roles Matrix](${SITE.url}/roles/): Search every specialized role track across 14 categories with salary ranges and live feed counts.`,
    `- [IT Stack & GitHub Star Compare](${SITE.url}/compare/): Side-by-side GitHub repository benchmarks modeled on star-history.com/compare across ${COMPARE_SUITES.length} suites.`,
    `- [All 12 IT Disciplines](${SITE.url}/fields/): Salary bands, skills, certifications, and roles per discipline.`,
    `- [Global Regions & Visa Hubs](${SITE.url}/regions/): Worldwide Remote, USA, Europe EU Blue Card, UK, APAC, MENA, LATAM.`,
    `- [High-End GitHub Skill Repos](${SITE.url}/skills/): Curated learning roadmaps, interview handbooks, and Ultimate IT Toolbox.`,
    `- [30+ Worldwide IT Job Platforms](${SITE.url}/platforms/): Regional and remote-first job boards compared.`,
    `- [IT Certifications & Lab Map](${SITE.url}/certifications/): RHCSA, CCNA, CKA/CKS, AWS/Azure/GCP, Security+/OSCP, Power BI PL-300.`,
    `- [Career Blog & Playbooks](${SITE.url}/articles/): Answer-first engineering and IT hiring guides.`,
    '',
    '## Star Compare Suites',
    ...COMPARE_SUITES.map((c) => `- [${c.title}](${SITE.url}/compare/${c.slug}/): ${c.description} (${c.repos.join(', ')})`),
    '',
    '## 12 Covered IT Fields',
    ...IT_FIELDS.map((f) => `- [${f.name}](${SITE.url}/fields/${f.slug}/): ${f.salaryRangeUsd} — ${f.summary}`),
    '',
    '## Worldwide Regions',
    ...GLOBAL_REGIONS.map((r) => `- [${r.name}](${SITE.url}/regions/${r.slug}/): ${r.salaryNote}`),
    '',
    '## Featured Editorial Guides',
    ...EDITORIAL_ARTICLES.map((a) => `- [${a.title}](${SITE.url}/articles/${a.slug}/): ${a.metaDescription}`),
    '',
    '## Top GitHub Skill & Career Repositories',
    ...repos.slice(0, 12).map((r) => `- [${r.fullName} (${r.stars.toLocaleString()}★)](${r.url}): ${r.whyUseIt}`),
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
