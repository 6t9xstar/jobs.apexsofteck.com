export interface ItField {
  slug: string;
  name: string;
  shortName: string;
  code: string;
  summary: string;
  salaryRangeUsd: string;
  demandLevel: 'Very High' | 'High' | 'Surging';
  keywords: string[];
  coreSkills: string[];
  certifications: string[];
  roadmapUrl: string;
  toolboxCategory?: string;
  featuredRepos: string[];
}

export interface GlobalRegion {
  slug: string;
  name: string;
  badge: string;
  summary: string;
  matchTerms: string[];
  salaryNote: string;
  visaNote: string;
  timezoneHint: string;
}

export interface JobPlatform {
  name: string;
  url: string;
  region: 'Worldwide' | 'North America' | 'Europe & UK' | 'APAC & South Asia' | 'MENA & Africa' | 'LATAM' | 'GitHub & Community';
  focus: string[];
  workModes: string[];
  cost: 'Free' | 'Freemium' | 'Invite / Screened';
  highlights: string;
}

export const IT_FIELDS: ItField[] = [
  {
    slug: 'software-engineering',
    name: 'Software Engineering & Full-Stack',
    shortName: 'Software Dev',
    code: 'SWE',
    summary: 'Backend, frontend, distributed systems, APIs, TypeScript, Go, Rust, Python, Java, and scalable web architectures.',
    salaryRangeUsd: '$85k – $210k',
    demandLevel: 'Very High',
    keywords: ['software engineer', 'developer', 'full stack', 'fullstack', 'backend', 'frontend', 'react', 'typescript', 'golang', 'rust', 'java', 'node', 'python', 'c#', '.net', 'php', 'laravel', 'ruby', 'rails', 'vue', 'angular', 'next.js', 'astro', 'staff engineer', 'principal engineer', 'game developer', 'unity', 'unreal', 'api developer', 'tech lead'],
    coreSkills: ['TypeScript & React / Next.js', 'Go / Rust / Node.js APIs', 'PostgreSQL & Redis Caching', 'System Design & Distributed RPC', 'Automated Testing & CI'],
    certifications: ['AWS Certified Developer', 'Oracle Java SE', 'OpenJS Node.js Certification'],
    roadmapUrl: 'https://roadmap.sh/full-stack',
    toolboxCategory: '04-development',
    featuredRepos: ['nilbuild/developer-roadmap', 'yangshun/tech-interview-handbook', 'codecrafters-io/build-your-own-x', '6t9xstar/velocita'],
  },
  {
    slug: 'ai-ml',
    name: 'AI, Machine Learning & MLOps',
    shortName: 'AI & MLOps',
    code: 'AI',
    summary: 'LLM engineering, autonomous AI agents, RAG pipelines, PyTorch, fine-tuning, evaluation frameworks, and GPU inference.',
    salaryRangeUsd: '$120k – $280k',
    demandLevel: 'Surging',
    keywords: ['ai ', 'ai/', 'artificial intelligence', 'machine learning', 'ml ', 'mlops', 'llm', 'genai', 'generative ai', 'nlp', 'computer vision', 'pytorch', 'tensorflow', 'deep learning', 'rag', 'ai agent', 'applied scientist', 'research engineer', 'research scientist', 'huggingface', 'langchain', 'prompt engineer', 'ai ethics', 'robotics', 'quantum'],
    coreSkills: ['Python & PyTorch / JAX', 'LLM Agents, RAG & Tool Calling', 'Evals, Guardrails & Vector DBs', 'CUDA / vLLM Inference Optimization', 'MLOps Pipelines & Model Registry'],
    certifications: ['AWS Machine Learning Specialty', 'Google Cloud ML Engineer', 'DeepLearning.AI Agentic AI'],
    roadmapUrl: 'https://roadmap.sh/ai-engineer',
    toolboxCategory: '08-ai-ml-data',
    featuredRepos: ['6t9xstar/AI-Engineers', 'speedyapply/2027-AI-College-Jobs', 'armankhondker/awesome-ai-ml-resources', 'feder-cr/Jobs_Applier_AI_Agent'],
  },
  {
    slug: 'data-bi',
    name: 'Data Science, Analytics & Power BI',
    shortName: 'Data & BI',
    code: 'DATA',
    summary: 'Power BI & financial intelligence, analytics engineering, dbt, BigQuery, Snowflake, ETL pipelines, and quantitative modeling.',
    salaryRangeUsd: '$80k – $185k',
    demandLevel: 'Very High',
    keywords: ['data engineer', 'data scientist', 'data analyst', 'analytics', 'power bi', 'tableau', 'looker', 'bigquery', 'snowflake', 'dbt', 'spark', 'kafka', 'airflow', 'etl', 'elt', 'business intelligence', 'quant', 'statistician'],
    coreSkills: ['SQL & Dimensional Data Modeling', 'Power BI DAX / BigQuery / Snowflake', 'dbt Core & Apache Airflow', 'Apache Spark / Kafka Streaming', 'Experimentation & Causal Inference'],
    certifications: ['Microsoft Power BI Data Analyst (PL-300)', 'Snowflake SnowPro Core', 'Google Cloud Data Engineer'],
    roadmapUrl: 'https://roadmap.sh/data-engineer',
    toolboxCategory: '07-databases',
    featuredRepos: ['cheatsnake/backend-cheats', 'nilbuild/developer-roadmap'],
  },
  {
    slug: 'cloud-computing',
    name: 'Cloud Computing & Architecture',
    shortName: 'Cloud Arch',
    code: 'CLOUD',
    summary: 'Multi-cloud solutions architecture across AWS, Azure, GCP, Cloudflare Workers edge runtimes, FinOps, and serverless systems.',
    salaryRangeUsd: '$105k – $230k',
    demandLevel: 'Very High',
    keywords: ['cloud architect', 'cloud engineer', 'aws', 'azure', 'gcp', 'google cloud', 'cloudflare', 'serverless', 'solutions architect', 'finops', 'multi-cloud', 'iam'],
    coreSkills: ['AWS / Azure / GCP Core Networking & IAM', 'Edge Compute & Serverless Workers', 'Cloud Security & Zero-Trust Boundaries', 'FinOps & Cost Governance', 'Multi-Region HA & Disaster Recovery'],
    certifications: ['AWS Solutions Architect Professional', 'Azure Solutions Architect Expert', 'Google Cloud Professional Architect'],
    roadmapUrl: 'https://roadmap.sh/aws',
    toolboxCategory: '05-cloud-computing',
    featuredRepos: ['ripienaar/free-for-dev', 'kuchin/awesome-cto'],
  },
  {
    slug: 'devops-sre',
    name: 'DevOps, SRE & Platform Engineering',
    shortName: 'DevOps & SRE',
    code: 'SRE',
    summary: 'Kubernetes orchestration, Terraform IaC, GitHub Actions CI/CD, observability, OpenTelemetry, containers, and reliability engineering.',
    salaryRangeUsd: '$100k – $215k',
    demandLevel: 'Very High',
    keywords: ['devops', 'sre', 'site reliability', 'platform engineer', 'kubernetes', 'k8s', 'docker', 'terraform', 'ansible', 'ci/cd', 'github actions', 'gitlab', 'prometheus', 'grafana', 'opentelemetry', 'infrastructure engineer', 'release engineer'],
    coreSkills: ['Kubernetes (EKS/GKE/CKA) & Helm', 'Terraform / OpenTofu IaC', 'GitHub Actions & GitOps (ArgoCD)', 'OpenTelemetry, Prometheus & Grafana', 'Linux Kernel & Incident Response'],
    certifications: ['CKA / CKAD / CKS', 'HashiCorp Terraform Associate', 'Red Hat RHCE'],
    roadmapUrl: 'https://roadmap.sh/devops',
    toolboxCategory: '06-devops',
    featuredRepos: ['milanm/DevOps-Roadmap', '6t9xstar/docker-compose-doctor', '6t9xstar/github-actions-cache-optimizer'],
  },
  {
    slug: 'cybersecurity',
    name: 'Cybersecurity, AppSec & Ethical Hacking',
    shortName: 'Cybersecurity',
    code: 'SEC',
    summary: 'Security engineering, red teaming, SOC operations, threat hunting, DevSecOps, penetration testing, and cloud zero-trust defense.',
    salaryRangeUsd: '$95k – $225k',
    demandLevel: 'Surging',
    keywords: ['cybersecurity', 'cyber security', 'security engineer', 'security architect', 'appsec', 'devsecops', 'infosec', 'soc analyst', 'penetration', 'pentest', 'ethical hacker', 'red team', 'blue team', 'threat', 'vulnerability', 'siem', 'iam', 'ciso', 'zero trust', 'compliance', 'soc2', 'iso 27001', 'forensic', 'malware', 'cryptograph', 'incident response', 'grc', 'it audit', 'bug bounty'],
    coreSkills: ['OWASP Top 10 & AppSec Auditing', 'Network Packet Analysis & SIEM/SOAR', 'Cloud IAM, KMS & Container Hardening', 'Offensive Security & Threat Modeling', 'Zero-Trust Sandboxing & Incident Triage'],
    certifications: ['CompTIA Security+ / CySA+', 'OSCP (OffSec)', 'CISSP', 'CKS (Kubernetes Security)'],
    roadmapUrl: 'https://roadmap.sh/cyber-security',
    toolboxCategory: '03-cybersecurity',
    featuredRepos: ['6t9xstar/learn-hacking', '6t9xstar/LaptopShield-Pro', '6t9xstar/zero-trust-sandbox-auditor'],
  },
  {
    slug: 'networking-sysadmin',
    name: 'Networking, Linux & Systems Admin',
    shortName: 'Net & SysAdmin',
    code: 'NET',
    summary: 'Enterprise routing & switching, BGP, SDN, RHEL/Linux administration, virtualization, Windows AD, and hybrid datacenter operations.',
    salaryRangeUsd: '$70k – $165k',
    demandLevel: 'High',
    keywords: ['network engineer', 'network admin', 'sysadmin', 'system administrator', 'systems administrator', 'linux administrator', 'redhat', 'rhel', 'cisco', 'ccna', 'ccnp', 'bgp', 'dns', 'firewall', 'noc ', 'vmware', 'virtualization', 'proxmox', 'active directory', 'it infrastructure', 'data center', 'datacenter', 'telecom', 'voip', 'it operations', 'it director'],
    coreSkills: ['RHEL / Ubuntu / Debian Administration', 'BGP, OSPF, VLANs, WireGuard & Firewalls', 'DNSSEC, HTTP/3 & Load Balancing', 'Proxmox / KVM / VMware Virtualization', 'Bash, PowerShell & Ansible Automation'],
    certifications: ['Cisco CCNA / CCNP', 'Red Hat RHCSA', 'CompTIA Network+', 'LFCS'],
    roadmapUrl: 'https://roadmap.sh/linux',
    toolboxCategory: '02-networking',
    featuredRepos: ['6t9xstar/ultimate-it-toolbox', 'nilbuild/developer-roadmap'],
  },
  {
    slug: 'databases-dba',
    name: 'Databases, Storage & DBA',
    shortName: 'Databases & DBA',
    code: 'DBA',
    summary: 'PostgreSQL internals, query planner tuning, distributed SQL, MySQL high availability, MongoDB, Redis, and storage engines.',
    salaryRangeUsd: '$90k – $190k',
    demandLevel: 'High',
    keywords: ['dba', 'database administrator', 'database engineer', 'database programmer', 'database', 'postgresql', 'postgres', 'mysql', 'mongodb', 'redis', 'oracle dba', 'sql server', 'clickhouse', 'cassandra', 'cockroachdb', 'storage engine', 'storage engineer', 'dynamodb', 'wiredtiger'],
    coreSkills: ['PostgreSQL MVCC, VACUUM & Query Plans', 'Replication, Sharding & PitR Backups', 'Connection Pooling (PgBouncer) & HA', 'ClickHouse / Time-Series / Vector Indexes', 'Zero-Downtime Schema Migrations'],
    certifications: ['PostgreSQL Certified Associate', 'Oracle Database Admin', 'MongoDB Associate DBA'],
    roadmapUrl: 'https://roadmap.sh/postgresql-dba',
    toolboxCategory: '07-databases',
    featuredRepos: ['public-apis/public-apis', 'nilbuild/developer-roadmap'],
  },
  {
    slug: 'qa-testing',
    name: 'Quality Assurance, SDET & Automation',
    shortName: 'QA & SDET',
    code: 'QA',
    summary: 'End-to-end browser automation, Playwright, Cypress, API contract verification, chaos engineering, and performance testing.',
    salaryRangeUsd: '$70k – $160k',
    demandLevel: 'High',
    keywords: ['qa ', 'quality assurance', 'sdet', 'test engineer', 'automation engineer', 'playwright', 'cypress', 'selenium', 'tester', 'qe ', 'quality engineer', 'performance testing', 'k6'],
    coreSkills: ['Playwright & Cross-Browser E2E Suites', 'REST / GraphQL Contract & Fuzz Testing', 'Load & Soak Testing (k6 / Gatling)', 'Accessibility Audits (WCAG 2.2 AA)', 'Shift-Left CI Test Orchestration'],
    certifications: ['ISTQB Foundation / Test Automation', 'AWS DevOps / QA Automation'],
    roadmapUrl: 'https://roadmap.sh/qa',
    toolboxCategory: '11-quality-assurance',
    featuredRepos: ['6t9xstar/pagination-probe', '6t9xstar/npm-scripts-cross-platform-checker'],
  },
  {
    slug: 'ui-ux-product',
    name: 'UI/UX, Product Design & Engineering Mgmt',
    shortName: 'Product & Design',
    code: 'UX',
    summary: 'Design systems, product engineering, accessible web interfaces, Figma prototyping, developer relations, and technical product leadership.',
    salaryRangeUsd: '$85k – $195k',
    demandLevel: 'High',
    keywords: ['ui/ux', 'ux ', 'ui ', 'web designer', 'product designer', 'product design', 'ux researcher', 'design system', 'figma', 'product manager', 'project manager', 'program manager', 'technical product', 'engineering manager', 'vp of engineering', 'cto', 'cio', 'scrum', 'agile', 'devrel', 'developer advocate', 'technical writer', 'accessibility'],
    coreSkills: ['Design Systems & CSS Tokens', 'WCAG Accessibility & Interactive States', 'Figma Component Architecture', 'Product Discovery & Metrics Telemetry', 'Technical Documentation & DevRel'],
    certifications: ['IAAP CPACC (Accessibility)', 'Google UX Design', 'Pragmatic Product Management'],
    roadmapUrl: 'https://roadmap.sh/ux-design',
    toolboxCategory: '13-design-engineering',
    featuredRepos: ['nilbuild/developer-roadmap', 'kuchin/awesome-cto'],
  },
  {
    slug: 'mobile-development',
    name: 'Mobile Engineering (iOS, Android, Flutter)',
    shortName: 'Mobile Apps',
    code: 'MOB',
    summary: 'Native SwiftUI and Kotlin Jetpack Compose apps, cross-platform Flutter and React Native experiences, FFI bindings, and offline sync.',
    salaryRangeUsd: '$85k – $195k',
    demandLevel: 'High',
    keywords: ['mobile', 'ios', 'android', 'swift', 'swiftui', 'kotlin', 'flutter', 'dart', 'react native', 'expo'],
    coreSkills: ['Swift 6 / SwiftUI & Concurrency', 'Kotlin Coroutines & Jetpack Compose', 'Flutter / Dart Native Assets & FFI', 'Offline Storage & Push Notifications', 'App Store / Play Store Release Pipelines'],
    certifications: ['Google Associate Android Developer', 'Meta React Native Specialization'],
    roadmapUrl: 'https://roadmap.sh/android',
    toolboxCategory: '04-development',
    featuredRepos: ['JsonChao/Awesome-Android-Interview', 'nilbuild/developer-roadmap'],
  },
  {
    slug: 'enterprise-emerging',
    name: 'ERP, Shopify, Support, Embedded & Web3',
    shortName: 'ERP / Support / IoT',
    code: 'ENT',
    summary: 'Enterprise IT support, Shopify Plus & SaaS commerce, SAP/Salesforce platforms, embedded C/Rust firmware, robotics, and Web3 protocols.',
    salaryRangeUsd: '$60k – $185k',
    demandLevel: 'High',
    keywords: ['shopify', 'erp', 'sap', 'salesforce', 'crm', 'rpa', 'no-code', 'low-code', 'mainframe', 'cobol', 'sharepoint', 'it support', 'helpdesk', 'help desk', 'desktop support', 'service desk', 'technical support', 'it asset', 'it procurement', 'it consultant', 'customer success engineer', 'embedded', 'firmware', 'fpga', 'asic', 'hardware engineer', 'iot', 'robotics', 'c++', 'blockchain', 'web3', 'solidity', 'smart contract', 'wordpress', 'seo', 'martech'],
    coreSkills: ['ITIL Service Desk & Endpoint Security', 'Shopify Liquid / Storefront GraphQL', 'Embedded C / Rust RTOS & Hardware Bus', 'Smart Contract Security & Foundry', 'SEO / AEO / Core Web Vitals Architecture'],
    certifications: ['CompTIA A+', 'Salesforce Administrator / Developer', 'Shopify Development Fundamentals'],
    roadmapUrl: 'https://roadmap.sh/blockchain',
    toolboxCategory: '12-hardware-iot-robotics',
    featuredRepos: ['OffcierCia/DeFi-Developer-Road-Map', '6t9xstar/one-step-seo', '6t9xstar/elmo'],
  },
];

