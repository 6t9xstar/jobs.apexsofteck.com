import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { execSync } from 'node:child_process';
import path from 'node:path';
import { IT_FIELDS, GLOBAL_REGIONS, SEED_REPOS } from '../src/data/taxonomy';
import { COMPARE_SUITES } from '../src/data/compares';
import { IT_ROLES } from '../src/data/roles';

export interface NormalizedJob {
  id: string;
  slug: string;
  title: string;
  company: string;
  companyLogo?: string;
  fieldSlug: string;
  fieldName: string;
  regionSlug: string;
  location: string;
  workMode: 'Remote' | 'Hybrid' | 'Onsite';
  employmentType: string;
  seniority: string;
  salary: string;
  skills: string[];
  excerpt: string;
  source: string;
  applyUrl: string;
  publishedAt: string;
  visaFriendly?: boolean;
  hasDetailPage?: boolean;
}

export interface NormalizedRepo {
  fullName: string;
  name: string;
  owner: string;
  avatarUrl: string;
  fieldSlug: string;
  category: string;
  summary: string;
  whyUseIt: string;
  stars: number;
  forks: number;
  openIssues: number;
  license: string;
  language: string;
  topics: string[];
  url: string;
  homepage: string;
  createdAt: string;
  updatedAt: string;
  featuredOwner: boolean;
}

export interface RemoteCompany {
  slug: string;
  name: string;
  region: string;
  website: string;
  careersUrl: string;
  technologies: string[];
  summary: string;
  repoSourceUrl: string;
}

const ROOT = path.resolve(import.meta.dir, '..');
const DATA_DIR = path.join(ROOT, 'src', 'data');
const PUBLIC_API_DIR = path.join(ROOT, 'public', 'api');
const SAFE_MODE = process.argv.includes('--safe');

const headers: Record<string, string> = {
  'User-Agent': 'ApexSofteck-Jobs-Sync/1.0 (https://jobs.apexsofteck.com)',
  Accept: 'application/json, text/plain, */*',
};

