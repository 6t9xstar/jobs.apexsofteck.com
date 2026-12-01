import { existsSync } from 'node:fs';
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { MONETAG } from '../src/config/monetag';

const ROOT = path.resolve(import.meta.dir, '..');
const DIST = path.join(ROOT, 'dist');

async function main() {
  // 1. Emit service worker config at build time (zero public JSON config file)
  const pushZone = MONETAG.pushZoneId.trim();
  const pushDomain = MONETAG.pushDomain.trim() || '3nbf4.com';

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
    console.log(`Configured push sw.js for zone ${pushZone} (${pushDomain}).`);
  }

  // 2. Keep dist/sitemap-index.xml synchronized with dist/sitemap.xml (including sitemap-images.xml)
  const sitemapXml = await readFile(path.join(DIST, 'sitemap.xml'), 'utf8');
  await writeFile(path.join(DIST, 'sitemap-index.xml'), sitemapXml, 'utf8');

  // 3. Enforce no internal/admin config artifacts leak into dist/
  const forbiddenFiles = ['admin/index.html', 'monetag-config.json'];
  for (const rel of forbiddenFiles) {
    if (existsSync(path.join(DIST, rel))) {
      throw new Error(`Forbidden internal artifact found in dist/: ${rel}`);
    }
  }

  // 4. Verify core SEO deliverables
  const requiredFiles = [
    'index.html',
    'jobs/index.html',
    'finder/index.html',
    'post-job/index.html',
    'roles/index.html',
    'roles/mlops-engineer/index.html',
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
    await readFile(path.join(DIST, rel));
  }

  console.log(`Post-build SEO verification passed: all ${requiredFiles.length} core deliverables exist cleanly in dist/.`);
}

main().catch((err) => {
  console.error('Post-build verification failed:', err);
  process.exit(1);
});
