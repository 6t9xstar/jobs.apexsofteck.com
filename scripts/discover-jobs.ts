import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { isRelevantItJob, parseCsvRows, stripHtml } from './sync-it-ecosystem';
import { IT_FIELDS } from '../src/data/taxonomy';

interface DiscoveredRow {
  id: string;
  keyword: string;
  category: string;
  job_title: string;
  company: string;
  location: string;
  work_mode: string;
  employment_type: string;
  salary: string;
  key_skills: string;
  posted_date: string;
  apply_link: string;
  source: string;
  synced_date: string;
}

const ROOT = path.resolve(import.meta.dir, '..');
const JOBS_DIR = path.join(ROOT, 'jobs');
const OUT_CSV = path.join(JOBS_DIR, 'auto-discovered-it-jobs.csv');
const HEADERS_ROW = 'id,keyword,category,job_title,company,location,work_mode,employment_type,salary,key_skills,posted_date,apply_link,source,synced_date';
const FETCH_HEADERS = {
  'User-Agent': 'ApexSofteck-Discovery/1.0 (https://jobs.apexsofteck.com)',
  Accept: 'application/json',
};

const DEFAULT_TOPICS = ['ai', 'kubernetes', 'security', 'data', 'rust', 'golang', 'react', 'devops', 'qa', 'sap', 'salesforce', 'flutter'];

const EXTRA_GREENHOUSE: { slug: string; company: string; category: string }[] = [
  { slug: 'affirm', company: 'Affirm', category: 'Software & Web Development' },
  { slug: 'flexport', company: 'Flexport', category: 'Software & Web Development' },
  { slug: 'robinhood', company: 'Robinhood', category: 'Software & Web Development' },
  { slug: 'lyft', company: 'Lyft', category: 'Software & Web Development' },
  { slug: 'fastly', company: 'Fastly', category: 'Cloud, Networking & Infrastructure' },
  { slug: 'mixpanel', company: 'Mixpanel', category: 'Data & Artificial Intelligence' },
  { slug: 'netlify', company: 'Netlify', category: 'Software & Web Development' },
];

const EXTRA_ASHBY: { slug: string; company: string; category: string }[] = [
  { slug: 'writer', company: 'Writer', category: 'Data & Artificial Intelligence' },
  { slug: 'coder', company: 'Coder', category: 'Cloud, Networking & Infrastructure' },
];