export const GLOBAL_REGIONS: GlobalRegion[] = [
  {
    slug: 'worldwide',
    name: 'Worldwide Remote (Work From Anywhere)',
    badge: 'GLOBAL',
    summary: 'Async-first companies and borderless teams hiring IT engineers, designers, and analysts in any country.',
    matchTerms: ['worldwide', 'anywhere', 'global', 'remote - anywhere', 'all countries', '100% remote'],
    salaryNote: '$70k – $220k USD equivalent (varies by band or location-agnostic tier)',
    visaNote: 'No relocation required; independent contractor (Deel / Remote.com) or global EOR.',
    timezoneHint: 'Async-friendly or 2–4h overlap',
  },
  {
    slug: 'usa',
    name: 'United States & North America',
    badge: 'USA / NA',
    summary: 'Highest total-compensation engineering, AI/ML, cloud architecture, Power BI, and cybersecurity roles across US & Canada.',
    matchTerms: ['usa', 'united states', 'us only', 'americas', 'north america', 'canada', 'remote - us', 'new york', 'san francisco', 'austin', 'seattle', 'toronto', 'texas', 'california'],
    salaryNote: '$110k – $260k+ USD + equity',
    visaNote: 'W-2 / US work authorization or TN / H-1B / O-1 / US contractor options on select roles.',
    timezoneHint: 'EST / CST / PST overlap',
  },
  {
    slug: 'europe',
    name: 'Europe & European Union (Visa & Remote)',
    badge: 'EUROPE / EU',
    summary: 'Engineering, cloud, and product roles across Germany, Netherlands, France, Spain, Poland, Nordics — many with EU Blue Card sponsorship.',
    matchTerms: ['europe', 'eu ', 'emea', 'germany', 'berlin', 'munich', 'netherlands', 'amsterdam', 'france', 'paris', 'spain', 'madrid', 'barcelona', 'ireland', 'dublin', 'poland', 'portugal', 'sweden', 'switzerland', 'zurich', 'austria', 'czech', 'italy', 'estonia'],
    salaryNote: 'EUR 60k – 145k+ plus generous statutory benefits',
    visaNote: 'Strong EU Blue Card & relocation tracks (especially Germany, Netherlands, Ireland).',
    timezoneHint: 'CET / EET overlap',
  },
  {
    slug: 'uk',
    name: 'United Kingdom (London & Remote UK)',
    badge: 'UK',
    summary: 'FinTech, AI labs, platform engineering, and enterprise SaaS roles across London, Manchester, Edinburgh, and hybrid UK hubs.',
    matchTerms: ['uk', 'united kingdom', 'london', 'manchester', 'edinburgh', 'england', 'britain'],
    salaryNote: 'GBP 55k – 150k+ base',
    visaNote: 'Skilled Worker & Global Talent visa sponsors across FinTech & AI.',
    timezoneHint: 'GMT / BST',
  },
  {
    slug: 'apac',
    name: 'Asia-Pacific & South Asia Hubs',
    badge: 'APAC',
    summary: 'Rapidly scaling engineering centers in Singapore, India, Pakistan, Japan, Australia, and Southeast Asia plus APAC-timezone remote teams.',
    matchTerms: ['apac', 'asia', 'singapore', 'india', 'bengaluru', 'bangalore', 'hyderabad', 'chennai', 'mumbai', 'pakistan', 'lahore', 'karachi', 'islamabad', 'australia', 'sydney', 'melbourne', 'japan', 'tokyo', 'bangkok', 'kuala lumpur', 'vietnam', 'philippines'],
    salaryNote: 'High regional variance; SGD 90k–200k in SG, AUD 110k–190k in AU, strong USD remote contracts',
    visaNote: 'Singapore EP, Australia TSS/Global Talent, or remote USD contractor roles.',
    timezoneHint: 'PKT / IST / SGT / AEST',
  },
  {
    slug: 'mena',
    name: 'Middle East & Gulf (UAE, Saudi, Qatar)',
    badge: 'MENA / GCC',
    summary: 'Tax-advantaged cloud, cybersecurity, digital transformation, Power BI, and AI infrastructure openings in Dubai, Abu Dhabi, and Riyadh.',
    matchTerms: ['dubai', 'uae', 'abu dhabi', 'saudi', 'riyadh', 'qatar', 'doha', 'mena', 'middle east'],
    salaryNote: 'Tax-free packages often $75k – $180k+ equivalent + housing/relocation',
    visaNote: 'Golden Visa / employer residence visa sponsorship standard.',
    timezoneHint: 'GST (UTC+4) / AST (UTC+3)',
  },
  {
    slug: 'latam',
    name: 'Latin America & US-Time-Zone Remote',
    badge: 'LATAM',
    summary: 'Real-time US-timezone collaboration roles for senior engineers, QA automation, and data specialists across Brazil, Mexico, Colombia, and Argentina.',
    matchTerms: ['latam', 'latin america', 'brazil', 'sao paulo', 'mexico', 'colombia', 'argentina', 'chile', 'south america'],
    salaryNote: '$45k – $130k+ USD remote direct contracts',
    visaNote: 'Direct USD contractor payroll via Deel / Rippling / Ontop.',
    timezoneHint: 'BRT / CST / ART (aligns with US)',
  },
];

