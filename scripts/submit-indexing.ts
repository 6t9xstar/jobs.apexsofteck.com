import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { SITE } from '../src/config/site';

const ROOT = path.resolve(import.meta.dir, '..');
const DIST = path.join(ROOT, 'dist');
const INDEXNOW_KEY = 'a4f9d32e8c1b47069e2f1a8d5b3c709e';
const BING_API_BASE = 'https://ssl.bing.com/webmaster/api.svc/json';

const DRY_RUN = process.argv.includes('--dry-run');
const LIMIT_ARG = process.argv.find((a) => a.startsWith('--limit='));
const MAX_URLS = LIMIT_ARG ? Math.max(1, Number(LIMIT_ARG.split('=')[1]) || 700) : 700;

function extractLocsFromXml(xml: string): string[] {
  return Array.from(xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/gi)).map((m) => m[1].trim());
}

export function collectBuiltUrls(): string[] {
  const urls = new Set<string>([
    `${SITE.url}/`,
    `${SITE.url}/jobs/`,
    `${SITE.url}/finder/`,
    `${SITE.url}/post-job/`,
    `${SITE.url}/roles/`,
    `${SITE.url}/compare/`,
    `${SITE.url}/fields/`,
    `${SITE.url}/regions/`,
    `${SITE.url}/skills/`,
    `${SITE.url}/platforms/`,
    `${SITE.url}/companies/`,
    `${SITE.url}/certifications/`,
    `${SITE.url}/articles/`,
  ]);

  for (const xmlFile of ['sitemap-0.xml', 'sitemap-images.xml']) {
    const p = path.join(DIST, xmlFile);
    if (!existsSync(p)) continue;
    for (const loc of extractLocsFromXml(readFileSync(p, 'utf8'))) {
      if (loc.startsWith(SITE.url) && !loc.includes('/admin/') && !loc.includes('/404')) {
        urls.add(loc);
      }
    }
  }

  return Array.from(urls).slice(0, MAX_URLS);
}

async function callBingApi(
  method: string,
  apiKey: string,
  opts: { query?: Record<string, string>; body?: Record<string, unknown> }
) {
  const url = new URL(`${BING_API_BASE}/${method}`);
  url.searchParams.set('apikey', apiKey);
  if (opts.query) {
    for (const [k, v] of Object.entries(opts.query)) {
      url.searchParams.set(k, v);
    }
  }

  const isPost = Boolean(opts.body);
  const res = await fetch(url.toString(), {
    method: isPost ? 'POST' : 'GET',
    headers: isPost
      ? { 'Content-Type': 'application/json; charset=utf-8', Accept: 'application/json' }
      : { Accept: 'application/json' },
    body: isPost ? JSON.stringify(opts.body) : undefined,
    signal: AbortSignal.timeout(12000),
  });

  const text = await res.text().catch(() => '');
  let parsed: Record<string, any> = {};
  try {
    parsed = text ? JSON.parse(text) : {};
  } catch {
    parsed = { raw: text };
  }

  if (!res.ok || parsed.ErrorCode) {
    throw new Error(`Bing API ${method} error (${res.status}): ${parsed.Message || text || 'Unknown error'}`);
  }
  return parsed;
}

async function submitIndexNow(urls: string[]): Promise<void> {
  const host = new URL(SITE.url).hostname;
  const keyLocation = `${SITE.url}/${INDEXNOW_KEY}.txt`;
  const endpoints = [
    'https://api.indexnow.org/indexnow',
    'https://www.bing.com/indexnow',
    'https://yandex.com/indexnow',
  ];

  const payload = {
    host,
    key: INDEXNOW_KEY,
    keyLocation,
    urlList: urls.slice(0, 10000),
  };

  if (DRY_RUN) {
    console.log(`[Dry Run] IndexNow ready for ${payload.urlList.length} URLs with keyLocation=${keyLocation}`);
    return;
  }

  for (const ep of endpoints) {
    try {
      const res = await fetch(ep, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json; charset=utf-8' },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(10000),
      });
      console.log(`IndexNow ${ep} -> HTTP ${res.status}`);
    } catch (err) {
      console.warn(`IndexNow ${ep} skipped:`, (err as Error).message);
    }
  }
}

async function submitBingWebmaster(urls: string[]): Promise<void> {
  const apiKey = (process.env.BING_WEBMASTER_API_KEY || '').trim();
  if (!apiKey) {
    console.log('BING_WEBMASTER_API_KEY not set — skipping authenticated Bing Webmaster API submission.');
    return;
  }

  const sitemaps = [
    `${SITE.url}/sitemap-index.xml`,
    `${SITE.url}/sitemap.xml`,
    `${SITE.url}/sitemap-images.xml`,
    `${SITE.url}/rss.xml`,
  ];

  if (DRY_RUN) {
    console.log(`[Dry Run] Bing Webmaster API ready for ${urls.length} URLs & ${sitemaps.length} feeds.`);
    return;
  }

  const quota = await callBingApi('GetUrlSubmissionQuota', apiKey, {
    query: { siteUrl: SITE.url },
  });

  const dailyQuota = Number(quota?.d?.DailyQuota ?? quota?.DailyQuota ?? 100);
  const monthlyQuota = Number(quota?.d?.MonthlyQuota ?? quota?.MonthlyQuota ?? 0);
  console.log(`Bing Webmaster Quota -> DailyQuota: ${dailyQuota}, MonthlyQuota: ${monthlyQuota}`);

  for (const feedUrl of sitemaps) {
    try {
      await callBingApi('SubmitFeed', apiKey, { body: { siteUrl: SITE.url, feedUrl } });
      console.log(`Bing SubmitFeed accepted -> ${feedUrl}`);
    } catch (err) {
      console.warn(`Bing SubmitFeed warn (${feedUrl}):`, (err as Error).message);
    }
  }

  if (dailyQuota <= 0) {
    console.log('Bing DailyQuota exhausted for today — skipping SubmitUrlBatch.');
    return;
  }

  const allowed = urls.slice(0, dailyQuota);
  for (let i = 0; i < allowed.length; i += 100) {
    const chunk = allowed.slice(i, i + 100);
    await callBingApi('SubmitUrlBatch', apiKey, { body: { siteUrl: SITE.url, urlList: chunk } });
    console.log(`Bing SubmitUrlBatch accepted chunk of ${chunk.length} URLs.`);
  }
}

async function main() {
  const urls = collectBuiltUrls();
  console.log(`Collected ${urls.length} canonical URLs from dist/ for indexing.`);
  await submitIndexNow(urls);
  await submitBingWebmaster(urls);
}

if (import.meta.main) {
  main().catch((err) => {
    console.error('Indexing submission error:', err);
    process.exit(1);
  });
}
