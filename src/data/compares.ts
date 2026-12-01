export interface CompareSuite {
  slug: string;
  title: string;
  shortLabel: string;
  category:
    | 'Software & Web'
    | 'AI & MLOps'
    | 'Data & BI'
    | 'Cloud & DevOps'
    | 'Cybersecurity'
    | 'IT Career Tracks';
  fieldSlug: string;
  description: string;
  repos: string[];
  hiringNote: string;
}

export const COMPARE_SUITES: CompareSuite[] = [
  {
    slug: 'ai-agent-frameworks',
    title: 'AI Agent & LLM Engineering Frameworks',
    shortLabel: 'AI & Agents',
    category: 'AI & MLOps',
    fieldSlug: 'ai-ml',
    description: 'Compare production AI engineering toolkits, agent runtimes, and MCP harnesses tested in 2026 interviews.',
    repos: ['6t9xstar/AI-Engineers', 'langchain-ai/langchain', 'run-llama/llama_index', 'stanfordnlp/dspy'],
    hiringNote: 'Employers screen heavily for structured evals, tool-calling reliability, and latency budgets over prompt wrappers.',
  },
  {
    slug: 'frontend-frameworks',
    title: 'Frontend & Web Application Frameworks',
    shortLabel: 'Frontend',
    category: 'Software & Web',
    fieldSlug: 'software-engineering',
    description: 'Side-by-side comparison of high-demand UI frameworks powering modern SaaS and edge-rendered publications.',
    repos: ['facebook/react', 'vuejs/core', 'withastro/astro', 'sveltejs/svelte'],
    hiringNote: 'React and TypeScript dominate total job volume while Astro leads content/SEO performance engineering roles.',
  },
  {
    slug: 'backend-systems-runtimes',
    title: 'Backend, Systems & High-Throughput Runtimes',
    shortLabel: 'Backend',
    category: 'Software & Web',
    fieldSlug: 'software-engineering',
    description: 'Evaluate concurrency ecosystems, package health, and infrastructure demand across Go, Rust, Python, and NestJS.',
    repos: ['golang/go', 'rust-lang/rust', 'fastapi/fastapi', 'nestjs/nest'],
    hiringNote: 'Go and Rust unlock Staff infrastructure & FinTech openings; FastAPI remains standard in AI service backends.',
  },
  {
    slug: 'devops-kubernetes-iac',
    title: 'DevOps, Kubernetes & Infrastructure-as-Code',
    shortLabel: 'DevOps & K8s',
    category: 'Cloud & DevOps',
    fieldSlug: 'devops-sre',
    description: 'Core container orchestration, OpenTofu/Terraform automation, and DevOps curriculum benchmarks.',
    repos: ['kubernetes/kubernetes', 'opentofu/opentofu', 'containers/podman', 'milanm/DevOps-Roadmap'],
    hiringNote: 'Production Kubernetes troubleshooting (CKA/CKS) paired with reproducible IaC pipelines drives SRE offers.',
  },
  {
    slug: 'cybersecurity-hardening-labs',
    title: 'Cybersecurity, Hardening & Defensive Labs',
    shortLabel: 'Security',
    category: 'Cybersecurity',
    fieldSlug: 'cybersecurity',
    description: 'Compare hands-on endpoint hardening, SIEM detection engines, vulnerability scanning, and hacking roadmaps.',
    repos: ['6t9xstar/learn-hacking', '6t9xstar/LaptopShield-Pro', 'wazuh/wazuh', 'projectdiscovery/nuclei'],
    hiringNote: 'Hiring managers differentiate candidates who run verifiable detection rules and OS hardening from theory-only certs.',
  },
  {
    slug: 'data-bi-analytics-engines',
    title: 'Data Engineering, DuckDB & BI Pipelines',
    shortLabel: 'Data & BI',
    category: 'Data & BI',
    fieldSlug: 'data-bi',
    description: 'Modern in-process analytics, SQL transformation, workflow orchestration, and BI intelligence ecosystems.',
    repos: ['dbt-labs/dbt-core', 'duckdb/duckdb', 'apache/airflow', 'apache/superset'],
    hiringNote: 'Combine dimensional SQL/dbt modeling with executive financial BI reporting (Power BI DAX / BigQuery).',
  },
  {
    slug: 'it-roadmaps-job-trackers',
    title: 'IT Career Roadmaps, Interview Prep & Job Directories',
    shortLabel: 'Career Prep',
    category: 'IT Career Tracks',
    fieldSlug: 'networking-sysadmin',
    description: 'Open-source repositories used daily to map certification labs, prepare interviews, and locate remote roles.',
    repos: ['nilbuild/developer-roadmap', 'yangshun/tech-interview-handbook', '6t9xstar/ultimate-it-toolbox', 'remoteintech/remote-jobs'],
    hiringNote: 'Pair skill diagnostics with direct employer career pages from remoteintech to bypass saturated aggregators.',
  },
  {
    slug: 'cloud-edge-platforms',
    title: 'Edge Runtimes, UI Systems & Free Cloud Labs',
    shortLabel: 'Edge & Cloud',
    category: 'Cloud & DevOps',
    fieldSlug: 'cloud-computing',
    description: 'Edge workers SDKs, component primitives, and zero-cost cloud sandboxes for production portfolio builds.',
    repos: ['honojs/hono', 'shadcn-ui/ui', 'cloudflare/workers-sdk', 'ripienaar/free-for-dev'],
    hiringNote: 'Shipping fast edge APIs (Hono + Workers + D1) proves full-stack cloud maturity with zero hosting overhead.',
  },
];