export const JOB_PLATFORMS: JobPlatform[] = [
  { name: 'Remotive', url: 'https://remotive.com', region: 'Worldwide', focus: ['Software Dev', 'DevOps', 'Data', 'QA', 'Design'], workModes: ['Remote'], cost: 'Free', highlights: 'Curated remote tech jobs with open public JSON feed.' },
  { name: 'We Work Remotely', url: 'https://weworkremotely.com', region: 'Worldwide', focus: ['Programming', 'SysAdmin/DevOps', 'Product', 'Support'], workModes: ['Remote'], cost: 'Free', highlights: 'One of the oldest global remote tech job boards.' },
  { name: 'Himalayas', url: 'https://himalayas.app/jobs', region: 'Worldwide', focus: ['Engineering', 'AI/ML', 'Cloud', 'Cybersecurity', 'Design'], workModes: ['Remote'], cost: 'Free', highlights: 'Timezone filters, salary bands, and verified company stacks.' },
  { name: 'RemoteOK', url: 'https://remoteok.com', region: 'Worldwide', focus: ['Full-Stack', 'Web3', 'SysAdmin', 'AI', 'Design'], workModes: ['Remote'], cost: 'Free', highlights: 'Transparent salary tags and instant location scope.' },
  { name: 'Working Nomads', url: 'https://www.workingnomads.com', region: 'Worldwide', focus: ['Development', 'System Admin', 'Management', 'Design'], workModes: ['Remote'], cost: 'Free', highlights: 'Daily curated remote digests across global companies.' },
  { name: 'Jobicy', url: 'https://jobicy.com', region: 'Worldwide', focus: ['DevOps', 'Software', 'Data Science', 'Support', 'Cyber'], workModes: ['Remote'], cost: 'Free', highlights: 'Clean remote-only tech feed with seniority and geo tags.' },
  { name: 'HN Who is Hiring (Algolia)', url: 'https://news.ycombinator.com/jobs', region: 'Worldwide', focus: ['Startups', 'Systems', 'AI Infra', 'Rust/Go', 'Founding Eng'], workModes: ['Remote', 'Hybrid', 'Onsite'], cost: 'Free', highlights: 'Direct monthly posts from YC founders & CTOs without agency middlemen.' },
  { name: 'Wellfound (AngelList)', url: 'https://wellfound.com/jobs', region: 'Worldwide', focus: ['Startups', 'AI/ML', 'Product', 'Full-Stack'], workModes: ['Remote', 'Hybrid', 'Onsite'], cost: 'Free', highlights: 'Direct salary + equity ranges and founder inbox reachouts.' },
  { name: 'Otta (Welcome to the Jungle)', url: 'https://app.welcometothejungle.com', region: 'Europe & UK', focus: ['Tech', 'Product', 'Data', 'Design', 'Security'], workModes: ['Remote', 'Hybrid', 'Onsite'], cost: 'Free', highlights: 'Smart stack matching across fast-growing UK, EU, and US startups.' },
  { name: 'Arbeitnow', url: 'https://www.arbeitnow.com', region: 'Europe & UK', focus: ['Software', 'Cloud', 'Data', 'German/English Tech'], workModes: ['Remote', 'Hybrid', 'Onsite'], cost: 'Free', highlights: 'Strong visa-sponsorship filter for Germany and EU relocation.' },
  { name: 'Relocate.me', url: 'https://relocate.me', region: 'Europe & UK', focus: ['Backend', 'Mobile', 'DevOps', 'Data'], workModes: ['Onsite', 'Hybrid'], cost: 'Free', highlights: 'Verified engineering roles offering full visa and relocation packages.' },
  { name: 'EU-Startups Jobs', url: 'https://www.eu-startups.com/job-board/', region: 'Europe & UK', focus: ['Engineering', 'AI', 'Product', 'Growth'], workModes: ['Remote', 'Hybrid'], cost: 'Free', highlights: 'Startup roles across Berlin, Amsterdam, Paris, Stockholm, Barcelona.' },
  { name: 'Cord', url: 'https://cord.co', region: 'Europe & UK', focus: ['Senior Engineers', 'DevOps', 'Data', 'Product'], workModes: ['Remote', 'Hybrid', 'Onsite'], cost: 'Free', highlights: 'Direct messaging with UK/EU hiring managers before applying.' },
  { name: 'Builtin', url: 'https://builtin.com/jobs', region: 'North America', focus: ['All IT Fields', 'Enterprise', 'AI', 'Cybersecurity'], workModes: ['Remote', 'Hybrid', 'Onsite'], cost: 'Free', highlights: 'Top US tech hub explorer (NYC, SF, Austin, Seattle, Chicago, Boston).' },
  { name: 'Dice', url: 'https://www.dice.com', region: 'North America', focus: ['Cybersecurity', 'Cloud', 'DBA', 'SysAdmin', 'Networking', 'ERP'], workModes: ['Remote', 'Hybrid', 'Onsite'], cost: 'Free', highlights: 'Deep coverage of cleared US enterprise IT, DevOps, SAP, and networking jobs.' },
  { name: 'Levels.fyi Jobs', url: 'https://www.levels.fyi/jobs', region: 'North America', focus: ['FAANG+', 'Staff+', 'AI/ML', 'Infra'], workModes: ['Remote', 'Hybrid', 'Onsite'], cost: 'Free', highlights: 'Verified total compensation leveling alongside direct career links.' },
  { name: 'Y Combinator Work at a Startup', url: 'https://www.workatastartup.com', region: 'North America', focus: ['Software', 'AI Agents', 'Infra', 'Mobile'], workModes: ['Remote', 'Hybrid', 'Onsite'], cost: 'Free', highlights: 'One profile reaches hundreds of funded YC startup founders directly.' },
  { name: 'Arc.dev', url: 'https://arc.dev', region: 'Worldwide', focus: ['Remote Senior Dev', 'React/Node', 'Python', 'AI'], workModes: ['Remote'], cost: 'Invite / Screened', highlights: 'Global remote full-time and contract roles with vetted developer profiles.' },
  { name: 'Toptal / Turing / Lemon.io', url: 'https://turing.com', region: 'Worldwide', focus: ['Senior Engineers', 'ML', 'Cloud', 'Mobile'], workModes: ['Remote'], cost: 'Invite / Screened', highlights: 'Vetted USD contract networks hiring globally across 150+ countries.' },
  { name: 'SimplifyJobs GitHub Trackers', url: 'https://github.com/speedyapply/2027-SWE-College-Jobs', region: 'GitHub & Community', focus: ['New Grad', 'Internships', 'AI/ML', 'FAANG+', 'Quant'], workModes: ['Onsite', 'Hybrid', 'Remote'], cost: 'Free', highlights: 'Community-maintained daily GitHub tables for USA and International roles.' },
  { name: 'RemoteInTech Directory (870+ Companies)', url: 'https://github.com/remoteintech/remote-jobs', region: 'GitHub & Community', focus: ['Engineering', 'DevOps', 'Design', 'Support'], workModes: ['Remote'], cost: 'Free', highlights: 'Open-source directory of 870+ companies with proven remote engineering DNA.' },
  { name: 'Awesome Remote Job', url: 'https://github.com/lukasz-madon/awesome-remote-job', region: 'GitHub & Community', focus: ['Remote DNA', 'Job Boards', 'Async Culture'], workModes: ['Remote'], cost: 'Free', highlights: '51k★ GitHub master index of remote companies, tools, and job aggregators.' },
  { name: 'Japan Dev & TokyoDev', url: 'https://japan-dev.com', region: 'APAC & South Asia', focus: ['Backend', 'Frontend', 'AI', 'DevOps'], workModes: ['Hybrid', 'Remote', 'Onsite'], cost: 'Free', highlights: 'English-friendly engineering jobs in Japan with transparent salary and visa support.' },
  { name: 'NodeFlair (Singapore / SEA)', url: 'https://www.nodeflair.com/jobs', region: 'APAC & South Asia', focus: ['Software', 'Data', 'Cloud', 'Cyber'], workModes: ['Hybrid', 'Onsite', 'Remote'], cost: 'Free', highlights: 'Southeast Asia & Singapore verified salary insights + tech stacks.' },
  { name: 'Seek Tech & AU Startups', url: 'https://www.seek.com.au/jobs-in-information-communication-technology', region: 'APAC & South Asia', focus: ['All IT Fields', 'SysAdmin', 'Cloud', 'Support'], workModes: ['Hybrid', 'Onsite', 'Remote'], cost: 'Free', highlights: 'Primary ICT hub for Australia and New Zealand.' },
  { name: 'Bayt / Naukrigulf IT', url: 'https://www.bayt.com/en/uae/jobs/it-jobs/', region: 'MENA & Africa', focus: ['ERP/SAP', 'Cloud', 'Cybersecurity', 'Network', 'Power BI'], workModes: ['Onsite', 'Hybrid'], cost: 'Free', highlights: 'Enterprise IT & government cloud transformation roles in UAE, Saudi & Qatar.' },
  { name: 'Get on Board (LATAM)', url: 'https://www.getonbrd.com', region: 'LATAM', focus: ['Dev', 'SysAdmin', 'UX', 'Data Science', 'Cyber'], workModes: ['Remote', 'Hybrid'], cost: 'Free', highlights: 'Leading curated Latin American & US-timezone remote tech platform.' },
  { name: 'AIJobs.ai', url: 'https://aijobs.ai', region: 'Worldwide', focus: ['AI/ML', 'MLOps', 'LLM', 'Data Science'], workModes: ['Remote', 'Hybrid', 'Onsite'], cost: 'Free', highlights: 'Dedicated global feed exclusively for AI, ML, and data engineering roles.' },
  { name: 'CyberSecJobs / InfoSec-Jobs', url: 'https://infosec-jobs.com', region: 'Worldwide', focus: ['Cybersecurity', 'AppSec', 'SOC', 'Pentesting'], workModes: ['Remote', 'Hybrid', 'Onsite'], cost: 'Free', highlights: 'Specialized security roles worldwide with remote and relocation tags.' },
  { name: 'Web3.career / CryptocurrencyJobs', url: 'https://web3.career', region: 'Worldwide', focus: ['Blockchain', 'Rust', 'Solidity', 'Protocol Security'], workModes: ['Remote'], cost: 'Free', highlights: 'Remote protocol engineering, ZK, and Web3 security boards.' },
];

