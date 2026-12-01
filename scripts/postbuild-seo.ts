import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { MONETAG } from '../src/config/monetag';

const ROOT = path.resolve(import.meta.dir, '..');
const DIST = path.join(ROOT, 'dist');

async function main() {
  // 1. Check monetag-config.json or env to emit synchronous Monetag sw.js when pushZoneId is present
  let pushZone = MONETAG.pushZoneId.trim();
  let pushDomain = MONETAG.pushDomain.trim() || '3nbf4.com';

  try {
    const rawCfg = await readFile(path.join(ROOT, 'public', 'monetag-config.json'), 'utf8');
    const parsed = JSON.parse(rawCfg);
    if (!pushZone && parsed?.enabled && parsed?.pushZoneId) {
      pushZone = String(parsed.pushZoneId).trim();
    }
    if (parsed?.pushDomain) {
      pushDomain = String(parsed.pushDomain).trim();
    }
  } catch {
    // ignore
  }

  if (pushZone && Number(pushZone) > 0) {
    const swBody = [
      `self.options = {`,
      `    "domain": ${JSON.stringify(pushDomain)},`,
      `    "zoneId": ${Number(pushZone)}`,
      `};`,
      `self.lary = "";`,
      `importScripts('https://${pushDomain}/act/files/service-worker.min.js?r=sw');`,
      '',
    ].join('\n');
    await writeFile(path.join(DIST, 'sw.js'), swBody, 'utf8');
    console.log(`Configured Monetag push sw.js for zone ${pushZone} (${pushDomain}).`);
  }

  // 2. Append sitemap-images.xml to robots/sitemap index verification check
  const requiredFiles = [
    'index.html',
    'jobs/index.html',
    'post-job/index.html',
    'roles/index.html',
    'compare/index.html',
    'compare/ai-agent-frameworks/index.html',
    'fields/index.html',
    'regions/index.html',
    'skills/index.html',
    'platforms/index.html',
    'companies/index.html',
    'certifications/index.html',
    'articles/index.html',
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

  for (const rel of requiredFiles) {
    const target = path.join(DIST, rel);
    await readFile(target); // throws if missing
  }

  console.log(`Post-build SEO verification passed: all ${requiredFiles.length} core deliverables exist in dist/.`);
}

main().catch((err) => {
  console.error('Post-build verification failed:', err);
  process.exit(1);
});