let ghToken = process.env.GITHUB_TOKEN || '';
if (!ghToken) {
  try {
    ghToken = execSync('gh auth token', { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim();
  } catch {
    ghToken = '';
  }
}
if (ghToken) {
  headers.Authorization = `Bearer ${ghToken}`;
}

export function stripHtml(raw: string): string {
  const decode = (v: string) =>
    v
      .replace(/&nbsp;/gi, ' ')
      .replace(/&amp;/gi, '&')
      .replace(/&lt;/gi, '<')
      .replace(/&gt;/gi, '>')
      .replace(/&quot;/gi, '"')
      .replace(/&#39;|&#x27;/gi, "'");

  let clean = decode(String(raw || ''));
  clean = clean
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ');
  clean = decode(clean).replace(/<[^>]+>/g, ' ');
  return clean.replace(/\s+/g, ' ').trim();
}

function slugify(input: string): string {
  return String(input || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 72);
}

const KNOWN_SKILLS = [
  'TypeScript', 'JavaScript', 'Python', 'Go', 'Rust', 'Java', 'C++', 'C#', '.NET', 'PHP', 'Ruby', 'Swift', 'Kotlin', 'Dart', 'Flutter',
  'React', 'Next.js', 'Astro', 'Vue', 'Node.js', 'SQL', 'PostgreSQL', 'MySQL', 'MongoDB', 'Redis', 'Snowflake', 'BigQuery', 'Power BI', 'dbt',
  'AWS', 'Azure', 'GCP', 'Cloudflare', 'Docker', 'Kubernetes', 'Terraform', 'Ansible', 'Linux', 'GitHub Actions', 'CI/CD', 'OpenTelemetry',
  'PyTorch', 'TensorFlow', 'LLM', 'RAG', 'MCP', 'MLOps', 'LangChain', 'Figma', 'Playwright', 'Cypress', 'Selenium', 'Solidity', 'Shopify', 'SAP',
];

function extractSkills(text: string, tags: string[] = []): string[] {
  const hay = `${text} ${tags.join(' ')}`.toLowerCase();
  const found = new Set<string>();
  for (const tag of tags) {
    const clean = String(tag || '').trim();
    if (clean && clean.length >= 2 && clean.length <= 24 && !clean.includes('http')) {
      found.add(clean);
    }
  }
  for (const skill of KNOWN_SKILLS) {
    const token = skill.toLowerCase();
    if (hay.includes(token)) found.add(skill);
    if (found.size >= 8) break;
  }
  return Array.from(found).slice(0, 8);
}

function classifyField(title: string, category = '', description = '', tags: string[] = []): typeof IT_FIELDS[number] {
  const weighted = `${title} ${title} ${category} ${tags.join(' ')} ${description.slice(0, 450)}`.toLowerCase();
  let bestField = IT_FIELDS[0];
  let bestScore = 0;

  for (const field of IT_FIELDS) {
    let score = 0;
    for (const kw of field.keywords) {
      if (title.toLowerCase().includes(kw)) score += 5;
      else if (weighted.includes(kw)) score += 2;
    }
    if (score > bestScore) {
      bestScore = score;
      bestField = field;
    }
  }
  return bestField;
}

function classifyRegion(location: string): typeof GLOBAL_REGIONS[number] {
  const loc = (location || '').toLowerCase();
  if (!loc || loc.includes('worldwide') || loc.includes('anywhere') || loc.includes('global') || loc === 'remote') {
    return GLOBAL_REGIONS[0];
  }
  for (const reg of GLOBAL_REGIONS.slice(1)) {
    if (reg.matchTerms.some((term) => loc.includes(term))) {
      return reg;
    }
  }
  return GLOBAL_REGIONS[0];
}

export function inferSeniority(title: string, fallback = 'Mid – Senior'): string {
  const t = title.toLowerCase();
  if (/(principal|staff|distinguished|architect|head of|vp |director)/.test(t)) return 'Staff / Principal';
  if (/(senior|sr\.|lead|iii)/.test(t)) return 'Senior';
  if (/(intern|internship|new grad|graduate|junior|jr\.|entry|associate)/.test(t)) return 'Junior / New Grad';
  return fallback;
}

async function fetchJson<T>(url: string, timeoutMs = 12000): Promise<T | null> {
  try {
    const res = await fetch(url, { headers, signal: AbortSignal.timeout(timeoutMs) });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

async function fetchText(url: string, timeoutMs = 12000): Promise<string | null> {
  try {
    const res = await fetch(url, { headers, signal: AbortSignal.timeout(timeoutMs) });
    if (!res.ok) return null;
    return await res.text();
  } catch {
    return null;
  }
}

async function fetchRemotive(): Promise<NormalizedJob[]> {
  const urls = [
    'https://remotive.com/api/remote-jobs',
    'https://remotive.com/api/remote-jobs?category=software-dev',
    'https://remotive.com/api/remote-jobs?category=devops',
    'https://remotive.com/api/remote-jobs?category=data',
    'https://remotive.com/api/remote-jobs?category=qa',
    'https://remotive.com/api/remote-jobs?category=design',
    'https://remotive.com/api/remote-jobs?category=product',
    'https://remotive.com/api/remote-jobs?category=project-management',
  ];
  const pages = await Promise.all(urls.map((u) => fetchJson<{ jobs?: any[] }>(u)));
  const combined = pages.flatMap((p) => p?.jobs || []);
  return combined.map((j) => {
    const desc = stripHtml(j.description || '');
    const field = classifyField(j.title, j.category, desc, j.tags || []);
    const region = classifyRegion(j.candidate_required_location || 'Worldwide');
    return {
      id: `rem-${j.id}`,
      slug: `${slugify(j.title)}-${slugify(j.company_name)}-rem${j.id}`,
      title: String(j.title || '').trim(),
      company: String(j.company_name || 'Unknown Company').trim(),
      companyLogo: j.company_logo || undefined,
      fieldSlug: field.slug,
      fieldName: field.name,
      regionSlug: region.slug,
      location: j.candidate_required_location || 'Worldwide Remote',
      workMode: 'Remote',
      employmentType: j.job_type ? String(j.job_type).replace(/_/g, ' ') : 'Full-Time',
      seniority: inferSeniority(j.title),
      salary: j.salary ? String(j.salary).trim() : 'Competitive',
      skills: extractSkills(`${j.title} ${desc}`, j.tags || []),
      excerpt: desc.slice(0, 240) + (desc.length > 240 ? '...' : ''),
      source: 'Remotive',
      applyUrl: j.url,
      publishedAt: j.publication_date || new Date().toISOString(),
    };
  });
}

async function fetchArbeitnow(): Promise<NormalizedJob[]> {
  const b1 = await Promise.all([1, 2, 3, 4, 5, 6].map((p) => fetchJson<{ data?: any[] }>(`https://www.arbeitnow.com/api/job-board-api?page=${p}`)));
  const b2 = await Promise.all([7, 8, 9, 10, 11, 12].map((p) => fetchJson<{ data?: any[] }>(`https://www.arbeitnow.com/api/job-board-api?page=${p}`)));
  const rows = [...b1, ...b2].flatMap((p) => p?.data || []);
  if (!rows.length) return [];
  return rows.map((j, idx) => {
    const desc = stripHtml(j.description || '');
    const tags = Array.isArray(j.tags) ? j.tags : [];
    const field = classifyField(j.title, '', desc, tags);
    const loc = j.location || (j.remote ? 'Europe / Remote' : 'Europe');
    const region = classifyRegion(loc);
    const isoDate = j.created_at ? new Date(j.created_at * 1000).toISOString() : new Date().toISOString();
    return {
      id: `arb-${j.slug || idx}`,
      slug: `${slugify(j.title)}-${slugify(j.company_name)}-arb${idx}`,
      title: String(j.title || '').trim(),
      company: String(j.company_name || 'European Tech Employer').trim(),
      fieldSlug: field.slug,
      fieldName: field.name,
      regionSlug: region.slug === 'worldwide' && !j.remote ? 'europe' : region.slug,
      location: loc,
      workMode: j.remote ? 'Remote' : 'Hybrid',
      employmentType: Array.isArray(j.job_types) && j.job_types[0] ? String(j.job_types[0]) : 'Full-Time',
      seniority: inferSeniority(j.title),
      salary: 'Market Rate (EU/Global)',
      skills: extractSkills(`${j.title} ${desc}`, tags),
      excerpt: desc.slice(0, 240) + (desc.length > 240 ? '...' : ''),
      source: 'Arbeitnow',
      applyUrl: j.url,
      publishedAt: isoDate,
      visaFriendly: tags.some((t: string) => /visa/i.test(t)) || /visa sponsor|relocation/i.test(desc),
    };
  });
}

async function fetchHimalayas(): Promise<NormalizedJob[]> {
  const offsets = [0, 20, 40, 60, 80, 100, 120, 140, 160, 180];
  const pages = await Promise.all(offsets.map((o) => fetchJson<{ jobs?: any[] }>(`https://himalayas.app/jobs/api?limit=20&offset=${o}`)));
  const rawJobs = pages.flatMap((d) => d?.jobs || []);
  if (!rawJobs.length) return [];
  return rawJobs.map((j, idx) => {
    const desc = stripHtml(j.description || j.excerpt || '');
    const cats = Array.isArray(j.categories) ? j.categories : [];
    const field = classifyField(j.title, cats.join(' '), desc);
    const locs = Array.isArray(j.locationRestrictions) && j.locationRestrictions.length
      ? j.locationRestrictions.join(', ')
      : 'Worldwide Remote';
    const region = classifyRegion(locs);
    let salary = 'Competitive';
    if (j.minSalary && j.maxSalary) {
      salary = `${j.currency || 'USD'} ${Math.round(j.minSalary / 1000)}k – ${Math.round(j.maxSalary / 1000)}k`;
    } else if (j.minSalary) {
      salary = `${j.currency || 'USD'} ${Math.round(j.minSalary / 1000)}k+`;
    }
    const pub = j.pubDate ? new Date(j.pubDate * 1000).toISOString() : new Date().toISOString();
    return {
      id: `him-${idx}-${slugify(j.title).slice(0, 20)}`,
      slug: `${slugify(j.title)}-${slugify(j.companyName)}-him${idx}`,
      title: String(j.title || '').trim(),
      company: String(j.companyName || 'Remote Tech').trim(),
      companyLogo: j.companyLogo || undefined,
      fieldSlug: field.slug,
      fieldName: field.name,
      regionSlug: region.slug,
      location: locs,
      workMode: 'Remote',
      employmentType: j.employmentType || 'Full-Time',
      seniority: Array.isArray(j.seniority) && j.seniority[0] ? j.seniority.join(' / ') : inferSeniority(j.title),
      salary,
      skills: extractSkills(`${j.title} ${desc}`, cats),
      excerpt: (j.excerpt ? stripHtml(j.excerpt) : desc).slice(0, 240) + '...',
      source: 'Himalayas',
      applyUrl: j.applicationLink || j.guid,
      publishedAt: pub,
    };
  });
}

async function fetchJobicy(): Promise<NormalizedJob[]> {
  const feeds = [
    'https://jobicy.com/api/v2/remote-jobs?count=50',
    'https://jobicy.com/api/v2/remote-jobs?count=50&tag=dev',
    'https://jobicy.com/api/v2/remote-jobs?count=50&tag=data-science',
    'https://jobicy.com/api/v2/remote-jobs?count=50&tag=devops',
    'https://jobicy.com/api/v2/remote-jobs?count=50&tag=cybersecurity',
  ];
  const pages = await Promise.all(feeds.map((u) => fetchJson<{ jobs?: any[] }>(u)));
  const combined = pages.flatMap((d) => d?.jobs || []);
  if (!combined.length) return [];
  return combined.map((j) => {
    const desc = stripHtml(j.jobDescription || j.jobExcerpt || '');
    const ind = Array.isArray(j.jobIndustry) ? j.jobIndustry.join(' ') : String(j.jobIndustry || '');
    const field = classifyField(j.jobTitle, ind, desc);
    const region = classifyRegion(j.jobGeo || 'Anywhere');
    let salary = 'Competitive';
    if (j.salaryMin && j.salaryMax) {
      salary = `${j.salaryCurrency || 'USD'} ${j.salaryMin} – ${j.salaryMax}`;
    }
    return {
      id: `jcy-${j.id}`,
      slug: `${slugify(j.jobTitle)}-${slugify(j.companyName)}-jcy${j.id}`,
      title: stripHtml(j.jobTitle || ''),
      company: stripHtml(j.companyName || 'Remote Team'),
      companyLogo: j.companyLogo || undefined,
      fieldSlug: field.slug,
      fieldName: field.name,
      regionSlug: region.slug,
      location: j.jobGeo || 'Worldwide Remote',
      workMode: 'Remote',
      employmentType: Array.isArray(j.jobType) ? j.jobType.join(', ') : String(j.jobType || 'Full-Time'),
      seniority: j.jobLevel || inferSeniority(j.jobTitle || ''),
      salary,
      skills: extractSkills(`${j.jobTitle} ${ind} ${desc}`),
      excerpt: stripHtml(j.jobExcerpt || desc).slice(0, 240) + '...',
      source: 'Jobicy',
      applyUrl: j.url,
      publishedAt: j.pubDate ? new Date(j.pubDate).toISOString() : new Date().toISOString(),
    };
  });
}

async function fetchRemoteOK(): Promise<NormalizedJob[]> {
  const data = await fetchJson<any[]>('https://remoteok.com/api');
  if (!Array.isArray(data)) return [];
  return data
    .slice(1)
    .filter((j) => j && j.position && j.url)
    .map((j) => {
      const desc = stripHtml(j.description || '');
      const tags = Array.isArray(j.tags) ? j.tags : [];
      const field = classifyField(j.position, '', desc, tags);
      const region = classifyRegion(j.location || 'Worldwide');
      let salary = 'Competitive';
      if (j.salary_min && j.salary_max) {
        salary = `$${Math.round(j.salary_min / 1000)}k – $${Math.round(j.salary_max / 1000)}k`;
      }
      return {
        id: `rok-${j.id}`,
        slug: `${slugify(j.position)}-${slugify(j.company)}-rok${j.id}`,
        title: String(j.position).trim(),
        company: String(j.company || 'RemoteOK Employer').trim(),
        companyLogo: j.company_logo || j.logo || undefined,
        fieldSlug: field.slug,
        fieldName: field.name,
        regionSlug: region.slug,
        location: j.location || 'Worldwide Remote',
        workMode: 'Remote',
        employmentType: 'Full-Time',
        seniority: inferSeniority(j.position),
        salary,
        skills: extractSkills(`${j.position} ${desc}`, tags),
        excerpt: desc.slice(0, 240) + (desc.length > 240 ? '...' : ''),
        source: 'RemoteOK',
        applyUrl: j.apply_url || j.url,
        publishedAt: j.date || new Date().toISOString(),
      };
    });
}

async function fetchWeWorkRemotely(): Promise<NormalizedJob[]> {
  const feeds = [
    'https://weworkremotely.com/remote-jobs.rss',
    'https://weworkremotely.com/categories/remote-devops-sysadmin-jobs.rss',
    'https://weworkremotely.com/categories/remote-design-jobs.rss',
    'https://weworkremotely.com/categories/remote-programming-jobs.rss',
    'https://weworkremotely.com/categories/remote-full-stack-programming-jobs.rss',
    'https://weworkremotely.com/categories/remote-back-end-programming-jobs.rss',
    'https://weworkremotely.com/categories/remote-front-end-programming-jobs.rss',
    'https://weworkremotely.com/categories/remote-product-jobs.rss',
  ];
  const xmlList = await Promise.all(feeds.map((u) => fetchText(u, 10000)));
  const items: { block: string; feedIdx: number }[] = [];
  xmlList.forEach((xml, feedIdx) => {
    if (!xml) return;
    for (const m of Array.from(xml.matchAll(/<item>([\s\S]*?)<\/item>/g)).slice(0, 60)) {
      items.push({ block: m[1], feedIdx });
    }
  });
  return items.map(({ block }, idx) => {
    const tag = (name: string) => {
      const r = block.match(new RegExp(`<${name}[^>]*><!\\[CDATA\\[([\\s\\S]*?)\\]\\]><\\/${name}>|<${name}[^>]*>([\\s\\S]*?)<\\/${name}>`, 'i'));
      return stripHtml((r?.[1] ?? r?.[2] ?? '').trim());
    };
    const rawTitle = tag('title');
    const [companyPart, rolePart] = rawTitle.includes(':') ? rawTitle.split(/:(.+)/).map((s) => s.trim()) : ['WWR Employer', rawTitle];
    const desc = tag('description');
    const regionText = tag('region') || 'Worldwide Remote';
    const category = tag('category') || '';
    const link = tag('link');
    const pubDate = tag('pubDate');
    const field = classifyField(rolePart || rawTitle, category, desc);
    const region = classifyRegion(regionText);
    return {
      id: `wwr-${idx}-${slugify(rawTitle).slice(0, 20)}`,
      slug: `${slugify(rolePart || rawTitle)}-${slugify(companyPart)}-wwr${idx}`,
      title: rolePart || rawTitle,
      company: companyPart || 'WeWorkRemotely Partner',
      fieldSlug: field.slug,
      fieldName: field.name,
      regionSlug: region.slug,
      location: regionText || 'Anywhere',
      workMode: 'Remote' as const,
      employmentType: tag('type') || 'Full-Time',
      seniority: inferSeniority(rolePart || rawTitle),
      salary: 'Remote Package',
      skills: extractSkills(`${rolePart} ${category} ${desc}`),
      excerpt: desc.slice(0, 240) + (desc.length > 240 ? '...' : ''),
      source: 'WeWorkRemotely',
      applyUrl: link,
      publishedAt: pubDate ? new Date(pubDate).toISOString() : new Date().toISOString(),
    };
  }).filter((j) => j.title && j.applyUrl);
}

async function fetchGreenhouseBoards(): Promise<NormalizedJob[]> {
  const boards = [
    { slug: 'psiquantum', company: 'PsiQuantum', limit: 250, hints: ['Quantum', 'FPGA', 'ASIC', 'Firmware', 'Hardware'] },
    { slug: 'proton', company: 'Proton', limit: 200, hints: ['Cryptography', 'Rust', 'C++', 'Security', 'Linux'] },
    { slug: 'mongodb', company: 'MongoDB', limit: 260, hints: ['MongoDB', 'Database', 'Storage', 'C++', 'Go'] },
    { slug: 'okta', company: 'Okta', limit: 250, hints: ['IAM', 'Identity', 'Security', 'GRC', 'Cloud'] },
    { slug: 'canonical', company: 'Canonical', limit: 260, hints: ['Ubuntu', 'Linux', 'Kubernetes', 'Virtualization', 'Embedded'] },
    { slug: 'gitlab', company: 'GitLab', limit: 260, hints: ['GitLab', 'DevSecOps', 'SRE', 'Ruby', 'Go'] },
    { slug: 'grafanalabs', company: 'Grafana Labs', limit: 220, hints: ['Prometheus', 'OpenTelemetry', 'Grafana', 'SRE', 'Go'] },
    { slug: 'cloudflare', company: 'Cloudflare', limit: 280, hints: ['Cloudflare', 'Workers', 'BGP', 'Rust', 'Zero Trust'] },
    { slug: 'databricks', company: 'Databricks', limit: 300, hints: ['Spark', 'Delta Lake', 'Databricks', 'Python', 'SQL'] },
    { slug: 'anthropic', company: 'Anthropic', limit: 250, hints: ['AI Safety', 'LLM', 'PyTorch', 'Python', 'Infrastructure'] },
    { slug: 'scaleai', company: 'Scale AI', limit: 200, hints: ['AI', 'RLHF', 'Evals', 'Python', 'MLOps'] },
    { slug: 'figma', company: 'Figma', limit: 200, hints: ['Design Systems', 'WebGL', 'C++', 'TypeScript', 'UI/UX'] },
    { slug: 'vercel', company: 'Vercel', limit: 150, hints: ['Next.js', 'React', 'TypeScript', 'Edge', 'DX'] },
    { slug: 'stripe', company: 'Stripe', limit: 420, hints: ['Payments', 'Ruby', 'Go', 'Distributed Systems', 'Security'] },
    { slug: 'datadog', company: 'Datadog', limit: 320, hints: ['Observability', 'Go', 'Python', 'Kubernetes', 'APM'] },
    { slug: 'zscaler', company: 'Zscaler', limit: 320, hints: ['Zero Trust', 'Cloud Security', 'SASE', 'Linux', 'Networking'] },
    { slug: 'elastic', company: 'Elastic', limit: 280, hints: ['Elasticsearch', 'Search', 'Go', 'Java', 'Observability'] },
    { slug: 'waymo', company: 'Waymo', limit: 280, hints: ['Autonomous Systems', 'C++', 'Robotics', 'ML', 'Embedded'] },
    { slug: 'coreweave', company: 'CoreWeave', limit: 260, hints: ['GPU Cloud', 'Kubernetes', 'InfiniBand', 'SRE', 'Linux'] },
    { slug: 'brex', company: 'Brex', limit: 240, hints: ['Kotlin', 'Elixir', 'TypeScript', 'FinTech', 'Data'] },
    { slug: 'roblox', company: 'Roblox', limit: 240, hints: ['Game Engine', 'C++', 'Lua', 'Infrastructure', 'Security'] },
    { slug: 'coinbase', company: 'Coinbase', limit: 240, hints: ['Blockchain', 'Go', 'React Native', 'Security', 'Wallet'] },
    { slug: 'airbnb', company: 'Airbnb', limit: 200, hints: ['Java', 'React', 'Data Platform', 'ML', 'Cloud'] },
    { slug: 'pinterest', company: 'Pinterest', limit: 180, hints: ['Recommendations', 'ML', 'Python', 'Java', 'Data'] },
    { slug: 'reddit', company: 'Reddit', limit: 180, hints: ['Go', 'Python', 'Kubernetes', 'Ads ML', 'Android'] },
    { slug: 'twilio', company: 'Twilio', limit: 150, hints: ['APIs', 'VoIP', 'Telecom', 'Java', 'Cloud'] },
    { slug: 'instacart', company: 'Instacart', limit: 140, hints: ['ML', 'Python', 'React', 'Logistics Tech', 'Data'] },
    { slug: 'chime', company: 'Chime', limit: 120, hints: ['Ruby', 'Go', 'AWS', 'Mobile', 'Security'] },
    { slug: 'duolingo', company: 'Duolingo', limit: 100, hints: ['iOS', 'Android', 'AI', 'Python', 'Product Design'] },
    { slug: 'dropbox', company: 'Dropbox', limit: 100, hints: ['Storage', 'Rust', 'Python', 'Distributed Systems', 'ML'] },
    { slug: 'discord', company: 'Discord', limit: 80, hints: ['Rust', 'Elixir', 'React', 'WebRTC', 'Infrastructure'] },
  ];

  const responses: { b: (typeof boards)[number]; list: any[] }[] = [];
  for (let i = 0; i < boards.length; i += 10) {
    const chunk = boards.slice(i, i + 10);
    const batch = await Promise.all(
      chunk.map(async (b) => {
        const data = await fetchJson<{ jobs?: any[] }>(`https://boards-api.greenhouse.io/v1/boards/${b.slug}/jobs`, 10000);
        return { b, list: data?.jobs || [] };
      })
    );
    responses.push(...batch);
  }

  const jobs: NormalizedJob[] = [];
  for (const { b, list } of responses) {
    let added = 0;
    for (const j of list) {
      if (added >= b.limit) break;
      const title = stripHtml(j.title || '');
      const applyUrl = String(j.absolute_url || '').trim();
      if (!title || !applyUrl.startsWith('http')) continue;
      if (NON_IT_TITLE_RE.test(title) || !IT_TITLE_SIGNAL_RE.test(title)) continue;

      const locName = stripHtml(j.location?.name || 'Global Remote') || 'Global Remote';
      const deptNames = Array.isArray(j.departments) ? j.departments.map((d: any) => d.name).join(' ') : '';
      const field = classifyField(title, `${deptNames} ${b.hints.join(' ')}`, locName, b.hints);
      const region = classifyRegion(locName);
      const workMode: 'Remote' | 'Hybrid' | 'Onsite' = /remote|anywhere|worldwide/i.test(locName)
        ? 'Remote'
        : /hybrid/i.test(locName)
          ? 'Hybrid'
          : 'Onsite';

      jobs.push({
        id: `ghb-${b.slug}-${j.id}`,
        slug: `${slugify(title).slice(0, 42)}-${slugify(b.company).slice(0, 16)}-ghb${j.id}`,
        title,
        company: b.company,
        fieldSlug: field.slug,
        fieldName: field.name,
        regionSlug: region.slug,
        location: locName,
        workMode,
        employmentType: 'Full-Time',
        seniority: inferSeniority(title),
        salary: 'Direct Employer Band',
        skills: extractSkills(`${title} ${deptNames} ${b.hints.join(' ')}`, b.hints),
        excerpt: `${field.summary.split('.')[0]}. Direct career opening at ${b.company}${deptNames ? ` (${deptNames})` : ''}.`.slice(0, 190),
        source: `${b.company} Careers`,
        applyUrl,
        publishedAt: j.updated_at ? new Date(j.updated_at).toISOString() : new Date().toISOString(),
        visaFriendly: /visa|relocation|sponsor|europe|uk|canada/i.test(locName),
      });
      added++;
    }
  }
  return jobs;
}

async function fetchAshbyBoards(): Promise<NormalizedJob[]> {
  const boards = [
    { slug: 'openai', company: 'OpenAI', limit: 450, hints: ['LLM', 'PyTorch', 'Distributed Systems', 'AI Safety', 'Research'] },
    { slug: 'harvey', company: 'Harvey', limit: 250, hints: ['AI Agents', 'TypeScript', 'Python', 'LLM', 'Security'] },
    { slug: 'notion', company: 'Notion', limit: 180, hints: ['TypeScript', 'React', 'Kotlin', 'AI', 'Infrastructure'] },
    { slug: 'perplexity', company: 'Perplexity', limit: 160, hints: ['Search', 'LLM', 'Python', 'Distributed Systems', 'ML'] },
    { slug: 'cohere', company: 'Cohere', limit: 140, hints: ['NLP', 'LLM', 'PyTorch', 'Kubernetes', 'Enterprise AI'] },
    { slug: 'elevenlabs', company: 'ElevenLabs', limit: 130, hints: ['Audio AI', 'Speech', 'PyTorch', 'Python', 'TypeScript'] },
    { slug: 'supabase', company: 'Supabase', limit: 100, hints: ['PostgreSQL', 'TypeScript', 'Elixir', 'Go', 'Database'] },
    { slug: 'vanta', company: 'Vanta', limit: 80, hints: ['GRC', 'Security Compliance', 'TypeScript', 'GraphQL', 'AWS'] },
    { slug: 'modal', company: 'Modal', limit: 80, hints: ['Serverless GPU', 'Rust', 'Python', 'Containers', 'MLOps'] },
    { slug: 'render', company: 'Render', limit: 60, hints: ['Cloud Platform', 'Go', 'Kubernetes', 'Postgres', 'SRE'] },
    { slug: 'linear', company: 'Linear', limit: 60, hints: ['TypeScript', 'React', 'Product', 'Design', 'Sync Engine'] },
    { slug: 'ramp', company: 'Ramp', limit: 100, hints: ['Python', 'TypeScript', 'FinTech', 'Security', 'Data'] },
  ];
  const responses = await Promise.all(
    boards.map(async (b) => {
      const data = await fetchJson<{ jobs?: any[] }>(`https://api.ashbyhq.com/posting-api/job-board/${b.slug}`, 10000);
      return { b, list: data?.jobs || [] };
    })
  );

  const jobs: NormalizedJob[] = [];
  for (const { b, list } of responses) {
    let added = 0;
    for (const j of list) {
      if (added >= b.limit) break;
      const title = stripHtml(j.title || '');
      const applyUrl = String(j.jobUrl || j.applyUrl || '').trim();
      if (!title || !applyUrl.startsWith('http')) continue;
      if (NON_IT_TITLE_RE.test(title) || !IT_TITLE_SIGNAL_RE.test(title)) continue;

      const locName = stripHtml(j.location || 'Remote') || 'Remote';
      const dept = stripHtml(j.department || j.team || '');
      const field = classifyField(title, dept, j.descriptionPlain || '', b.hints);
      const region = classifyRegion(locName);
      jobs.push({
        id: `ash-${b.slug}-${String(j.id || added).slice(0, 12)}`,
        slug: `${slugify(title).slice(0, 42)}-${slugify(b.company).slice(0, 16)}-ash${added}`,
        title,
        company: b.company,
        fieldSlug: field.slug,
        fieldName: field.name,
        regionSlug: region.slug,
        location: locName,
        workMode: j.isRemote ? 'Remote' : /hybrid/i.test(locName) ? 'Hybrid' : 'Onsite',
        employmentType: j.employmentType || 'Full-Time',
        seniority: inferSeniority(title),
        salary: 'Direct Employer Band',
        skills: extractSkills(`${title} ${dept} ${j.descriptionPlain || ''}`, b.hints),
        excerpt: `${field.summary.split('.')[0]}. Direct opening at ${b.company}.`.slice(0, 190),
        source: `${b.company} Careers`,
        applyUrl,
        publishedAt: j.publishedAt ? new Date(j.publishedAt).toISOString() : new Date().toISOString(),
      });
      added++;
    }
  }
  return jobs;
}

async function fetchLeverBoards(): Promise<NormalizedJob[]> {
  const boards = [
    { slug: 'palantir', company: 'Palantir', limit: 280, hints: ['Foundry', 'Forward Deployed', 'Java', 'TypeScript', 'Security'] },
    { slug: 'spotify', company: 'Spotify', limit: 150, hints: ['Java', 'Python', 'Data Engineering', 'Backend', 'ML'] },
  ];
  const responses = await Promise.all(
    boards.map(async (b) => {
      const data = await fetchJson<any[]>(`https://api.lever.co/v0/postings/${b.slug}?mode=json`, 10000);
      return { b, list: Array.isArray(data) ? data : [] };
    })
  );

  const jobs: NormalizedJob[] = [];
  for (const { b, list } of responses) {
    let added = 0;
    for (const j of list) {
      if (added >= b.limit) break;
      const title = stripHtml(j.text || '');
      const applyUrl = String(j.hostedUrl || j.applyUrl || '').trim();
      if (!title || !applyUrl.startsWith('http')) continue;
      if (NON_IT_TITLE_RE.test(title) || !IT_TITLE_SIGNAL_RE.test(title)) continue;

      const locName = stripHtml(j.categories?.location || 'Global / Hybrid') || 'Global / Hybrid';
      const dept = stripHtml(`${j.categories?.department || ''} ${j.categories?.team || ''}`);
      const field = classifyField(title, dept, stripHtml(j.descriptionPlain || ''), b.hints);
      const region = classifyRegion(locName);
      const wp = String(j.workplaceType || '').toLowerCase();
      const workMode: 'Remote' | 'Hybrid' | 'Onsite' = wp === 'remote' || /remote/i.test(locName)
        ? 'Remote'
        : wp === 'hybrid' || /hybrid/i.test(locName)
          ? 'Hybrid'
          : 'Onsite';

      jobs.push({
        id: `lev-${b.slug}-${String(j.id || added).slice(0, 14)}`,
        slug: `${slugify(title).slice(0, 42)}-${slugify(b.company).slice(0, 16)}-lev${added}`,
        title,
        company: b.company,
        fieldSlug: field.slug,
        fieldName: field.name,
        regionSlug: region.slug,
        location: locName,
        workMode,
        employmentType: stripHtml(j.categories?.commitment || 'Full-Time') || 'Full-Time',
        seniority: inferSeniority(title),
        salary: 'Direct Employer Band',
        skills: extractSkills(`${title} ${dept} ${stripHtml(j.descriptionPlain || '').slice(0, 350)}`, b.hints),
        excerpt: `${field.summary.split('.')[0]}. Direct engineering & product opening at ${b.company}.`.slice(0, 190),
        source: `${b.company} Careers`,
        applyUrl,
        publishedAt: j.createdAt ? new Date(j.createdAt).toISOString() : new Date().toISOString(),
      });
      added++;
    }
  }
  return jobs;
}

async function fetchLandingJobs(): Promise<NormalizedJob[]> {
  const list = await fetchJson<any[]>('https://landing.jobs/api/v1/jobs', 9000);
  if (!Array.isArray(list)) return [];
  return list.slice(0, 45).map((j) => {
    const title = stripHtml(j.title || '');
    const company = stripHtml(j.company_name || `Employer #${j.company_id || ''}` || 'EU Tech Team');
    const tags = Array.isArray(j.tags) ? j.tags : [];
    const locObj = Array.isArray(j.locations) && j.locations[0] ? `${j.locations[0].city || ''}, ${j.locations[0].country_code || 'EU'}` : 'Europe / Remote';
    const field = classifyField(title, j.role_description || '', stripHtml(j.main_requirements || ''), tags);
    const region = classifyRegion(locObj);
    const sal = j.gross_salary_low && j.gross_salary_high
      ? `${j.currency_code || 'EUR'} ${Math.round(j.gross_salary_low / 1000)}k – ${Math.round(j.gross_salary_high / 1000)}k/yr`
      : 'Market Rate (EU)';
    return {
      id: `lj-${j.id}`,
      slug: `${slugify(title).slice(0, 42)}-${slugify(company).slice(0, 16)}-lj${j.id}`,
      title,
      company,
      fieldSlug: field.slug,
      fieldName: field.name,
      regionSlug: region.slug === 'worldwide' && !j.remote ? 'europe' : region.slug,
      location: locObj.replace(/^,\s*/, ''),
      workMode: j.remote ? ('Remote' as const) : ('Hybrid' as const),
      employmentType: 'Full-Time',
      seniority: inferSeniority(title),
      salary: sal,
      skills: extractSkills(`${title} ${tags.join(' ')}`, tags),
      excerpt: stripHtml(j.role_description || j.main_requirements || '').slice(0, 190),
      source: 'Landing.jobs',
      applyUrl: j.url || 'https://landing.jobs/jobs',
      publishedAt: j.published_at || new Date().toISOString(),
      visaFriendly: true,
    };
  }).filter((j) => j.title && j.applyUrl.startsWith('http'));
}

async function fetchHackerNewsHiring(): Promise<NormalizedJob[]> {
  const user = await fetchJson<{ submitted?: number[] }>('https://hacker-news.firebaseio.com/v0/user/whoishiring.json', 8000);
  const threadId = user?.submitted?.[0];
  if (!threadId) return [];
  const thread = await fetchJson<{ kids?: number[] }>(`https://hacker-news.firebaseio.com/v0/item/${threadId}.json`, 8000);
  const kidIds = (thread?.kids || []).slice(0, 90);
  const comments: ({ id?: number; text?: string; time?: number } | null)[] = [];
  for (let i = 0; i < kidIds.length; i += 30) {
    const chunk = await Promise.all(
      kidIds.slice(i, i + 30).map((id) => fetchJson<{ id?: number; text?: string; time?: number }>(`https://hacker-news.firebaseio.com/v0/item/${id}.json`, 6000))
    );
    comments.push(...chunk);
  }

  const jobs: NormalizedJob[] = [];
  for (const c of comments) {
    if (!c?.text) continue;
    const rawHtml = c.text;
    const plain = stripHtml(rawHtml);
    const firstLine = plain.split(/\n|\r|\s{2,}/)[0] || '';
    const segments = firstLine.split('|').map((s) => s.trim()).filter(Boolean);
    if (segments.length < 2) continue;
    const company = segments[0].slice(0, 40);
    const title = segments.find((s) => IT_TITLE_SIGNAL_RE.test(s)) || segments[1] || 'Software Engineer';
    const locHint = segments.find((s) => /remote|usa|europe|sf|nyc|london|berlin|global|onsite|hybrid/i.test(s)) || 'Remote / Hybrid';
    const urlMatch = rawHtml.match(/href="(https?:\/\/[^"]+)"/i);
    const applyUrl = urlMatch?.[1] || `https://news.ycombinator.com/item?id=${c.id}`;
    const field = classifyField(title, '', plain);
    const region = classifyRegion(locHint);
    jobs.push({
      id: `hn-${c.id}`,
      slug: `${slugify(title).slice(0, 40)}-${slugify(company).slice(0, 18)}-hn${c.id}`,
      title: title.slice(0, 72),
      company,
      fieldSlug: field.slug,
      fieldName: field.name,
      regionSlug: region.slug,
      location: locHint.slice(0, 40),
      workMode: /remote/i.test(locHint) ? 'Remote' : /hybrid/i.test(locHint) ? 'Hybrid' : 'Onsite',
      employmentType: 'Full-Time',
      seniority: inferSeniority(title),
      salary: 'Startup Equity + Cash',
      skills: extractSkills(plain),
      excerpt: plain.slice(0, 190),
      source: 'HackerNews',
      applyUrl,
      publishedAt: c.time ? new Date(c.time * 1000).toISOString() : new Date().toISOString(),
    });
  }
  return jobs;
}

async function fetchGitHubJobs(): Promise<NormalizedJob[]> {
  const sources = [
    { url: 'https://raw.githubusercontent.com/speedyapply/2027-AI-College-Jobs/main/NEW_GRAD_INTL.md', tag: 'AI & ML New Grad Intl' },
    { url: 'https://raw.githubusercontent.com/speedyapply/2027-AI-College-Jobs/main/README.md', tag: 'AI & ML Engineering' },
    { url: 'https://raw.githubusercontent.com/speedyapply/2027-SWE-College-Jobs/main/NEW_GRAD_INTL.md', tag: 'SWE New Grad Intl' },
    { url: 'https://raw.githubusercontent.com/speedyapply/2027-SWE-College-Jobs/main/README.md', tag: 'Software Engineering' },
  ];
  const jobs: NormalizedJob[] = [];
  for (const src of sources) {
    const md = await fetchText(src.url);
    if (!md) continue;
    const rows = md.split('\n').filter((line) => line.startsWith('|') && line.includes('http'));
    for (const row of rows.slice(0, 120)) {
      const cols = row.split('|').map((c) => c.trim()).filter(Boolean);
      if (cols.length < 4 || cols[0].includes('Company')) continue;
      const company = stripHtml(cols[0]);
      const title = stripHtml(cols[1]);
      const location = stripHtml(cols[2]);
      const hrefMatch = cols[3].match(/href="([^"]+)"/i) || cols[3].match(/\((https?:\/\/[^)]+)\)/);
      const applyUrl = hrefMatch?.[1] || 'https://github.com/speedyapply';
      if (!company || !title || !applyUrl.startsWith('http')) continue;
      const field = classifyField(title, src.tag, location);
      const region = classifyRegion(location);
      const idx = jobs.length;
      jobs.push({
        id: `gh-${idx}-${slugify(company).slice(0, 12)}`,
        slug: `${slugify(title)}-${slugify(company)}-gh${idx}`,
        title,
        company,
        fieldSlug: field.slug,
        fieldName: field.name,
        regionSlug: region.slug,
        location,
        workMode: /remote/i.test(location) ? 'Remote' : 'Onsite',
        employmentType: 'Full-Time / New Grad',
        seniority: 'Junior / New Grad',
        salary: 'FAANG+ / Top Tier Band',
        skills: extractSkills(`${title} ${src.tag}`),
        excerpt: `${title} at ${company} (${location}), tracked via open-source GitHub international engineering hiring lists.`,
        source: 'GitHub Jobs',
        applyUrl,
        publishedAt: new Date().toISOString(),
      });
    }
  }
  return jobs;
}

async function fetchGitHubRepos(): Promise<NormalizedRepo[]> {
  const seen = new Map<string, (typeof SEED_REPOS)[number]>();
  for (const seed of SEED_REPOS) {
    seen.set(seed.fullName, seed);
  }
  for (const suite of COMPARE_SUITES) {
    for (const fullName of suite.repos) {
      if (!seen.has(fullName)) {
        seen.set(fullName, {
          fullName,
          fieldSlug: suite.fieldSlug,
          category: suite.category,
          summary: `${fullName} — ${suite.title}`,
          whyUseIt: suite.hiringNote,
          featuredOwner: fullName.startsWith('6t9xstar/'),
        });
      }
    }
  }

  const results: NormalizedRepo[] = await Promise.all(
    Array.from(seen.values()).map(async (seed) => {
      const api = await fetchJson<any>(`https://api.github.com/repos/${seed.fullName}`, 8000);
      const [owner, name] = seed.fullName.split('/');
      return {
        fullName: seed.fullName,
        name: api?.name || name,
        owner: api?.owner?.login || owner,
        avatarUrl: api?.owner?.avatar_url || `https://avatars.githubusercontent.com/${owner}?s=128`,
        fieldSlug: seed.fieldSlug,
        category: seed.category,
        summary: api?.description || seed.summary,
        whyUseIt: seed.whyUseIt,
        stars: api?.stargazers_count ?? seed.defaultStars ?? 0,
        forks: api?.forks_count ?? 0,
        openIssues: api?.open_issues_count ?? 0,
        license: api?.license?.spdx_id || 'Open Source',
        language: api?.language || 'Multi-stack',
        topics: Array.isArray(api?.topics) ? api.topics.slice(0, 6) : [],
        url: api?.html_url || `https://github.com/${seed.fullName}`,
        homepage: api?.homepage || '',
        createdAt: api?.created_at || new Date().toISOString(),
        updatedAt: api?.pushed_at || new Date().toISOString(),
        featuredOwner: Boolean(seed.featuredOwner),
      };
    })
  );

  return results.sort((a, b) => Number(b.featuredOwner) - Number(a.featuredOwner) || b.stars - a.stars);
}

async function fetchRemoteCompanies(): Promise<RemoteCompany[]> {
  const list = await fetchJson<any[]>('https://api.github.com/repos/remoteintech/remote-jobs/contents/src/companies', 10000);
  if (!Array.isArray(list)) return [];
  const sample = list.filter((f) => f.name.endsWith('.md') && f.download_url).slice(0, 36);
  const companies: RemoteCompany[] = [];
  await Promise.all(
    sample.map(async (file) => {
      const md = await fetchText(file.download_url, 8000);
      if (!md) return;
      const getFm = (key: string) => {
        const m = md.match(new RegExp(`^${key}:\\s*(.+)$`, 'mi'));
        return (m?.[1] || '').replace(/^["']|["']$/g, '').trim();
      };
      const name = getFm('title') || file.name.replace(/\.md$/, '');
      const region = getFm('region') || 'Worldwide';
      const website = getFm('website') || '';
      const careersUrl = getFm('careers_url') || website;
      const techMatch = md.match(/##\s*Technologies\s*([\s\S]*?)(?:\n##|\s*$)/i);
      const technologies = (techMatch?.[1] || '')
        .split('\n')
        .map((l) => l.replace(/^[-*]\s*/, '').trim())
        .filter((l) => l.length > 1 && l.length < 36)
        .slice(0, 6);
      const blurbMatch = md.match(/##\s*Company blurb\s*([\s\S]*?)(?:\n##|\s*$)/i);
      const summary = stripHtml(blurbMatch?.[1] || '').slice(0, 220) || 'Distributed remote-first engineering organization.';
      if (!careersUrl.startsWith('http')) return;
      companies.push({
        slug: slugify(name),
        name,
        region,
        website,
        careersUrl,
        technologies,
        summary,
        repoSourceUrl: `https://github.com/remoteintech/remote-jobs/blob/main/src/companies/${file.name}`,
      });
    })
  );
  return companies.sort((a, b) => a.name.localeCompare(b.name));
}

export const NON_IT_TITLE_RE = /\b(account executive|account manager|sales manager|sales representative|sales development|business development|patient care|patient success|commercial counsel|legal counsel|corporate counsel|paralegal|bookkeeper|accountant|payroll|tax |nurse|therapist|recruiter|talent acquisition|talent operations|copywriter|social media|executive assistant|office assistant|office manager|operations assistant|facilities|receptionist|billing|customer service representative|appointment setter|telemarketer|logistics analyst)\b/i;
export const IT_TITLE_SIGNAL_RE = /\b(engineer|developer|programmer|architect|devops|sre|security|cyber|appsec|infosec|pentest|soc\b|threat intelligence|forensic|malware|cryptograph|sysadmin|network|linux|database|dba|data scientist|data engineer|data analyst|data architect|big data|etl\b|analytics engineer|business intelligence|power bi|cloud|aws|azure|gcp|kubernetes|qa\b|sdet|tester|quality assurance|product designer|product manager|project manager|program manager|ui\/ux|ux\b|ui\b|web design|mobile|ios|android|flutter|frontend|backend|full[\s-]?stack|ai\b|ml\b|mlops|machine learning|applied scientist|llm|prompt|safeguards|robotics|quantum|sap\b|erp\b|crm\b|salesforce|shopify|wordpress|sharepoint|mainframe|cobol|rpa\b|no-code|low-code|it support|service desk|help ?desk|desktop support|noc\b|data center|technical support|technical writer|it audit|it compliance|it asset|it operations|it consultant|it director|it procurement|accessibility|embedded|firmware|fpga|asic|vlsi|hardware|telecom|voip|storage|virtualization|blockchain|web3|solidity|rust|golang|python|typescript|react|scrum|devrel|developer advocate|tech lead|solution engineer|solutions architect|forward deployed|customer success engineer|seo\b|martech|cto\b|cio\b|ciso\b|vp of engineering|engineering manager)\b/i;

export function isRelevantItJob(job: Pick<NormalizedJob, 'title' | 'source' | 'id'>): boolean {
  const t = job.title || '';
  if (NON_IT_TITLE_RE.test(t) && !/\b(engineer|developer|architect|devops|sre|dba|sysadmin|security|it\b)\b/i.test(t)) return false;
  return IT_TITLE_SIGNAL_RE.test(t) || job.source === 'GitHub Jobs' || job.id.startsWith('csv-asj-');
}

export function parseCsvRows(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let inQ = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQ) {
      if (ch === '"' && text[i + 1] === '"') {
        field += '"';
        i++;
      } else if (ch === '"') {
        inQ = false;
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQ = true;
    } else if (ch === ',') {
      row.push(field);
      field = '';
    } else if (ch === '\r') {
      // ignore CR
    } else if (ch === '\n') {
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else {
      field += ch;
    }
  }
  if (field || row.length) {
    row.push(field);
    rows.push(row);
  }
  return rows;
}

const CSV_FIELD_MAP: Record<string, string> = {
  'Software Engineering': 'software-engineering',
  'Software & Web Development': 'software-engineering',
  'Web Development': 'software-engineering',
  'Mobile Development': 'mobile-development',
  'Data Science & Analytics': 'data-bi',
  'Data & Artificial Intelligence': 'ai-ml',
  'Data & AI Governance': 'data-bi',
  'Artificial Intelligence & Machine Learning': 'ai-ml',
  'Emerging & Specialized Engineering': 'ai-ml',
  'Cloud Computing': 'cloud-computing',
  'Cloud, Networking & Infrastructure': 'cloud-computing',
  'DevOps & Site Reliability Engineering': 'devops-sre',
  Cybersecurity: 'cybersecurity',
  'Cybersecurity & Forensics': 'cybersecurity',
  'Network Engineering & Infrastructure': 'networking-sysadmin',
  'Infrastructure, Hardware & Support': 'networking-sysadmin',
  'IT Support & Systems Administration': 'enterprise-emerging',
  'Quality Assurance & Software Testing': 'qa-testing',
  'Specialized Testing, Research & Compliance': 'qa-testing',
  'UI/UX Design': 'ui-ux-product',
  'Design, Testing & Management': 'ui-ux-product',
  'Product, Growth & Consulting': 'ui-ux-product',
  'Leadership & Executive': 'ui-ux-product',
  'Low-Code, Automation & Enterprise Systems': 'enterprise-emerging',
  'Deep Tech, Hardware & Telecom': 'enterprise-emerging',
};

function cleanCsvDate(rawDate: string, syncedFallback: string): string {
  const v = (rawDate || '').trim();
  if (/^\d{9,11}$/.test(v)) {
    const ms = Number(v) * 1000;
    if (!Number.isNaN(ms)) return new Date(ms).toISOString();
  }
  const isoMatch = v.match(/\d{4}-\d{2}-\d{2}(?:T\d{2}:\d{2}:\d{2}(?:\.\d+)?Z?)?/);
  if (isoMatch) {
    const d = new Date(isoMatch[0]);
    if (!Number.isNaN(d.getTime())) return d.toISOString();
  }
  const fb = new Date(syncedFallback || Date.now());
  return Number.isNaN(fb.getTime()) ? new Date().toISOString() : fb.toISOString();
}

function cleanCsvWorkMode(rawMode: string, loc: string): 'Remote' | 'Hybrid' | 'Onsite' {
  const hay = `${rawMode} ${loc}`.toLowerCase();
  if (hay.includes('remote') || hay.includes('anywhere') || hay.includes('worldwide')) return 'Remote';
  if (hay.includes('hybrid')) return 'Hybrid';
  return 'Onsite';
}

function cleanCsvEmployment(rawEmp: string): string {
  const v = (rawEmp || '').trim();
  if (!v || /^not (stated|listed|shown)$/i.test(v)) return 'Full-Time';
  if (v.startsWith('[') && v.endsWith(']')) {
    const items = v
      .slice(1, -1)
      .split(',')
      .map((s) => s.replace(/^[\s'"]+|[\s'"]+$/g, '').trim())
      .filter(Boolean)
      .map((s) => s.charAt(0).toUpperCase() + s.slice(1));
    return items.slice(0, 2).join(' · ') || 'Full-Time';
  }
  return v.slice(0, 48);
}

function cleanCsvSkills(rawSkills: string, title: string): string[] {
  const parts = (rawSkills || '')
    .split(/[;,]/)
    .map((s) => s.trim())
    .filter((s) => s && !/^not (listed|stated|shown)$/i.test(s) && s.length <= 30)
    .map((s) => s.replace(/-(Engineer|Developer|Architect)$/i, '').replace(/-/g, ' ').trim());
  const deduped = Array.from(new Set(parts)).slice(0, 6);
  return deduped.length ? deduped : extractSkills(title);
}

async function fetchWorkingNomads(): Promise<NormalizedJob[]> {
  const items = await fetchJson<any[]>('https://www.workingnomads.com/api/exposed_jobs/');
  if (!Array.isArray(items)) return [];
  return items.map((j, idx) => {
    const desc = stripHtml(j.description || '');
    const tags = String(j.tags || '').split(',').map((s) => s.trim()).filter(Boolean);
    const field = classifyField(j.title || '', j.category_name || '', desc, tags);
    const loc = String(j.location || 'Worldwide Remote').trim() || 'Worldwide Remote';
    const region = classifyRegion(loc);
    return {
      id: `wn-${idx}-${slugify(j.title || '').slice(0, 18)}`,
      slug: `${slugify(j.title || '')}-${slugify(j.company_name || 'remote')}-wn${idx}`,
      title: stripHtml(j.title || ''),
      company: stripHtml(j.company_name || 'Remote Company'),
      fieldSlug: field.slug,
      fieldName: field.name,
      regionSlug: region.slug,
      location: loc,
      workMode: 'Remote',
      employmentType: 'Full-Time',
      seniority: inferSeniority(j.title || ''),
      salary: 'Competitive',
      skills: extractSkills(`${j.title} ${desc}`, tags),
      excerpt: desc.slice(0, 220) + (desc.length > 220 ? '...' : ''),
      source: 'WorkingNomads',
      applyUrl: j.url || 'https://www.workingnomads.com/jobs',
      publishedAt: j.pub_date ? new Date(j.pub_date).toISOString() : new Date().toISOString(),
    };
  }).filter((j) => j.title && j.applyUrl.startsWith('http'));
}

function cleanSourceLabel(raw: string): string {
  const s = String(raw || '').trim();
  if (!s) return 'Career Portal';
  if (/&rx_|linkedin/i.test(s)) return 'LinkedIn';
  if (/amazon\.jobs/i.test(s)) return 'Amazon Jobs';
  if (/nvidia/i.test(s)) return 'NVIDIA Careers';
  if (/anthropic/i.test(s)) return 'Anthropic';
  if (/openai/i.test(s)) return 'OpenAI';
  if (/smartrecruiters/i.test(s)) return 'SmartRecruiters';
  if (/rozee/i.test(s)) return 'Rozee.pk';
  if (/gulftalent/i.test(s)) return 'GulfTalent';
  if (/naukrigulf/i.test(s)) return 'NaukriGulf';
  if (/builtin/i.test(s)) return 'Built In';
  if (/workingnomads/i.test(s)) return 'WorkingNomads';
  if (s.includes(' / ')) return s.split(' / ')[0].trim().slice(0, 24);
  if (s.length > 26 || s.includes('=')) return 'Direct Portal';
  return s;
}

function cleanLocationLabel(rawLoc: string, workMode: string): string {
  let loc = String(rawLoc || '').trim();
  loc = loc
    .replace(/\([^)]*(?:city not stated|location in posting|remote-eligible)[^)]*\)/gi, '')
    .replace(/\s*[-–]\s*(?:location in posting|city not stated|remote)\b/gi, '')
    .replace(/^(?:not stated|not listed|n\/a)$/i, '')
    .trim();

  loc = loc.replace(/\(also ([^)]+)\)/gi, (_m, list: string) => {
    const cnt = list.split(',').filter(Boolean).length;
    return cnt > 0 ? `+${cnt}` : '';
  });

  const remParen = loc.match(/^(?:remote|hybrid)\s*\(([^)]+)\)$/i);
  if (remParen?.[1]) loc = remParen[1].trim();
  loc = loc.replace(/^(?:remote|hybrid)\s*[,\-/]\s*/i, '').trim();

  if (loc.split(',').length >= 5) {
    const first = loc.split(',')[0].trim();
    loc = /uk|ireland|germany|poland|france|spain|bulgaria|romania/i.test(loc)
      ? `Europe (${loc.split(',').length} countries)`
      : `${first} +${loc.split(',').length - 1}`;
  }

  const parts = loc.split(',').map((p) => p.trim()).filter(Boolean);
  if (parts.length === 3 && parts[2].length <= 16) {
    loc = `${parts[0]}, ${parts[2]}`;
  }

  loc = loc.replace(/\s{2,}/g, ' ').replace(/^[,/-\s]+|[,/-\s]+$/g, '').trim();
  if (!loc || /^(remote|hybrid|onsite|anywhere|worldwide remote)$/i.test(loc)) {
    return workMode === 'Remote' ? 'Worldwide' : 'Global';
  }
  return loc.slice(0, 42);
}

function cleanSalaryLabel(rawSal: string): string {
  let s = String(rawSal || '').trim();
  if (!s || /^not (listed|stated|shown)$/i.test(s)) return 'Competitive';
  if (/tax-free/i.test(s)) return 'Tax-free package';

  s = s.split(';')[0].trim();
  s = s.replace(/\((?:Seattle|Austin[^)]*|Zone \d|per [^)]+|Level \d[^)]*)\)/gi, '').trim();

  const curMap = (rawCur: string): string => {
    const c = (rawCur || '$').toUpperCase().trim();
    if (c === 'USD' || c === '$') return '$';
    if (c === 'CAD' || c === 'CA$') return 'CA$';
    if (c === 'AUD' || c === 'A$') return 'A$';
    if (c === 'EUR' || c === '€') return '€';
    if (c === 'GBP' || c === '£') return '£';
    return `${c} `;
  };

  const fmtNum = (n: number, isHourly: boolean): string => {
    if (isHourly) return String(Math.round(n));
    if (n >= 1000) {
      const k = n / 1000;
      return `${Number.isInteger(k) ? k : Number(k.toFixed(1))}k`;
    }
    return String(Math.round(n));
  };

  const m = s.match(/^(USD|EUR|GBP|CAD|CA\$|AUD|A\$|NZD|PLN|SGD|CHF|\$|€|£)?\s*\$?\s*([\d,]+(?:\.\d+)?)\s*(?:[-–]|to)+\s*(?:USD|EUR|GBP|CAD|CA\$|AUD|A\$|NZD|PLN|SGD|CHF|\$|€|£)?\s*\$?\s*([\d,]+(?:\.\d+)?)(.*)$/i);
  if (m) {
    const cur = curMap(m[1] || '$');
    const minN = Number(m[2].replace(/,/g, ''));
    const maxN = Number(m[3].replace(/,/g, ''));
    const tail = m[4] || '';
    const isHourly = /hour|hr\b/i.test(tail) || (maxN > 0 && maxN <= 350 && !/month|mo\b|year|yr|annual/i.test(tail));
    const isMonthly = /month|mo\b/i.test(tail);
    const suffix = isHourly ? '/hr' : isMonthly ? '/mo' : '/yr';
    if (minN > 0 && maxN >= minN) {
      const a = fmtNum(minN, isHourly);
      const b = fmtNum(maxN, isHourly);
      return a === b ? `${cur}${a}${suffix}` : `${cur}${a} – ${cur}${b}${suffix}`;
    }
  }

  return s.replace(/\s+\/ annual/gi, '/yr').replace(/\s+per year/gi, '/yr').replace(/\s+\/ hourly|\s+per hour/gi, '/hr').slice(0, 28);
}

function cleanTitleLabel(raw: string): string {
  return String(raw || '')
    .replace(/\s*\[[A-Z0-9-]{3,10}\](?:\s*\([A-Z]{2}\))?/g, '')
    .replace(/\s*-\s*[A-Z0-9]{6,10}$/, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

function cleanCleanExcerpt(rawExcerpt: string, fallbackSummary: string, skills: string[]): string {
  let text = String(rawExcerpt || '').replace(/\s+/g, ' ').trim();
  const lastOpen = text.lastIndexOf('(');
  const lastClose = text.lastIndexOf(')');
  if (lastOpen > lastClose) {
    text = text.slice(0, lastOpen).trim();
  }
  if (!text || text.length < 24) {
    text = `${fallbackSummary}${skills.length ? ` Core tools: ${skills.slice(0, 3).join(', ')}.` : ''}`;
  }
  return text.slice(0, 200);
}

async function fetchCsvArchiveJobs(): Promise<NormalizedJob[]> {
  const csvDir = path.join(ROOT, 'jobs');
  let files: string[] = [];
  try {
    files = (await readdir(csvDir)).filter((f) => f.toLowerCase().endsWith('.csv')).sort();
  } catch {
    return [];
  }

  const jobs: NormalizedJob[] = [];
  for (let fileIdx = 0; fileIdx < files.length; fileIdx++) {
    const file = files[fileIdx];
    const isCuratedTop120 = file.includes('120');
    const raw = await readFile(path.join(csvDir, file), 'utf8');
    const rows = parseCsvRows(raw);
    if (rows.length < 2) continue;
    const hdr = rows[0].map((h) => h.trim());
    const col = (name: string) => hdr.indexOf(name);

    for (let i = 1; i < rows.length; i++) {
      const r = rows[i];
      if (r.length < hdr.length) continue;
      const get = (name: string) => {
        const idx = col(name);
        return idx >= 0 ? stripHtml(r[idx] || '') : '';
      };

      const idRaw = get('id') || `row-${i}`;
      const title = cleanTitleLabel(get('job_title'));
      const company = get('company') || 'Global Tech Employer';
      const csvField = get('field') || get('category');
      const csvKeyword = get('keyword');
      const rawLoc = get('location');
      const workMode = cleanCsvWorkMode(get('work_mode'), rawLoc);
      const location = cleanLocationLabel(rawLoc, workMode);
      const linkIdx = col('apply_link');
      const applyUrl = linkIdx >= 0 ? (r[linkIdx] || '').trim() : '';
      if (!title || !applyUrl.startsWith('http')) continue;

      const rawSkills = get('key_skills');
      const skills = cleanCsvSkills(rawSkills, `${title} ${csvKeyword}`);
      const salary = cleanSalaryLabel(get('salary'));
      const employmentType = cleanCsvEmployment(get('employment_type'));
      const source = cleanSourceLabel(get('source'));
      const publishedAt = cleanCsvDate(get('posted_date'), get('synced_date'));

      const mappedSlug = CSV_FIELD_MAP[csvField] || 'software-engineering';
      const inferredField = classifyField(title, `${csvField} ${csvKeyword}`, rawSkills, skills);
      const fieldObj = IT_FIELDS.find((f) => f.slug === (inferredField.slug !== IT_FIELDS[0].slug ? inferredField.slug : mappedSlug)) || inferredField;
      const region = classifyRegion(rawLoc || location);

      const prefix = isCuratedTop120 ? 'csv-asj' : `csv-f${fileIdx}`;
      jobs.push({
        id: `${prefix}-${idRaw.toLowerCase()}-${i}`,
        slug: `${slugify(title).slice(0, 44)}-${slugify(company).slice(0, 20)}-${prefix}-${i}`,
        title,
        company,
        fieldSlug: fieldObj.slug,
        fieldName: fieldObj.name,
        regionSlug: region.slug,
        location,
        workMode,
        employmentType,
        seniority: inferSeniority(title),
        salary,
        skills,
        excerpt: `${fieldObj.summary.split('.')[0]}. Focused on ${skills.slice(0, 3).join(', ') || fieldObj.shortName} within ${region.name}.`.slice(0, 180),
        source,
        applyUrl,
        publishedAt,
        visaFriendly: /visa|relocation|blue card|sponsor/i.test(`${title} ${rawLoc}`),
      });
    }
  }
  return jobs;
}

function dedupeAndBalanceJobs(allJobs: NormalizedJob[]): {
  allCatalog: NormalizedJob[];
  detailJobs: NormalizedJob[];
  roleStats: {
    slug: string;
    title: string;
    track: string;
    fieldSlug: string;
    matchedCount: number;
    sampleJobs: {
      slug: string;
      title: string;
      company: string;
      location: string;
      workMode: string;
      salary: string;
      applyUrl: string;
      source: string;
      hasDetailPage: boolean;
    }[];
  }[];
} {
  const seen = new Set<string>();
  const seenUrls = new Set<string>();
  const usedSlugs = new Set<string>();
  const unique: NormalizedJob[] = [];

  for (const job of allJobs) {
    if (!job.title || !job.applyUrl || !isRelevantItJob(job)) continue;
    const normUrl = job.applyUrl.split('#')[0].split('?')[0].toLowerCase().replace(/\/+$/, '');
    if (seenUrls.has(normUrl)) continue;
    const key = `${job.title.toLowerCase().slice(0, 48)}::${job.company.toLowerCase().slice(0, 28)}::${job.regionSlug}`;
    if (seen.has(key)) continue;
    seenUrls.add(normUrl);
    seen.add(key);

    let safeSlug = job.slug || slugify(`${job.title}-${job.company}`);
    let counter = 2;
    while (usedSlugs.has(safeSlug)) {
      safeSlug = `${job.slug.slice(0, 62)}-${counter++}`;
    }
    usedSlugs.add(safeSlug);

    const cleanJob: NormalizedJob = {
      ...job,
      title: cleanTitleLabel(job.title),
      location: cleanLocationLabel(job.location, job.workMode),
      salary: cleanSalaryLabel(job.salary),
      source: cleanSourceLabel(job.source),
      excerpt: cleanCleanExcerpt(job.excerpt, job.fieldName, job.skills),
      slug: safeSlug,
      hasDetailPage: false,
    };

    unique.push(cleanJob);
  }

  unique.sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());

  const pickedIds = new Set<string>();
  const pick = (job: NormalizedJob | undefined) => {
    if (!job || pickedIds.has(job.id) || pickedIds.size >= 420) return;
    pickedIds.add(job.id);
    job.hasDetailPage = true;
  };

  for (const field of IT_FIELDS) {
    const perField = unique.filter((j) => j.fieldSlug === field.slug).slice(0, 8);
    for (const j of perField) pick(j);
  }

  for (const j of unique) {
    if (j.id.startsWith('csv-asj-')) pick(j);
  }

  for (const role of IT_ROLES) {
    const hits = unique.filter((j) => {
      const hay = `${j.title} ${j.skills.join(' ')} ${j.excerpt}`.toLowerCase();
      return role.matchTerms.some((t) => hay.includes(t));
    });
    for (const h of hits.slice(0, 2)) pick(h);
  }

  for (const j of unique) {
    if (pickedIds.size >= 420) break;
    pick(j);
  }

  const roleStats = IT_ROLES.map((role) => {
    const matches = unique.filter((j) => {
      const hay = `${j.title} ${j.skills.join(' ')}`.toLowerCase();
      return role.matchTerms.some((t) => hay.includes(t));
    });
    const ordered = [
      ...matches.filter((m) => m.hasDetailPage),
      ...matches.filter((m) => !m.hasDetailPage),
    ];
    return {
      slug: role.slug,
      title: role.title,
      track: role.track,
      fieldSlug: role.fieldSlug,
      matchedCount: matches.length,
      sampleJobs: ordered.slice(0, 6).map((j) => ({
        slug: j.slug,
        title: j.title,
        company: j.company,
        location: j.location,
        workMode: j.workMode,
        salary: j.salary,
        applyUrl: j.applyUrl,
        source: j.source,
        hasDetailPage: Boolean(j.hasDetailPage),
      })),
    };
  });

  const detailJobs = unique.filter((j) => j.hasDetailPage);
  const allCatalog = [
    ...detailJobs,
    ...unique.filter((j) => !j.hasDetailPage),
  ];

  return { allCatalog, detailJobs, roleStats };
}

async function readFallback<T>(filePath: string): Promise<T | null> {
  try {
    const raw = await readFile(filePath, 'utf8');
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

async function main() {
  await mkdir(DATA_DIR, { recursive: true });
  await mkdir(PUBLIC_API_DIR, { recursive: true });

  console.log('Syncing global IT job APIs, ATS boards, CSV archives & GitHub repositories...');
  const [remotive, arbeitnow, himalayas, jobicy, remoteok, wwr, wnJobs, ghJobs, ghBoards, ashbyBoards, leverBoards, landingJobs, hnJobs, csvJobs, repos, companies] = await Promise.all([
    fetchRemotive(),
    fetchArbeitnow(),
    fetchHimalayas(),
    fetchJobicy(),
    fetchRemoteOK(),
    fetchWeWorkRemotely(),
    fetchWorkingNomads(),
    fetchGitHubJobs(),
    fetchGreenhouseBoards(),
    fetchAshbyBoards(),
    fetchLeverBoards(),
    fetchLandingJobs(),
    fetchHackerNewsHiring(),
    fetchCsvArchiveJobs(),
    fetchGitHubRepos(),
    fetchRemoteCompanies(),
  ]);

  let { allCatalog, detailJobs, roleStats } = dedupeAndBalanceJobs([
    ...csvJobs,
    ...ghBoards,
    ...ashbyBoards,
    ...leverBoards,
    ...landingJobs,
    ...hnJobs,
    ...himalayas,
    ...remotive,
    ...arbeitnow,
    ...jobicy,
    ...remoteok,
    ...wwr,
    ...wnJobs,
    ...ghJobs,
  ]);

  const jobsOutPath = path.join(DATA_DIR, 'jobs.generated.json');
  const rolesOutPath = path.join(DATA_DIR, 'roles.generated.json');
  const reposOutPath = path.join(DATA_DIR, 'repos.generated.json');
  const companiesOutPath = path.join(DATA_DIR, 'companies.generated.json');

  if (detailJobs.length === 0 && SAFE_MODE) {
    const existing = await readFallback<{ jobs: NormalizedJob[] }>(jobsOutPath);
    if (existing?.jobs?.length) {
      detailJobs = existing.jobs;
      allCatalog = existing.jobs;
    }
  }

  let finalCompanies = companies;
  if (finalCompanies.length === 0) {
    const existingCo = await readFallback<{ companies: RemoteCompany[] }>(companiesOutPath);
    if (existingCo?.companies?.length) finalCompanies = existingCo.companies;
  }

  const syncedAt = new Date().toISOString();
  const sourceCounts = allCatalog.reduce<Record<string, number>>((acc, j) => {
    acc[j.source] = (acc[j.source] || 0) + 1;
    return acc;
  }, {});

  await writeFile(
    jobsOutPath,
    JSON.stringify({ syncedAt, total: detailJobs.length, catalogTotal: allCatalog.length, sourceCounts, jobs: detailJobs }, null, 2)
  );
  await writeFile(
    rolesOutPath,
    JSON.stringify({ syncedAt, totalRoles: roleStats.length, catalogTotal: allCatalog.length, roles: roleStats }, null, 2)
  );
  await writeFile(reposOutPath, JSON.stringify({ syncedAt, total: repos.length, repos }, null, 2));
  await writeFile(companiesOutPath, JSON.stringify({ syncedAt, total: finalCompanies.length, companies: finalCompanies }, null, 2));

  const publicJobsCompact = allCatalog.map((j) => ({
    id: j.id,
    ...(j.hasDetailPage ? { slug: j.slug, hasDetailPage: true } : {}),
    title: j.title,
    company: j.company,
    fieldSlug: j.fieldSlug,
    regionSlug: j.regionSlug,
    location: j.location,
    workMode: j.workMode,
    employmentType: j.employmentType,
    seniority: j.seniority,
    salary: j.salary,
    skills: (j.skills || []).slice(0, 4),
    source: j.source,
    applyUrl: j.applyUrl,
    publishedAt: String(j.publishedAt || '').slice(0, 10),
  }));
  await writeFile(
    path.join(PUBLIC_API_DIR, 'jobs.json'),
    JSON.stringify({ syncedAt, total: allCatalog.length, detailCount: detailJobs.length, sourceCounts, jobs: publicJobsCompact })
  );
  await writeFile(
    path.join(PUBLIC_API_DIR, 'repos.json'),
    JSON.stringify({ syncedAt, total: repos.length, repos })
  );

  const matchedRolesCount = roleStats.filter((r) => r.matchedCount > 0).length;
  console.log(`Synced ${allCatalog.length} catalog jobs (${detailJobs.length} detail pages) across ${Object.keys(sourceCounts).length} sources.`);
  console.log(`Matched ${matchedRolesCount}/${roleStats.length} requested specialized IT roles.`);
  console.log(`Synced ${repos.length} GitHub skill repos & ${finalCompanies.length} remote companies.`);
}

if (import.meta.main) {
  main().catch((err) => {
    console.error(err);
    if (!SAFE_MODE) process.exit(1);
  });
}
