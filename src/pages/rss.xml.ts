import rss from '@astrojs/rss';
import type { APIRoute } from 'astro';
import { SITE } from '../config/site';
import { EDITORIAL_ARTICLES } from '../data/articles';
import jobsBundle from '../data/jobs.generated.json';
import type { NormalizedJob } from '../../scripts/sync-it-ecosystem';

export const GET: APIRoute = async () => {
  const jobs = ((jobsBundle.jobs || []) as NormalizedJob[]).slice(0, 25);

  const items = [
    ...EDITORIAL_ARTICLES.map((a) => ({
      title: a.title,
      pubDate: new Date(a.updatedAt),
      description: a.metaDescription,
      link: `/articles/${a.slug}/`,
    })),
    ...jobs.map((j) => ({
      title: `[Job] ${j.title} — ${j.company} (${j.location})`,
      pubDate: new Date(j.publishedAt),
      description: `${j.fieldName} • ${j.workMode} • ${j.salary} — ${j.excerpt}`,
      link: `/jobs/${j.slug}/`,
    })),
  ];

  return rss({
    title: `${SITE.name} — Global IT Jobs & Career Blog`,
    description: SITE.description,
    site: SITE.url,
    items,
  });
};
