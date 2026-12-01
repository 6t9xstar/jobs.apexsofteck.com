import type { APIRoute } from 'astro';
import { SITE } from '../config/site';
import { EDITORIAL_ARTICLES } from '../data/articles';
import { COMPARE_SUITES } from '../data/compares';
import { IT_FIELDS, GLOBAL_REGIONS, JOB_PLATFORMS } from '../data/taxonomy';

function escXml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function fieldCoverPath(slug: string): string {
  if (slug.includes('cloud') || slug.includes('devops')) return '/images/cover-cloud-devops.webp';
  if (slug.includes('cyber') || slug.includes('network')) return '/images/cover-cyber-networking.webp';
  if (slug.includes('data') || slug.includes('dba')) return '/images/cover-data-powerbi.webp';
  if (slug.includes('platform') || slug.includes('region')) return '/images/cover-remote-platforms.webp';
  return '/images/cover-software-ai.webp';
}

export const GET: APIRoute = async () => {
  const lastMod = new Date().toISOString().replace(/\.\d{3}Z$/, 'Z');

  const entries: { loc: string; images: { loc: string; title: string; caption: string }[] }[] = [
    {
      loc: `${SITE.url}/`,
      images: [
        {
          loc: `${SITE.url}/images/og-default.webp`,
          title: 'ApexSofteck Jobs Worldwide IT Career Network',
          caption: 'Live IT jobs across all 12 fields, GitHub skill repos, and stack benchmarks.',
        },
        {
          loc: `${SITE.url}/favicon-logo/icon-512.png`,
          title: 'ApexSofteck Jobs Brand Emblem',
          caption: 'Official brand mark for Apex Software Technology IT Jobs Portal.',
        },
      ],
    },
    {
      loc: `${SITE.url}/jobs/`,
      images: [
        {
          loc: `${SITE.url}/images/cover-software-ai.webp`,
          title: 'Worldwide IT Jobs Directory',
          caption: 'Filter synchronized global IT jobs across 12 fields, 107 specialized roles, and remote regions.',
        },
      ],
    },
    {
      loc: `${SITE.url}/finder/`,
      images: [
        {
          loc: `${SITE.url}/images/cover-software-ai.webp`,
          title: 'Interactive IT Job Finder and Skill Matcher',
          caption: 'Score matching global IT positions in real time by skill stack, remote mode, and compensation.',
        },
      ],
    },
    {
      loc: `${SITE.url}/post-job/`,
      images: [
        {
          loc: `${SITE.url}/images/cover-software-ai.webp`,
          title: 'Fast IT Job Upload Studio',
          caption: 'Post IT roles quickly via single-job studio, bulk CSV validator, or ATS board feed.',
        },
      ],
    },
    {
      loc: `${SITE.url}/roles/`,
      images: [
        {
          loc: `${SITE.url}/images/cover-software-ai.webp`,
          title: '107 Specialized IT Job Roles Across 14 Tracks',
          caption: 'Complete worldwide IT job role directory spanning software, AI, security, forensics, governance, deep tech, hardware, telecom, and ERP.',
        },
      ],
    },
    {
      loc: `${SITE.url}/compare/`,
      images: [
        {
          loc: `${SITE.url}/images/cover-software-ai.webp`,
          title: `IT Stack and GitHub Star Compare (${COMPARE_SUITES.length} Suites)`,
          caption: 'Side-by-side GitHub star benchmarks for AI agents, frontend, backend, DevOps, security, and cloud stacks.',
        },
      ],
    },
    ...COMPARE_SUITES.map((suite) => ({
      loc: `${SITE.url}/compare/${suite.slug}/`,
      images: [
        {
          loc: `${SITE.url}${fieldCoverPath(suite.fieldSlug || suite.slug)}`,
          title: suite.title,
          caption: suite.description,
        },
      ],
    })),
    {
      loc: `${SITE.url}/platforms/`,
      images: [
        {
          loc: `${SITE.url}/images/cover-remote-platforms.webp`,
          title: `${JOB_PLATFORMS.length}+ Worldwide IT Job Platforms Comparison`,
          caption: 'Verified IT job boards across North America, Europe visa hubs, APAC, MENA, LATAM, and GitHub.',
        },
      ],
    },
    {
      loc: `${SITE.url}/companies/`,
      images: [
        {
          loc: `${SITE.url}/images/cover-remote-platforms.webp`,
          title: 'Global Remote Tech Employers Directory',
          caption: 'Live direct engineering career pages across distributed technology companies.',
        },
      ],
    },
    {
      loc: `${SITE.url}/skills/`,
      images: [
        {
          loc: `${SITE.url}/images/cover-software-ai.webp`,
          title: 'Open-Source IT Skills and Roadmaps',
          caption: 'Curated repositories, engineering roadmaps, and system design guides across 12 IT fields.',
        },
      ],
    },
    {
      loc: `${SITE.url}/certifications/`,
      images: [
        {
          loc: `${SITE.url}/images/cover-cyber-networking.webp`,
          title: 'IT Certification and Lab Map',
          caption: 'Hands-on Linux, Networking, Kubernetes, Cloud, Cybersecurity, and Power BI labs.',
        },
      ],
    },
    ...EDITORIAL_ARTICLES.map((a) => ({
      loc: `${SITE.url}/articles/${a.slug}/`,
      images: [
        {
          loc: `${SITE.url}${a.coverImage}`,
          title: a.metaTitle,
          caption: a.coverAlt,
        },
      ],
    })),
    ...IT_FIELDS.map((f) => ({
      loc: `${SITE.url}/fields/${f.slug}/`,
      images: [
        {
          loc: `${SITE.url}${fieldCoverPath(f.slug)}`,
          title: `${f.name} Global IT Career Hub`,
          caption: f.summary,
        },
      ],
    })),
    ...GLOBAL_REGIONS.map((r) => ({
      loc: `${SITE.url}/regions/${r.slug}/`,
      images: [
        {
          loc: `${SITE.url}/images/cover-remote-platforms.webp`,
          title: `${r.name} IT Hiring Hub`,
          caption: `${r.summary} ${r.salaryNote}`,
        },
      ],
    })),
  ];

  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">',
    ...entries
      .filter((u) => u.images.length > 0)
      .map(
        (u) =>
          `  <url>\n    <loc>${escXml(u.loc)}</loc>\n    <lastmod>${lastMod}</lastmod>\n${u.images
            .map(
              (img) =>
                `    <image:image>\n      <image:loc>${escXml(img.loc)}</image:loc>\n      <image:title>${escXml(img.title)}</image:title>\n      <image:caption>${escXml(img.caption)}</image:caption>\n    </image:image>`
            )
            .join('\n')}\n  </url>`
      ),
    '</urlset>',
  ].join('\n');

  return new Response(xml, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
};