export interface RepoSeed {
  fullName: string;
  fieldSlug: string;
  category: 'Roadmap' | 'Interview' | 'Toolbox & Certifications' | 'Job Search & Career' | 'Engineering Mastery' | 'Security & Infra' | 'AI & Data';
  summary: string;
  whyUseIt: string;
  featuredOwner?: boolean;
  defaultStars?: number;
}

export const SEED_REPOS: RepoSeed[] = [
  {
    fullName: '6t9xstar/ultimate-it-toolbox',
    fieldSlug: 'networking-sysadmin',
    category: 'Toolbox & Certifications',
    summary: '482 verified IT, networking, cybersecurity, Linux, DevOps, cloud, AI, and career certification tools organized across 27 categories + CERTIFICATION-MAP.md.',
    whyUseIt: 'Maps exact installable tools to RHCSA, RHCE, CCNA, CCNP, CompTIA, CKA/CKAD/CKS, AWS, Azure, GCP, LFCS, and OSCP exams.',
    featuredOwner: true,
  },
  {
    fullName: '6t9xstar/AI-Engineers',
    fieldSlug: 'ai-ml',
    category: 'AI & Data',
    summary: 'Production AI Engineering handbook, agent patterns, Python/TypeScript toolkits, and MCP-compatible architectures.',
    whyUseIt: 'Bridges LLM prototypes with production evaluation, guardrails, and agentic workflows expected in senior AI interviews.',
    featuredOwner: true,
  },
  {
    fullName: '6t9xstar/learn-hacking',
    fieldSlug: 'cybersecurity',
    category: 'Security & Infra',
    summary: 'Comprehensive beginner-to-advanced cybersecurity and ethical hacking roadmaps, labs, defensive security guides, and portfolio projects.',
    whyUseIt: 'Structured lab roadmap for SOC analysts, penetration testers, and AppSec candidates.',
    featuredOwner: true,
  },
  {
    fullName: '6t9xstar/one-step-seo',
    fieldSlug: 'enterprise-emerging',
    category: 'Engineering Mastery',
    summary: 'Zero-dependency Node.js SEO & AI Search Visibility (GEO/AEO) audit platform for modern web applications.',
    whyUseIt: 'Teaches automated technical SEO, Core Web Vitals, and schema audits valuable for Growth/Frontend engineers.',
    featuredOwner: true,
  },
  {
    fullName: '6t9xstar/LaptopShield-Pro',
    fieldSlug: 'cybersecurity',
    category: 'Security & Infra',
    summary: 'Production Windows endpoint hardening, privacy kill-switch, and live threat audit toolkit.',
    whyUseIt: 'Demonstrates real systems hardening skills for SysAdmin and Defensive Security portfolios.',
    featuredOwner: true,
  },
  {
    fullName: 'nilbuild/developer-roadmap',
    fieldSlug: 'software-engineering',
    category: 'Roadmap',
    summary: 'Interactive visual skill roadmaps (roadmap.sh) for Frontend, Backend, DevOps, Full-Stack, AI Engineer, Cyber Security, Data, and Cloud.',
    whyUseIt: 'The #1 open-source curriculum benchmark to identify missing skills before applying worldwide.',
    defaultStars: 373000,
  },
  {
    fullName: 'yangshun/tech-interview-handbook',
    fieldSlug: 'software-engineering',
    category: 'Interview',
    summary: 'Curated coding interview preparation, algorithms cheatsheets, behavioral frameworks, and resume checklists.',
    whyUseIt: 'Focused high-ROI preparation without grinding irrelevant problems.',
    defaultStars: 143800,
  },
  {
    fullName: 'DopplerHQ/awesome-interview-questions',
    fieldSlug: 'software-engineering',
    category: 'Interview',
    summary: 'Curated list of interview questions across 50+ languages, databases, cloud, testing, and networking topics.',
    whyUseIt: 'Quick pre-interview refresher across Go, Rust, Python, SQL, Kubernetes, and React.',
    defaultStars: 85800,
  },
  {
    fullName: 'lukasz-madon/awesome-remote-job',
    fieldSlug: 'software-engineering',
    category: 'Job Search & Career',
    summary: 'Master directory of remote job boards, remote-DNA tech companies, async culture guides, and international relocation incentives.',
    whyUseIt: 'Discover hidden remote-first engineering companies outside saturated generic portals.',
    defaultStars: 51300,
  },
  {
    fullName: 'remoteintech/remote-jobs',
    fieldSlug: 'software-engineering',
    category: 'Job Search & Career',
    summary: 'Structured database of 870+ remote-friendly tech companies detailing stack, regions, and hiring links.',
    whyUseIt: 'Apply directly on company career pages instead of losing to recruiter spam.',
    defaultStars: 41200,
  },
  {
    fullName: 'speedyapply/2027-SWE-College-Jobs',
    fieldSlug: 'software-engineering',
    category: 'Job Search & Career',
    summary: 'Daily-updated tracker of FAANG+, Quant, USA, and International Software Engineering internships and New Grad roles.',
    whyUseIt: 'Fastest community alerts when big tech portals open international and US cohorts.',
    defaultStars: 9600,
  },
  {
    fullName: 'speedyapply/2027-AI-College-Jobs',
    fieldSlug: 'ai-ml',
    category: 'Job Search & Career',
    summary: 'Daily-updated international and US AI/ML Engineering, Data Science, and Applied Scientist openings.',
    whyUseIt: 'Captures niche ML infra and research roles worldwide within hours of posting.',
    defaultStars: 6600,
  },
  {
    fullName: 'milanm/DevOps-Roadmap',
    fieldSlug: 'devops-sre',
    category: 'Roadmap',
    summary: 'Comprehensive DevOps, Linux, containers, Kubernetes, Terraform, CI/CD, and cloud observability learning path.',
    whyUseIt: 'Matches exact production requirements listed in SRE and Platform Engineer descriptions.',
    defaultStars: 21000,
  },
  {
    fullName: 'codecrafters-io/build-your-own-x',
    fieldSlug: 'software-engineering',
    category: 'Engineering Mastery',
    summary: 'Step-by-step tutorials for rebuilding Git, Docker, databases, HTTP servers, compilers, and neural nets from scratch.',
    whyUseIt: 'Deep systems portfolio projects consistently stand out in Staff and Backend interviews.',
    defaultStars: 380000,
  },
  {
    fullName: 'ripienaar/free-for-dev',
    fieldSlug: 'cloud-computing',
    category: 'Toolbox & Certifications',
    summary: 'Index of SaaS, PaaS, IaaS, DNS, CI/CD, and monitoring free tiers for building live cloud portfolios for \$0.',
    whyUseIt: 'Deploy real Terraform, Cloudflare, D1, and monitoring labs without spending cloud credits.',
    defaultStars: 144500,
  },
  {
    fullName: 'public-apis/public-apis',
    fieldSlug: 'data-bi',
    category: 'Engineering Mastery',
    summary: 'Massive catalog of free public APIs across finance, AI, geo, security, and cloud for building full-stack portfolio projects.',
    whyUseIt: 'Fuel data pipelines, ETL demos, and dashboards with real live datasets.',
    defaultStars: 350000,
  },
  {
    fullName: 'yanliudesign/offer-toolkit-skill',
    fieldSlug: 'software-engineering',
    category: 'Job Search & Career',
    summary: 'AI agent skill bundle for decoding job descriptions, tailoring ATS resumes, and preparing behavioral STAR stories.',
    whyUseIt: 'Turns vague JDs into concrete skill checklists before submitting.',
  },
  {
    fullName: 'feder-cr/Jobs_Applier_AI_Agent',
    fieldSlug: 'ai-ml',
    category: 'Job Search & Career',
    summary: 'Open-source AI job discovery & resume-matching automation assistant.',
    whyUseIt: 'Inspect automated job-matching workflows and build ethical personalized alerts.',
    defaultStars: 32700,
  },
];

