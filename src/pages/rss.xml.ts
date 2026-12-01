import rss from '@astrojs/rss';
import type { APIRoute } from 'astro';
import { SITE } from '../config/site';
import { EDITORIAL_ARTICLES } from '../data/articles';
import { COMPARE_SUITES } from '../data/compares';
import jobsBundle from '../data/jobs.generated.json';
import type { NormalizedJob } from '../../scripts/sync-it-ecosystem';

export const GET: APIRoute = async () => {
  const jobs = ((jobsBundle.jobs || []) as NormalizedJob[]).slice(0, 50);
  const lastBuild = new Date(jobsBundle.syncedAt || Date.now()).toUTCString();

  const items = [
    ...EDITORIAL_ARTICLES.map((a) => ({
      title: a.title,
      pubDate: new Date(a.updatedAt),
      description: `${a.answerFirst} ${a.metaDescription}`.trim(),
      link: `/articles/${a.slug}/`,
      categories: [a.category, 'IT Careers', 'Editorial Guide'],
    })),
    ...COMPARE_SUITES.map((c) => ({
      title: `[Compare] ${c.title}`,
      pubDate: new Date(jobsBundle.syncedAt || Date.now()),
      description: `${c.description} ${c.hiringNote}`,
      link: `/compare/${c.slug}/`,
      categories: [c.category, 'GitHub Star Compare'],
    })),
    ...jobs.map((j) => ({
      title: `${j.title} — ${j.company} (${j.location})`,
      pubDate: new Date(j.publishedAt),
      description: `${j.fieldName} · ${j.workMode} · ${j.salary} · Stack: ${(j.skills || []).slice(0, 4).join(', ')} — ${j.excerpt}`,
      link: `/jobs/${j.slug}/`,
      categories: [j.fieldName, j.workMode, j.source],
    })),
  ];

  return rss({
    title: `${SITE.name} — Global IT Jobs, Role Matrix & Stack Compare`,
    description: SITE.description,
    site: SITE.url,
    xmlns: {
      atom: 'http://www.w3.org/2005/Atom',
    },
    customData: [
      `<language>en-us</language>`,
      `<lastBuildDate>${lastBuild}</lastBuildDate>`,
      `<copyright>Copyright ${new Date().getFullYear()} ${SITE.brandLegalName}</copyright>`,
      `<managingEditor>${SITE.email} (${SITE.brandLegalName})</managingEditor>`,
      `<atom:link href="${SITE.url}/rss.xml" rel="self" type="application/rss+xml" />`,
    ].join('\n    '),
    items,
  });
};