function csvCell(val: string): string {
  const s = String(val || '').replace(/\r?\n/g, ' ').trim();
  return /[",]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

function normUrl(u: string): string {
  return String(u || '').split('#')[0].split('?')[0].toLowerCase().replace(/\/+$/, '');
}

function guessCategory(title: string, fallback = 'Software & Web Development'): string {
  const t = title.toLowerCase();
  if (/(security|cyber|appsec|infosec|pentest|soc\b|grc|forensic|iam)/.test(t)) return 'Cybersecurity';
  if (/(data|bi\b|power bi|snowflake|dbt|analytics|etl|database|dba)/.test(t)) return 'Data & Artificial Intelligence';
  if (/(ai\b|ml\b|mlops|machine learning|llm|nlp|computer vision|robotics)/.test(t)) return 'Data & Artificial Intelligence';
  if (/(cloud|devops|sre|reliability|kubernetes|infrastructure|network|sysadmin|linux)/.test(t)) return 'Cloud, Networking & Infrastructure';
  if (/(qa\b|sdet|quality assurance|test automation|playwright|cypress)/.test(t)) return 'Design, Testing & Management';
  if (/(design|ui\/ux|ux\b|product manager|scrum)/.test(t)) return 'Design, Testing & Management';
  if (/(ios|android|flutter|mobile)/.test(t)) return 'Software & Web Development';
  const f = IT_FIELDS.find((x) => x.keywords.some((k) => t.includes(k)));
  return f ? f.name : fallback;
}

async function fetchJson<T>(url: string): Promise<T | null> {
  try {
    const res = await fetch(url, { headers: FETCH_HEADERS, signal: AbortSignal.timeout(9000) });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

async function loadExistingKeys(): Promise<{ urls: Set<string>; keys: Set<string>; existingRows: string[] }> {
  await mkdir(JOBS_DIR, { recursive: true });
  const urls = new Set<string>();
  const keys = new Set<string>();
  const existingRows: string[] = [];

  const files = (await readdir(JOBS_DIR)).filter((f) => f.toLowerCase().endsWith('.csv')).sort();
  for (const file of files) {
    const full = path.join(JOBS_DIR, file);
    const raw = await readFile(full, 'utf8');
    const rows = parseCsvRows(raw);
    if (rows.length < 2) continue;
    const hdr = rows[0].map((h) => h.trim());
    const idxTitle = hdr.indexOf('job_title');
    const idxCo = hdr.indexOf('company');
    const idxLink = hdr.indexOf('apply_link');
    for (let i = 1; i < rows.length; i++) {
      const r = rows[i];
      if (!r || r.length < 4) continue;
      const t = stripHtml(r[idxTitle] || '');
      const c = stripHtml(r[idxCo] || '');
      const u = String(r[idxLink] || '').trim();
      if (u) urls.add(normUrl(u));
      if (t && c) keys.add(`${t.toLowerCase().slice(0, 48)}::${c.toLowerCase().slice(0, 28)}`);
      if (file === path.basename(OUT_CSV) && r.length >= 14) {
        existingRows.push(r.slice(0, 14).map(csvCell).join(','));
      }
    }
  }
  return { urls, keys, existingRows };
}

async function discoverRemotiveTopics(topics: string[], today: string): Promise<DiscoveredRow[]> {
  const pages = await Promise.all(
    topics.map((kw) => fetchJson<{ jobs?: any[] }>(`https://remotive.com/api/remote-jobs?search=${encodeURIComponent(kw)}`).then((d) => ({ kw, jobs: d?.jobs || [] })))
  );
  const out: DiscoveredRow[] = [];
  for (const { kw, jobs } of pages) {
    for (const j of jobs) {
      const title = stripHtml(j.title || '');
      const company = stripHtml(j.company_name || '');
      const apply_link = String(j.url || '').trim();
      if (!title || !company || !apply_link.startsWith('http')) continue;
      if (!isRelevantItJob({ title, source: 'Remotive', id: `disc-rem-${j.id}` })) continue;
      out.push({
        id: `auto-rem-${j.id}`,
        keyword: kw,
        category: guessCategory(title, stripHtml(j.category || '')),
        job_title: title,
        company,
        location: stripHtml(j.candidate_required_location || 'Worldwide Remote') || 'Worldwide Remote',
        work_mode: 'Remote',
        employment_type: j.job_type ? String(j.job_type).replace(/_/g, ' ') : 'Full-time',
        salary: stripHtml(j.salary || '') || 'Competitive',
        key_skills: Array.isArray(j.tags) ? j.tags.slice(0, 4).join('; ') : kw,
        posted_date: String(j.publication_date || today).slice(0, 10),
        apply_link,
        source: 'Remotive',
        synced_date: today,
      });
    }
  }
  return out;
}

async function discoverArbeitnowDepth(today: string): Promise<DiscoveredRow[]> {
  const pages = await Promise.all(
    [13, 14, 15, 16, 17, 18, 19, 20, 21, 22].map((p) => fetchJson<{ data?: any[] }>(`https://www.arbeitnow.com/api/job-board-api?page=${p}`))
  );
  const out: DiscoveredRow[] = [];
  let seq = 0;
  for (const page of pages) {
    for (const j of page?.data || []) {
      const title = stripHtml(j.title || '');
      const company = stripHtml(j.company_name || '');
      const apply_link = String(j.url || '').trim();
      if (!title || !company || !apply_link.startsWith('http')) continue;
      if (!isRelevantItJob({ title, source: 'Arbeitnow', id: `auto-arb-${seq}` })) continue;
      const tags = Array.isArray(j.tags) ? j.tags : [];
      out.push({
        id: `auto-arb-${j.slug || seq++}`,
        keyword: tags[0] || 'IT',
        category: guessCategory(title),
        job_title: title,
        company,
        location: stripHtml(j.location || (j.remote ? 'Europe / Remote' : 'Europe')) || 'Europe',
        work_mode: j.remote ? 'Remote' : 'Hybrid',
        employment_type: Array.isArray(j.job_types) && j.job_types[0] ? String(j.job_types[0]) : 'Full-time',
        salary: 'Market Rate (EU/Global)',
        key_skills: tags.slice(0, 4).join('; ') || 'Software',
        posted_date: j.created_at ? new Date(j.created_at * 1000).toISOString().slice(0, 10) : today,
        apply_link,
        source: 'Arbeitnow',
        synced_date: today,
      });
    }
  }
  return out;
}

async function discoverAtsBoards(extraGh: typeof EXTRA_GREENHOUSE, extraAsh: typeof EXTRA_ASHBY, today: string): Promise<DiscoveredRow[]> {
  const ghRes = await Promise.all(
    extraGh.map(async (b) => ({ b, jobs: (await fetchJson<{ jobs?: any[] }>(`https://boards-api.greenhouse.io/v1/boards/${b.slug}/jobs`))?.jobs || [] }))
  );
  const ashRes = await Promise.all(
    extraAsh.map(async (b) => ({ b, jobs: (await fetchJson<{ jobs?: any[] }>(`https://api.ashbyhq.com/posting-api/job-board/${b.slug}`))?.jobs || [] }))
  );

  const out: DiscoveredRow[] = [];
  for (const { b, jobs } of ghRes) {
    for (const j of jobs) {
      const title = stripHtml(j.title || '');
      const apply_link = String(j.absolute_url || '').trim();
      if (!title || !apply_link.startsWith('http')) continue;
      if (!isRelevantItJob({ title, source: `${b.company} Careers`, id: `auto-gh-${b.slug}-${j.id}` })) continue;
      const loc = stripHtml(j.location?.name || 'Global') || 'Global';
      out.push({
        id: `auto-gh-${b.slug}-${j.id}`,
        keyword: b.company,
        category: guessCategory(title, b.category),
        job_title: title,
        company: b.company,
        location: loc,
        work_mode: /remote|anywhere/i.test(loc) ? 'Remote' : /hybrid/i.test(loc) ? 'Hybrid' : 'Onsite',
        employment_type: 'Full-time',
        salary: 'Direct Employer Band',
        key_skills: Array.isArray(j.departments) ? j.departments.map((d: any) => d.name).slice(0, 3).join('; ') : 'Engineering',
        posted_date: j.updated_at ? new Date(j.updated_at).toISOString().slice(0, 10) : today,
        apply_link,
        source: `${b.company} Careers`,
        synced_date: today,
      });
    }
  }
  for (const { b, jobs } of ashRes) {
    let idx = 0;
    for (const j of jobs) {
      const title = stripHtml(j.title || '');
      const apply_link = String(j.jobUrl || j.applyUrl || '').trim();
      if (!title || !apply_link.startsWith('http')) continue;
      if (!isRelevantItJob({ title, source: `${b.company} Careers`, id: `auto-ash-${b.slug}-${idx}` })) continue;
      const loc = stripHtml(j.location || 'Remote') || 'Remote';
      out.push({
        id: `auto-ash-${b.slug}-${String(j.id || idx++).slice(0, 10)}`,
        keyword: b.company,
        category: guessCategory(title, b.category),
        job_title: title,
        company: b.company,
        location: loc,
        work_mode: j.isRemote ? 'Remote' : /hybrid/i.test(loc) ? 'Hybrid' : 'Onsite',
        employment_type: stripHtml(j.employmentType || 'Full-time') || 'Full-time',
        salary: 'Direct Employer Band',
        key_skills: stripHtml(j.department || j.team || 'Engineering'),
        posted_date: j.publishedAt ? new Date(j.publishedAt).toISOString().slice(0, 10) : today,
        apply_link,
        source: `${b.company} Careers`,
        synced_date: today,
      });
    }
  }
  return out;
}

async function main() {
  const today = new Date().toISOString().slice(0, 10);
  const topicArg = process.argv.find((a) => a.startsWith('--topic='));
  const boardArg = process.argv.find((a) => a.startsWith('--board='));

  const topics = topicArg ? topicArg.slice(8).split(',').map((s) => s.trim()).filter(Boolean) : DEFAULT_TOPICS;
  const ghBoards = [...EXTRA_GREENHOUSE];
  const ashBoards = [...EXTRA_ASHBY];

  if (boardArg) {
    const val = boardArg.slice(8).trim();
    const [kind, slug] = val.includes(':') ? val.split(':') : ['greenhouse', val];
    if (slug) {
      const company = slug.charAt(0).toUpperCase() + slug.slice(1);
      if (kind === 'ashby') ashBoards.push({ slug, company, category: 'Software & Web Development' });
      else ghBoards.push({ slug, company, category: 'Software & Web Development' });
    }
  }

  console.log(`Discovering fresh global IT jobs across ${topics.length} topics, deep EU pages, and ${ghBoards.length + ashBoards.length} ATS boards...`);
  const [existing, remRows, arbRows, atsRows] = await Promise.all([
    loadExistingKeys(),
    discoverRemotiveTopics(topics, today),
    discoverArbeitnowDepth(today),
    discoverAtsBoards(ghBoards, ashBoards, today),
  ]);

  const candidates = [...atsRows, ...arbRows, ...remRows];
  const addedLines: string[] = [];

  for (const row of candidates) {
    const nu = normUrl(row.apply_link);
    const key = `${row.job_title.toLowerCase().slice(0, 48)}::${row.company.toLowerCase().slice(0, 28)}`;
    if (!nu || existing.urls.has(nu) || existing.keys.has(key)) continue;
    existing.urls.add(nu);
    existing.keys.add(key);

    addedLines.push(
      [
        row.id,
        row.keyword,
        row.category,
        row.job_title,
        row.company,
        row.location,
        row.work_mode,
        row.employment_type,
        row.salary,
        row.key_skills,
        row.posted_date,
        row.apply_link,
        row.source,
        row.synced_date,
      ]
        .map(csvCell)
        .join(',')
    );
  }

  const allLines = [HEADERS_ROW, ...existing.existingRows, ...addedLines];
  await writeFile(OUT_CSV, allLines.join('\n') + '\n', 'utf8');
  console.log(`Discovered ${addedLines.length} new unique IT jobs -> jobs/${path.basename(OUT_CSV)} (${existing.existingRows.length + addedLines.length} total auto-discovered rows).`);
}

if (import.meta.main) {
  main().catch((err) => {
    console.error('Job discovery failed:', err);
    process.exit(1);
  });
}
