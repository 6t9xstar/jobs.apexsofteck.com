import type { APIRoute } from 'astro';
import { SITE } from '../config/site';
import { IT_FIELDS, GLOBAL_REGIONS, JOB_PLATFORMS, CERTIFICATION_TRACKS } from '../data/taxonomy';
import { EDITORIAL_ARTICLES } from '../data/articles';
import { COMPARE_SUITES } from '../data/compares';
import { IT_ROLES } from '../data/roles';
import jobsBundle from '../data/jobs.generated.json';
import rolesBundle from '../data/roles.generated.json';
import reposBundle from '../data/repos.generated.json';
import type { NormalizedJob, NormalizedRepo } from '../../scripts/sync-it-ecosystem';

export const GET: APIRoute = async () => {
  const jobs = (jobsBundle.jobs || []) as NormalizedJob[];
  const repos = (reposBundle.repos || []) as NormalizedRepo[];
  const roleStats = new Map((rolesBundle.roles || []).map((r: any) => [r.slug, r]));
  const repoMap = new Map(repos.map((r) => [r.fullName, r]));
  const catalogTotal = (jobsBundle as { catalogTotal?: number }).catalogTotal || jobs.length;

  const lines: string[] = [
    `# ${SITE.name} — Complete Full-Context Knowledge Base`,
    '',
    `> Canonical URL: ${SITE.url} | Operator: ${SITE.brandLegalName} (${SITE.parentUrl}) | Synced: ${jobsBundle.syncedAt}`,
    `> Indexed Global IT Catalog: ${catalogTotal.toLocaleString()} active jobs across ${IT_FIELDS.length} disciplines, ${IT_ROLES.length} specialized roles, ${COMPARE_SUITES.length} GitHub stack benchmarks, and ${JOB_PLATFORMS.length} vetted worldwide job boards.`,
    `> Smart Job Finder: ${SITE.url}/finder/ (Interactive client-side skill scorer, skill-gap detector, and global board launcher).`,
    `> No-Login Employer Studio: ${SITE.url}/post-job/ (Single job quick post, bulk CSV validator/exporter, Schema.org JobPosting JSON-LD generator, and Greenhouse/Ashby/Lever ATS detector).`,
    '',
    '## 12 IT Career Disciplines & Salary Ranges',
    ...IT_FIELDS.map(
      (f) =>
        `### ${f.name} (${SITE.url}/fields/${f.slug}/)\n` +
        `- Salary Band: ${f.salaryRangeUsd} | Demand: ${f.demandLevel}\n` +
        `- Core Skills: ${f.coreSkills.join(', ')}\n` +
        `- Certifications: ${f.certifications.join(', ')}\n` +
        `- Summary: ${f.summary}`
    ),
    '',
    `## All ${IT_ROLES.length} Specialized IT Roles Across 14 Tracks (${SITE.url}/roles/)`,
    ...IT_ROLES.map((role) => {
      const st = roleStats.get(role.slug) as { matchedCount?: number } | undefined;
      return `- **${role.title}** (${SITE.url}/roles/${role.slug}/) [${role.track}] (${role.salaryBand}) — ${st?.matchedCount || 0} live openings — Core: ${role.focusSkill}`;
    }),
    '',
    `## GitHub Stack Compare Suites (${SITE.url}/compare/)`,
    ...COMPARE_SUITES.map((suite) => {
      const repoMetrics = suite.repos
        .map((name) => {
          const r = repoMap.get(name);
          return r ? `${r.fullName} (${r.stars.toLocaleString()} stars, ${r.language})` : name;
        })
        .join(' vs ');
      return (
        `### ${suite.title} (${SITE.url}/compare/${suite.slug}/)\n` +
        `- Stack: ${repoMetrics}\n` +
        `- Hiring Note: ${suite.hiringNote}`
      );
    }),
    '',
    `## Editorial Guides, Playbooks & FAQs (${SITE.url}/articles/)`,
    ...EDITORIAL_ARTICLES.map(
      (a) =>
        `### ${a.title} (${SITE.url}/articles/${a.slug}/)\n` +
        `- Category: ${a.category} | Updated: ${a.updatedAt}\n` +
        `- Answer-First Summary: ${a.answerFirst}\n` +
        a.faqs.map((faq) => `  - Q: ${faq.q} A: ${faq.a}`).join('\n')
    ),
    '',
    `## Worldwide Job Regions (${SITE.url}/regions/)`,
    ...GLOBAL_REGIONS.map((r) => `- [${r.name}](${SITE.url}/regions/${r.slug}/): ${r.salaryNote} | ${r.visaNote}`),
    '',
    `## Certification Tracks (${SITE.url}/certifications/)`,
    ...CERTIFICATION_TRACKS.map((c) => `- ${c.name} (${c.vendor}, ${c.level}): ${c.salaryImpact} — ${c.bestFor}`),
    '',
    `## Synced GitHub Career & Skill Repositories (${repos.length})`,
    ...repos.map((r) => `- [${r.fullName}](${r.url}) [${r.stars.toLocaleString()} stars, ${r.forks.toLocaleString()} forks, ${r.language}]: ${r.whyUseIt}`),
    '',
    `## Vetted Worldwide Job Boards (${JOB_PLATFORMS.length})`,
    ...JOB_PLATFORMS.map((p) => `- [${p.name}](${p.url}) [${p.region}]: ${p.highlights}`),
    '',
    `## Latest Featured IT Job Briefings (${Math.min(60, jobs.length)} of ${catalogTotal.toLocaleString()})`,
    ...jobs.slice(0, 60).map(
      (j) =>
        `- [${j.title} at ${j.company}](${SITE.url}/jobs/${j.slug}/) [${j.workMode} · ${j.location} · ${j.salary} · ${j.fieldName}]: ${(j.skills || []).slice(0, 4).join(', ')}`
    ),
  ];

  return new Response(lines.join('\n'), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
