import { describe, expect, test } from 'bun:test';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { IT_FIELDS, GLOBAL_REGIONS, JOB_PLATFORMS, CERTIFICATION_TRACKS } from '../src/data/taxonomy';
import { EDITORIAL_ARTICLES } from '../src/data/articles';
import { COMPARE_SUITES } from '../src/data/compares';
import { IT_ROLES, ROLE_TRACKS } from '../src/data/roles';
import jobsBundle from '../src/data/jobs.generated.json';
import rolesBundle from '../src/data/roles.generated.json';
import reposBundle from '../src/data/repos.generated.json';
import companiesBundle from '../src/data/companies.generated.json';

const ROOT = path.resolve(import.meta.dir, '..');
const DIST = path.join(ROOT, 'dist');

describe('ApexSofteck Jobs Data & Taxonomy Integrity', () => {
  test('covers all 12 IT career disciplines, 14 tracks, 107 roles, and global regions', () => {
    expect(IT_FIELDS.length).toBe(12);
    expect(ROLE_TRACKS.length).toBe(14);
    expect(IT_ROLES.length).toBe(107);
    expect(rolesBundle.roles.length).toBe(107);
    expect(GLOBAL_REGIONS.length).toBe(7);
    expect(JOB_PLATFORMS.length).toBeGreaterThanOrEqual(25);
    expect(CERTIFICATION_TRACKS.length).toBeGreaterThanOrEqual(6);
  });

  test('synced live IT jobs + CSV catalog contains >= 10,000 multi-source jobs with zero HTML excerpts', () => {
    const publicCatalog = JSON.parse(readFileSync(path.join(ROOT, 'public/api/jobs.json'), 'utf8'));
    expect(publicCatalog.jobs.length).toBeGreaterThanOrEqual(10000);
    expect(jobsBundle.jobs.length).toBeGreaterThanOrEqual(300);
    const slugs = new Set<string>();
    for (const job of jobsBundle.jobs) {
      expect(job.title.length).toBeGreaterThan(2);
      expect(job.applyUrl.startsWith('http')).toBe(true);
      expect(slugs.has(job.slug)).toBe(false);
      expect(job.title.toLowerCase()).not.toContain('patient care advocate');
      expect(job.excerpt).not.toMatch(/<(img|ul|li|p|div|strong|a)\b/i);
      slugs.add(job.slug);
    }
  });

  test('synced GitHub skill repos, compare suites, and remote companies are populated', () => {
    expect(COMPARE_SUITES.length).toBeGreaterThanOrEqual(8);
    expect(reposBundle.repos.length).toBeGreaterThanOrEqual(30);
    expect(companiesBundle.companies.length).toBeGreaterThan(10);
    const toolbox = reposBundle.repos.find((r) => r.fullName === '6t9xstar/ultimate-it-toolbox');
    expect(toolbox).toBeDefined();
  });

  test('editorial career blog articles include Answer-First copy & FAQs', () => {
    expect(EDITORIAL_ARTICLES.length).toBeGreaterThanOrEqual(6);
    for (const art of EDITORIAL_ARTICLES) {
      expect(art.answerFirst.length).toBeGreaterThan(80);
      expect(art.faqs.length).toBeGreaterThanOrEqual(1);
    }
  });
});