export interface CertTrack {
  slug: string;
  name: string;
  fieldSlug: string;
  vendor: string;
  level: 'Foundation' | 'Associate / Mid' | 'Professional / Expert';
  focus: string;
  toolboxTools: { name: string; role: string }[];
  salaryImpact: string;
}

export const CERTIFICATION_TRACKS: CertTrack[] = [
  {
    slug: 'rhcsa-rhce',
    name: 'RHCSA & RHCE (Red Hat Enterprise Linux)',
    fieldSlug: 'networking-sysadmin',
    vendor: 'Red Hat',
    level: 'Associate / Mid',
    focus: 'Hands-on Linux administration, SELinux, LVM, systemd, Podman containers, and Ansible automation.',
    toolboxTools: [
      { name: 'Podman', role: 'Rootless container lab (direct RHCSA exam objective)' },
      { name: 'Oracle VirtualBox + Vagrant', role: 'Multi-node RHEL/Rocky/AlmaLinux VM lab' },
      { name: 'Ansible + AWX', role: 'Idempotent playbook automation for RHCE' },
      { name: 'OpenSCAP & Lynis', role: 'CIS/STIG compliance and Linux hardening audits' },
    ],
    salaryImpact: '$85k – $155k (Linux / Platform / Infrastructure Engineer)',
  },
  {
    slug: 'ccna-ccnp',
    name: 'Cisco CCNA & CCNP Enterprise',
    fieldSlug: 'networking-sysadmin',
    vendor: 'Cisco',
    level: 'Associate / Mid',
    focus: 'OSPF, BGP, VLAN trunking, NAT, ACLs, firewall policies, IPv6, and automated network topologies.',
    toolboxTools: [
      { name: 'Containerlab & GNS3 / EVE-NG', role: 'Emulate real IOS/VyOS multi-router topologies' },
      { name: 'Wireshark', role: 'Deep TCP/DNS/BGP/TLS packet inspection' },
      { name: 'Nmap & iPerf3', role: 'Subnet discovery, firewall audit, and throughput testing' },
      { name: 'pfSense / OPNsense', role: 'Live stateful firewall, WireGuard VPN & NAT practice' },
    ],
    salaryImpact: '$75k – $160k (Network Engineer / Cloud NetOps)',
  },
  {
    slug: 'cka-ckad-cks',
    name: 'Kubernetes CKA, CKAD & CKS',
    fieldSlug: 'devops-sre',
    vendor: 'CNCF / Linux Foundation',
    level: 'Professional / Expert',
    focus: 'Cluster lifecycle, scheduling, RBAC, NetworkPolicies, Falco runtime security, and zero-trust workloads.',
    toolboxTools: [
      { name: 'kubectl & k9s', role: 'Fast cluster inspection, debugging, and YAML workflow' },
      { name: 'kind / k3d / Minikube', role: 'Local multi-node Kubernetes sandbox clusters' },
      { name: 'Trivy & Kyverno', role: 'Container CVE scanning and admission policy enforcement' },
      { name: 'Prometheus & Grafana', role: 'SLO alerting, golden signals, and node telemetry' },
    ],
    salaryImpact: '$120k – $215k (SRE / Kubernetes Platform Engineer)',
  },
  {
    slug: 'aws-azure-gcp-architect',
    name: 'AWS / Azure / Google Cloud Solutions Architect',
    fieldSlug: 'cloud-computing',
    vendor: 'AWS / Microsoft / Google Cloud',
    level: 'Professional / Expert',
    focus: 'VPC topology, multi-region failover, serverless/edge compute, IAM least privilege, and cloud FinOps.',
    toolboxTools: [
      { name: 'Terraform / OpenTofu', role: 'Declarative multi-cloud infrastructure modules' },
      { name: 'AWS CLI / az / gcloud / wrangler', role: 'Automation and edge Workers deployment' },
      { name: 'Infracost', role: 'Pre-merge PR cloud cost delta estimation' },
      { name: 'Cloudflare Zero Trust', role: 'Tunnels, Access policies, and edge WAF labs' },
    ],
    salaryImpact: '$125k – $235k (Cloud Architect / Principal Cloud Engineer)',
  },
  {
    slug: 'oscp-security-plus',
    name: 'CompTIA Security+, CySA+ & OffSec OSCP',
    fieldSlug: 'cybersecurity',
    vendor: 'CompTIA / OffSec',
    level: 'Professional / Expert',
    focus: 'Network recon, Active Directory lateral movement, privilege escalation, AppSec remediation, and SOC triage.',
    toolboxTools: [
      { name: 'Kali Linux + Burp Suite', role: 'Web application proxy & OWASP audit workflow' },
      { name: 'Wazuh / Security Onion', role: 'SIEM, IDS rules, and blue-team threat hunting' },
      { name: 'Wireshark + Nmap', role: 'Traffic forensics and port/service enumeration' },
      { name: 'BloodHound & Impacket (Lab)', role: 'Active Directory attack-path visualization' },
    ],
    salaryImpact: '$95k – $220k (Penetration Tester / AppSec / Red Team)',
  },
  {
    slug: 'pl300-powerbi-data',
    name: 'Microsoft PL-300 Power BI & Cloud Data Engineer',
    fieldSlug: 'data-bi',
    vendor: 'Microsoft / dbt / Google',
    level: 'Associate / Mid',
    focus: 'Star schema modeling, executive P&L DAX measures, BigQuery/Snowflake warehouse tuning, and automated ETL.',
    toolboxTools: [
      { name: 'Power BI Desktop + DAX Studio', role: 'VertiPaq engine tuning and executive financial KPIs' },
      { name: 'dbt Core & DuckDB', role: 'Local SQL transformation & analytics engineering testing' },
      { name: 'PostgreSQL + DBeaver', role: 'Window functions, indexing, and partition strategies' },
      { name: 'Python Pandas / Polars', role: 'Automated cleaning and forecasting pipelines' },
    ],
    salaryImpact: '$85k – $180k (Senior Power BI Developer / Analytics Engineer)',
  },
];
