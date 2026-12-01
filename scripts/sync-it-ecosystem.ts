import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { execSync } from 'node:child_process';
import path from 'node:path';
import { IT_FIELDS, GLOBAL_REGIONS, SEED_REPOS } from '../src/data/taxonomy';
import { COMPARE_SUITES } from '../src/data/compares';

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
  source: 'Remotive' | 'Arbeitnow' | 'Himalayas' | 'Jobicy' | 'RemoteOK' | 'WeWorkRemotely' | 'HackerNews' | 'GitHub Jobs';
  applyUrl: string;
  publishedAt: string;
  visaFriendly?: boolean;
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

function stripHtml(raw: string): string {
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

function inferSeniority(title: string, fallback = 'Mid – Senior'): string {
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
    'https://remotive.com/api/remote-jobs?limit=60',
    'https://remotive.com/api/remote-jobs?category=devops&limit=18',
    'https://remotive.com/api/remote-jobs?category=data&limit=18',
    'https://remotive.com/api/remote-jobs?category=qa&limit=15',
    'https://remotive.com/api/remote-jobs?category=design&limit=15',
    'https://remotive.com/api/remote-jobs?category=product&limit=15',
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
  const data = await fetchJson<{ data?: any[] }>('https://www.arbeitnow.com/api/job-board-api');
  if (!data?.data) return [];
  return data.data.slice(0, 65).map((j, idx) => {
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
  const data = await fetchJson<{ jobs?: any[] }>('https://himalayas.app/jobs/api?limit=50');
  if (!data?.jobs) return [];
  return data.jobs.map((j, idx) => {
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
  const data = await fetchJson<{ jobs?: any[] }>('https://jobicy.com/api/v2/remote-jobs?count=40');
  if (!data?.jobs) return [];
  return data.jobs.map((j) => {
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
    .slice(1, 46)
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
  const xml = await fetchText('https://weworkremotely.com/remote-jobs.rss');
  if (!xml) return [];
  const items = Array.from(xml.matchAll(/<item>([\s\S]*?)<\/item>/g)).slice(0, 35);
  return items.map((m, idx) => {
    const block = m[1];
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
      workMode: 'Remote',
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

async function fetchGitHubJobs(): Promise<NormalizedJob[]> {
  const sources = [
    { url: 'https://raw.githubusercontent.com/speedyapply/2027-AI-College-Jobs/main/NEW_GRAD_INTL.md', tag: 'AI & ML New Grad Intl' },
    { url: 'https://raw.githubusercontent.com/speedyapply/2027-SWE-College-Jobs/main/NEW_GRAD_INTL.md', tag: 'SWE New Grad Intl' },
  ];
  const jobs: NormalizedJob[] = [];
  for (const src of sources) {
    const md = await fetchText(src.url);
    if (!md) continue;
    const rows = md.split('\n').filter((line) => line.startsWith('|') && line.includes('http'));
    for (const row of rows.slice(0, 22)) {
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

const NON_IT_TITLE_RE = /\b(account executive|account manager|sales manager|sales representative|inside sales|business development|patient care|patient success|commercial counsel|legal counsel|paralegal|bookkeeper|accountant|payroll|nurse|therapist|recruiter|talent acquisition|talent operations|copywriter|writer|content creator|content reviewer|social media|executive assistant|office assistant|operations assistant|customer service representative|customer support specialist|appointment setter|telemarketer|logistics analyst|research director|pricing)\b/i;
const IT_TITLE_SIGNAL_RE = /\b(engineer|developer|programmer|architect|devops|sre|security|cyber|appsec|infosec|pentest|soc\b|threat intelligence|sysadmin|network|linux|database|dba|data scientist|data engineer|data analyst|analytics engineer|business intelligence|power bi|cloud|aws|azure|gcp|kubernetes|qa\b|sdet|tester|product designer|ui\/ux|ux\b|mobile|ios|android|flutter|frontend|backend|full[\s-]?stack|ai\b|ml\b|mlops|machine learning|applied scientist|llm|sap\b|erp\b|salesforce|shopify|wordpress|it support|service desk|helpdesk|embedded|firmware|blockchain|web3|solidity|rust|golang|python|typescript|react|scrum|devrel|tech lead|solution engineer|solutions architect|forward deployed|cto\b|vp of engineering)\b/i;

function isRelevantItJob(job: NormalizedJob): boolean {
  const t = job.title || '';
  if (NON_IT_TITLE_RE.test(t) && !/\b(engineer|developer|architect|devops|sre|dba|sysadmin)\b/i.test(t)) return false;
  return IT_TITLE_SIGNAL_RE.test(t) || job.source === 'GitHub Jobs';
}

function dedupeAndBalanceJobs(allJobs: NormalizedJob[]): NormalizedJob[] {
  const seen = new Set<string>();
  const unique: NormalizedJob[] = [];
  for (const job of allJobs) {
    if (!job.title || !job.applyUrl || !isRelevantItJob(job)) continue;
    const key = `${job.title.toLowerCase().slice(0, 48)}::${job.company.toLowerCase().slice(0, 28)}`;
    if (seen.has(key)) continue;
    seen.add(key);
    unique.push(job);
  }
  return unique
    .sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime())
    .slice(0, 260);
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

  console.log('Syncing global IT job APIs & GitHub repositories...');
  const [remotive, arbeitnow, himalayas, jobicy, remoteok, wwr, ghJobs, repos, companies] = await Promise.all([
    fetchRemotive(),
    fetchArbeitnow(),
    fetchHimalayas(),
    fetchJobicy(),
    fetchRemoteOK(),
    fetchWeWorkRemotely(),
    fetchGitHubJobs(),
    fetchGitHubRepos(),
    fetchRemoteCompanies(),
  ]);

  let jobs = dedupeAndBalanceJobs([...himalayas, ...remotive, ...arbeitnow, ...jobicy, ...remoteok, ...wwr, ...ghJobs]);

  const jobsOutPath = path.join(DATA_DIR, 'jobs.generated.json');
  const reposOutPath = path.join(DATA_DIR, 'repos.generated.json');
  const companiesOutPath = path.join(DATA_DIR, 'companies.generated.json');

  if (jobs.length === 0 && SAFE_MODE) {
    const existing = await readFallback<{ jobs: NormalizedJob[] }>(jobsOutPath);
    if (existing?.jobs?.length) jobs = existing.jobs;
  }

  let finalCompanies = companies;
  if (finalCompanies.length === 0) {
    const existingCo = await readFallback<{ companies: RemoteCompany[] }>(companiesOutPath);
    if (existingCo?.companies?.length) finalCompanies = existingCo.companies;
  }

  const syncedAt = new Date().toISOString();
  const sourceCounts = jobs.reduce<Record<string, number>>((acc, j) => {
    acc[j.source] = (acc[j.source] || 0) + 1;
    return acc;
  }, {});

  await writeFile(jobsOutPath, JSON.stringify({ syncedAt, total: jobs.length, sourceCounts, jobs }, null, 2));
  await writeFile(reposOutPath, JSON.stringify({ syncedAt, total: repos.length, repos }, null, 2));
  await writeFile(companiesOutPath, JSON.stringify({ syncedAt, total: finalCompanies.length, companies: finalCompanies }, null, 2));

  await writeFile(
    path.join(PUBLIC_API_DIR, 'jobs.json'),
    JSON.stringify({ syncedAt, total: jobs.length, sourceCounts, jobs })
  );
  await writeFile(
    path.join(PUBLIC_API_DIR, 'repos.json'),
    JSON.stringify({ syncedAt, total: repos.length, repos })
  );

  console.log(`Synced ${jobs.length} jobs across sources:`, sourceCounts);
  console.log(`Synced ${repos.length} GitHub skill repos & ${finalCompanies.length} remote companies.`);
}

main().catch((err) => {
  console.error(err);
  if (!SAFE_MODE) process.exit(1);
});