describe('Built Static Dist Verification', () => {
  test('core HTML pages and SEO/Monetag/API endpoints exist in dist/', () => {
    const required = [
      'index.html',
      'jobs/index.html',
      'finder/index.html',
      'post-job/index.html',
      'roles/index.html',
      'roles/mlops-engineer/index.html',
      'compare/index.html',
      'compare/ai-agent-frameworks/index.html',
      'fields/index.html',
      'fields/ai-ml/index.html',
      'fields/cybersecurity/index.html',
      'fields/devops-sre/index.html',
      'fields/data-bi/index.html',
      'regions/worldwide/index.html',
      'skills/index.html',
      'platforms/index.html',
      'companies/index.html',
      'certifications/index.html',
      'articles/index.html',
      'articles/global-it-job-market-blueprint-2026/index.html',
      'sitemap.xml',
      'sitemap-index.xml',
      'sitemap-images.xml',
      'robots.txt',
      'llms.txt',
      'llms-full.txt',
      'rss.xml',
      'opensearch.xml',
      'humans.txt',
      '.well-known/security.txt',
      'a4f9d32e8c1b47069e2f1a8d5b3c709e.txt',
      'BingSiteAuth.xml',
      'sw.js',
      '.htaccess',
      'api/jobs.json',
    ];
    for (const rel of required) {
      expect(existsSync(path.join(DIST, rel))).toBe(true);
    }
  });

  test('homepage renders valid Schema.org JSON-LD @graph, Bing verification, OpenSearch, MultiTag 318786, and hides internal stack/vendor details', () => {
    expect(existsSync(path.join(DIST, 'admin/index.html'))).toBe(false);
    expect(existsSync(path.join(DIST, 'monetag-config.json'))).toBe(false);

    const html = readFileSync(path.join(DIST, 'index.html'), 'utf8');
    expect(html).toContain('<meta name="color-scheme" content="light dark">');
    expect(html).toContain('application/ld+json');
    expect(html).toContain('msvalidate.01');
    expect(html).toContain('opensearch.xml');
    expect(html).toContain('llms-full.txt');
    expect(html).toContain('https://quge5.com/88/tag.min.js');
    expect(html).toContain('data-zone="318786"');
    expect(html).toContain('data-cfasync="false"');
    expect(html).toContain('__initPartnerTags');
    expect(html).toContain('SearchAction');
    expect(html).toContain('<main id="main-content"');
    expect(html).toContain('figtree:400,500,600');
    expect(html).toContain('fonts.bunny.net');
    expect(html).not.toContain('fonts.googleapis.com');
    expect(html).not.toContain('fonts.gstatic.com');
    expect(html).not.toContain('JetBrains Mono');
    expect(html).toContain('star-compare-preview');
    expect(html).not.toContain('surface-card');
    expect(html).not.toContain('font-extrabold');
    expect(html).not.toContain('/admin/');
    expect(html).not.toContain('_astro');
    expect(html.toLowerCase()).not.toContain('monetag');
    expect(html).not.toContain('psege.com');
    expect(html).not.toContain('al5sm.com');
  });

  test('compare pages render comparison tables, charts, and GitHub avatars', () => {
    const html = readFileSync(path.join(DIST, 'compare/ai-agent-frameworks/index.html'), 'utf8');
    expect(html).toContain('<table');
    expect(html).toContain('star-compare-chart');
    expect(html).toContain('github');
  });

  test('robots, sitemaps, llms-full, rss, JobPosting JSON-LD, privacy, humans, and sw.js match spec', () => {
    const xml = readFileSync(path.join(DIST, 'sitemap-images.xml'), 'utf8');
    expect(xml).toContain('http://www.google.com/schemas/sitemap-image/1.1');
    expect(xml).toContain('og-default.webp');
    expect(xml).toContain('/compare/ai-agent-frameworks/');
    expect(xml).toContain('<lastmod>');
    expect(xml).not.toContain('avatars.githubusercontent.com');

    const rootSitemap = readFileSync(path.join(DIST, 'sitemap.xml'), 'utf8');
    expect(rootSitemap).toContain('sitemap-0.xml');
    expect(rootSitemap).toContain('sitemap-images.xml');

    const idxSitemap = readFileSync(path.join(DIST, 'sitemap-index.xml'), 'utf8');
    expect(idxSitemap).toContain('sitemap-images.xml');

    const robots = readFileSync(path.join(DIST, 'robots.txt'), 'utf8');
    expect(robots).toContain('OAI-SearchBot');
    expect(robots).toContain('PerplexityBot');
    expect(robots).toContain('ClaudeBot');
    expect(robots).toContain('sitemap.xml');
    expect(robots).not.toContain('/admin/');

    const humans = readFileSync(path.join(DIST, 'humans.txt'), 'utf8');
    expect(humans).not.toContain('Astro');
    expect(humans).not.toContain('Tailwind');
    expect(humans).not.toContain('IndexNow');
    expect(humans).not.toContain('Bing Webmaster');

    const privacyHtml = readFileSync(path.join(DIST, 'privacy/index.html'), 'utf8');
    const cookiesHtml = readFileSync(path.join(DIST, 'cookies/index.html'), 'utf8');
    expect(privacyHtml.toLowerCase()).not.toContain('monetag');
    expect(cookiesHtml.toLowerCase()).not.toContain('monetag');

    const llmsFull = readFileSync(path.join(DIST, 'llms-full.txt'), 'utf8');
    expect(llmsFull).toContain('All 107 Specialized IT Roles Across 14 Tracks');
    expect(llmsFull).toContain('Editorial Guides, Playbooks');

    const rssXml = readFileSync(path.join(DIST, 'rss.xml'), 'utf8');
    expect(rssXml).toContain('rel="self"');
    expect(rssXml).toContain('atom:link');

    const awsJob = readFileSync(path.join(DIST, 'jobs/software-development-engineer-aws-amazon-csv-asj-1/index.html'), 'utf8');
    expect(awsJob).toContain('"baseSalary"');
    expect(awsJob).toContain('"occupationalCategory"');

    const sw = readFileSync(path.join(DIST, 'sw.js'), 'utf8');
    expect(sw).toContain('12397855');
    expect(sw).toContain('3nbf4.com');
    const rolesHtml = readFileSync(path.join(DIST, 'roles/index.html'), 'utf8');
    expect(rolesHtml).toContain('Deep Tech, Hardware &amp; Telecom');
    expect(rolesHtml).toContain('Quantum Computing Researcher');

    const postJobHtml = readFileSync(path.join(DIST, 'post-job/index.html'), 'utf8');
    expect(postJobHtml).toContain('Fast IT Job Upload Studio');
    expect(postJobHtml).toContain('Bulk CSV Uploader');

    const finderHtml = readFileSync(path.join(DIST, 'finder/index.html'), 'utf8');
    expect(finderHtml).toContain('Interactive IT Job Finder');
    expect(finderHtml).toContain('High-demand skills appearing across your top matches');

    for (const role of IT_ROLES) {
      expect(existsSync(path.join(DIST, 'roles', role.slug, 'index.html'))).toBe(true);
    }
  });
});
