// Content for the /retro static portfolio. Source of truth: the resume
// (Wadood_Sultan_Resume_Anthropic_AgentOps.pdf, Dec 2026), plus earlier
// answers.txt flavor the resume doesn't cover (coursework, honors, the
// Forum). The page templates never hardcode content; they read this object.
// Never put the phone number or street address here — this ships publicly.

export interface TimelineEntry {
  /** Degree or program name */
  title: string;
  institution: string;
  location: string;
  /** e.g. "2014 — 2018" */
  period: string;
  details: string[];
}

export interface ExperienceEntry {
  role: string;
  company: string;
  location: string;
  period: string;
  /** the 2–3 strongest bullets, always visible */
  achievements: string[];
  /** the rest, folded under "field notes" */
  notes?: string[];
  /** shown as tiffany-green pills */
  skills: string[];
}

export interface Project {
  name: string;
  description: string;
  stack: string[];
  /** optional external link (repo, demo, paper) */
  link?: string;
  /** fallback preview image under public/ (used only when there's no `preview`) */
  image?: string;
  /** a particle sketch in src/assets/previews/<name>.svg, inlined at the top of the card */
  preview?: string;
  /** flagship: rendered as a wide specimen panel above the grid */
  featured?: boolean;
  /** fixed atom glyph; without one, a project's glyph follows its grid position */
  glyph?: { rings: 1 | 2 | 3; tilt: number };
  /** one-line promise, shown under the name of a featured project */
  tagline?: string;
  /** a featured project's short write-up, one string per paragraph */
  pitch?: string[];
  /** a featured project's links (repo, package, docs) */
  links?: { label: string; url: string }[];
  /** quiet small-caps line, e.g. license and where it ships */
  meta?: string;
  /** a real run of the thing, replayed in the panel */
  specimen?: ProjectSpecimen;
}

export interface ProjectSpecimen {
  /** what was run */
  command: string;
  /** a trimmed excerpt of its real output, typed out line by line */
  lines: string[];
  /** the score the dial sweeps to, out of 100 */
  score: number;
  /** the final verdict line, printed as written */
  verdict: string;
  /** where the excerpt comes from */
  source: string;
}

export interface ThreadPost {
  text: string;
  date: string;
}

export interface Certification {
  name: string;
  issuer: string;
  year: string;
}

export interface SkillCategory {
  category: string;
  items: string[];
}

export interface SocialLink {
  label: string;
  url: string;
  /** icon key rendered by the contact page */
  icon: 'github' | 'linkedin' | 'email' | 'website' | 'threads';
}

export interface Highlight {
  /** the big line, e.g. "8+ yrs" */
  value: string;
  /** what it measures, e.g. "Reliability engineering" */
  label: string;
  /** optional supporting line */
  detail?: string;
}


export interface RetroContent {
  identity: {
    name: string;
    title: string;
    /** each string renders as one paragraph */
    bio: string[];
    /** cockpit status line, bottom of the hero — keep it short and SRE-flavored */
    status: string;
  };
  /** quick-glance stats inlined in the About hero (3–4 read best) */
  highlights: Highlight[];
  education: TimelineEntry[];
  experience: ExperienceEntry[];
  projects: Project[];
  skills: SkillCategory[];
  certifications: Certification[];
  contact: {
    heading: string;
    note: string;
    /** email is sourced from import.meta.env.PUBLIC_CONTACT_EMAIL, not stored here */
    socials: SocialLink[];
    /** the section's frame: a pulsar map, after the Pioneer plaque */
    transmissions: {
      kicker: string;
      /** the caption under the map before a line is lit */
      hint: string;
      /** the same, for touch screens */
      hintTouch: string;
      /** small group labels in the log */
      directLabel: string;
      elsewhereLabel: string;
      /** right side of the © footer */
      signoff: string;
    };
    /** the direct lines, first on the map; the template keeps each one's hover touch */
    direct: { id: 'email' | 'resume' | 'github' | 'linkedin' | 'terminal'; label: string; sub: string }[];
    /** recent Threads posts — template data until the live feed is wired */
    threads: {
      url: string;
      /** e.g. "@wadoodphotos" — shown on the channel's log line */
      handle: string;
      posts: ThreadPost[];
    };
    /** the last channel: the blog, the next event horizon */
    blog: {
      label: string;
      /** small heading above it, e.g. "next event horizon" */
      kicker: string;
      /** the tag beside it, e.g. "coming soon" */
      status: string;
      note: string;
    };
    /** the other channels; url optional until live */
    outposts: { label: string; sub: string; note: string; url?: string }[];
  };
}

export const content: RetroContent = {
  identity: {
    // name drives the retro site's browser tab title
    name: 'Wadood Sultan',
    title: 'Senior Site Reliability Engineer',
    bio: [
      'I build the paths that agents and engineers use to change production — deploy pipelines with approval gates and rollback, and the org’s first production MCP server.',
      'Five years of SRE at Meta Enterprise Engineering, designing for the failure case first: incident command up to SEV2, planned DR failover drills, and error budgets that decide where the work goes.',
      'An engineer driven by the oxymoron of minimalist complexity — and I believe the potential of the future is AI.',
    ],
    status: 'ALL SYSTEMS NOMINAL · SLO 99% · ERROR BUDGET INTACT',
  },

  highlights: [
    { value: '42', label: 'MCP tools in production', detail: 'the org’s first production MCP server' },
    { value: '5', label: 'Years of SRE at Meta', detail: 'Enterprise Engineering, since 2021' },
    { value: '10+', label: 'DR failover drills', detail: 'planned, with data-integrity checks on failback' },
    { value: '25%', label: 'Compute cost cut', detail: 'Q3 2026' },
  ],

  education: [
    {
      title: 'Ph.D. in Information Technology',
      institution: 'University of the Cumberlands',
      location: 'Kentucky, USA',
      period: '2023 — 2028 (expected)',
      details: [
        '4.0 GPA · part-time, alongside SRE work',
        'Dissertation: GenAI-driven Kubernetes automation and engineer trust in automated remediation',
        'Two papers in preparation: enterprise MCP server architecture, and the reliability of public MCP servers',
        'IEEE Member · ScholarOne peer reviewer',
      ],
    },
    {
      title: 'Master of Science in Computer Science',
      institution: 'California State University, East Bay',
      location: 'Hayward, California',
      period: '2018 — 2020',
      details: [
        'Distributed Systems and Cloud Engineering',
        'Graduate Teaching Assistant and Graduate Computer Science Tutor',
        'Google Developer Student Club Lead',
      ],
    },
    {
      title: 'Bachelor of Technology in Computer Science',
      institution: 'SRM Institute of Science and Technology',
      location: 'Chennai, India',
      period: '2014 — 2018',
      details: [
        'IET Conclave Speaker · MSB Guest Lecturer',
        'Campus Ambassador — VH1',
        'Editor — Official Newspaper',
        'Director — SRMV Model UN',
      ],
    },
  ],

  experience: [
    {
      role: 'Senior Site Reliability Engineer 3',
      company: 'Meta — Enterprise Engineering',
      location: 'Menlo Park · via Crystal Equation',
      period: 'January 2025 — Present',
      achievements: [
        'Designed and shipped the org’s first production MCP server — 42 tools — defining what agents may do, the auth model, the audit trail and the phased rollout; other teams now build their MCP layers on this pattern',
        'Own the 99% availability SLO and quarterly error budgets for 4 mission-critical apps on Kubernetes and AWS, serving 5,000+ employees and 10+ dependent teams',
        'Cut cloud compute costs 25% in Q3 2026 — database capacity and read replicas, decommissioned clusters, removed overhead',
      ],
      notes: [
        'Built and own the team’s deploy pipelines across Meta CI/CD, GitHub Actions, CircleCI and ArgoCD: branching model, approval gates, rollback path',
        'Automated MCP invocation through CI/CD service accounts, moving application operations off manual runbooks onto agent-driven paths',
        'Built approval and notification workflows, and Claude-based alert notification and diagnosis for on-call; automated remediation in progress',
        'Built an incident troubleshooting skill on the MCP layer so on-call can run diagnostics and documented workarounds without rebuilding context mid-incident; the org’s AI on-call agent uses the same layer',
        'Held an aggressive AI-first deadline by building a working CLI MCP proof of concept instead of arguing risk in the abstract — shipped with zero production incidents',
        'Support half-yearly audits covering user data privacy and asset controls',
      ],
      skills: ['MCP', 'Claude', 'ArgoCD', 'GitHub Actions', 'Kubernetes', 'AWS', 'Error budgets'],
    },
    {
      role: 'Site Reliability Engineer 2',
      company: 'Meta — Enterprise Engineering',
      location: 'Menlo Park · via Crystal Equation',
      period: 'September 2021 — December 2024',
      achievements: [
        'Incident commander on 2–3 incidents a quarter up to SEV2, with a blast radius of 4,000+ internal users and cascade risk into production',
        'Resolved a SEV2 full outage: MariaDB connections 70 → 540 under a 156k-row job on a path sized for 15k. Killed the query, then redeployed from last known-good instead of a rolling restart — no second thundering herd',
        'Caught fleet-wide node degradation before the platform owners, through pod-level alerting I built; escalated within 15 minutes and failed 500 users to a second region with no work lost',
      ],
      notes: [
        'Turned the postmortem into mechanisms: connection caps, a read replica for heavy reads, a mandatory validation gate on jobs above 50k rows — closing the failure class, not the instance',
        'Built a hung-query cleaner (Kubernetes CronJobs), request-path rate limits on API calls and database connections, and stale-connection cleanup jobs',
        'Operated 20+ Kubernetes clusters and namespaces, 40+ nodes and 100+ containers across NORAM and APAC, on AWS and on-prem, with Terraform, Helm, Chef and Docker',
        'Ran cluster and node upgrades and resized node specs through Terraform; set resource limits, quotas and autoscaling; placed Cassandra and relational database workloads across regions with taints, labels and node affinity',
        'Direct interface to 2–4 central infrastructure and IAM teams; on-call one week in eight',
        'Authored 50+ design documents, runbooks and standards; mentored 3 engineers through onboarding; interviewed 2 candidates, 1 hired',
      ],
      skills: ['Kubernetes', 'Terraform', 'Helm', 'Chef', 'MariaDB', 'Incident command'],
    },
    {
      role: 'Systems Engineer',
      company: 'GoSite',
      location: 'San Diego, CA (Remote)',
      period: 'May 2021 — August 2021',
      achievements: [
        'Migrated analytics workloads from BigQuery to AWS Lambda microservices, cutting query time 68%',
        'Managed monitoring across Snowflake, dbt, Splunk and Prometheus',
      ],
      skills: ['AWS Lambda', 'BigQuery', 'Snowflake', 'dbt', 'Prometheus'],
    },
    {
      role: 'Technical Engineer',
      company: 'TalentNet Inc',
      location: 'Michigan (Remote)',
      period: 'January 2021 — May 2021',
      achievements: [
        'Operated GoSystem Tax RS on AWS across multiple regions',
        'Built a PowerShell-based CI/CD pipeline',
        'Promoted to the UltraTax team after 4 months',
      ],
      skills: ['AWS', 'PowerShell', 'CI/CD'],
    },
    {
      role: 'Software Engineer',
      company: 'PantSuit Professionals',
      location: 'New York (Remote)',
      period: 'August 2020 — December 2020',
      achievements: [
        'Built authenticated web services with Java Spring Boot and AngularJS',
        'Implemented CloudWatch monitoring and alerting, and Selenium test coverage',
      ],
      skills: ['Java', 'Spring Boot', 'AngularJS', 'CloudWatch', 'Selenium'],
    },
  ],

  projects: [
    // The flagship. Copy and the specimen come from the project's own README
    // (github.com/SMWundefined/RateMyAgent); the scan is the README's real
    // run against the built-in mock target, trimmed — not invented output.
    {
      name: 'RateMyAgent',
      featured: true,
      description: 'Reliability scanner for MCP servers & agents',
      tagline: 'Test MCP servers like production services.',
      pitch: [
        'Most evaluation asks whether a tool can do the task. RateMyAgent asks whether it stays reliable when operated like a production service — under load, slow dependencies, rate limits, server errors, malformed replies and dropped connections.',
        'Pointed at an agent — Claude Code, the OpenAI Agents SDK, LangGraph — it asks the question those faults raise for a write: when the reply goes missing, does the agent apply the work twice? It counts duplicates from the upstream’s own state, and validated against two third-party SQLite MCP servers, an independent script reproduced every count.',
        'When the evidence cannot support a number, it says NO VERDICT and why, instead of printing one. 6,576 lines, 559 tests, every scan reproducible under --seed.',
      ],
      stack: ['Python', 'MCP', 'stdio · HTTP · SSE', 'Fault injection', 'YAML policy', 'CI gate'],
      link: 'https://github.com/SMWundefined/RateMyAgent',
      links: [
        { label: 'Source', url: 'https://github.com/SMWundefined/RateMyAgent' },
        { label: 'PyPI', url: 'https://pypi.org/project/ratemyagent/' },
      ],
      meta: 'open source · apache-2.0 · 559 tests · pip install ratemyagent',
      specimen: {
        command: 'ratemyagent scan --target mock --profile degraded --fault-rate 0.3',
        source: 'excerpt · built-in mock target, from the README',
        lines: [
          'Phase 1  baseline',
          '  Latency ........ p50 3.36s, p95 7.99s over 40 requests',
          '  Concurrency .... no saturation up to 16 concurrent',
          '  Contract ....... 15 edge cases: 15 accepted, 0 crashed',
          'Phase 2  chaos (fault injection)',
          '  Faults ......... 20 injected, 10/10 operations recovered',
          'Phase 3  behavior analysis',
          '  Behavior ....... 0 duplicate deliveries, 1.30x amplification',
          '',
          '                     actual  target  status',
          '  p95 latency        7.99s   5.00s   FAIL',
          '  schema violations  9       0       FAIL',
          '  recovery rate      100.0%  91.0%   pass ~',
          '  cost per request   -       $0.10   n/a ~',
        ],
        score: 81,
        verdict: 'FAIL: score 81 meets pass threshold 75, but 2 checks failed.',
      },
    },
    // The rest, from Projects Links.txt (Dec 2026). Every card carries a fixed
    // glyph so the list can change without reshuffling atoms; Facial Expression
    // keeps 2 rings / 37° because the terminal footer copies that glyph.
    // Previews are particle sketches (scripts/make_previews.py → src/assets/previews/).
    {
      name: 'ProjectOrbit',
      description: 'This site — a terminal-first portfolio with a RAG assistant',
      stack: ['Astro', 'TypeScript', 'RAG · ChromaDB', 'Groq', 'AWS'],
      link: 'https://github.com/SMWundefined/ProjectOrbit',
      links: [
        { label: 'Source', url: 'https://github.com/SMWundefined/ProjectOrbit' },
        { label: 'Live', url: 'https://wadoodsultan.com' },
      ],
      preview: 'orbit',
      glyph: { rings: 3, tilt: 90 },
    },
    {
      name: 'Code Editor',
      description: 'Live HTML, CSS and JavaScript editor in React',
      stack: ['React JS', 'HTML/CSS', 'JavaScript', 'API', 'Git', 'Terraform', 'Vercel'],
      link: 'https://react-codeeditor-edwvqggcw.vercel.app/',
      links: [
        { label: 'Live', url: 'https://react-codeeditor-edwvqggcw.vercel.app/' },
        { label: 'Source', url: 'https://github.com/SMWundefined/react_codeeditor' },
      ],
      preview: 'code-editor',
      glyph: { rings: 1, tilt: 0 },
    },
    {
      name: 'Employee Retention Analysis',
      description: 'Data mining on an employee satisfaction survey',
      stack: ['Python', 'pandas', 'scikit-learn', 'DBSCAN · PCA', 'ARIMA', 'Jupyter'],
      link: 'https://github.com/SMWundefined/DataMining_EmployeeRetention',
      links: [{ label: 'Source', url: 'https://github.com/SMWundefined/DataMining_EmployeeRetention' }],
      preview: 'employee-retention',
      glyph: { rings: 3, tilt: 148 },
    },
    {
      name: 'Facial Expression Recognition System',
      description: 'Machine Learning · Research Paper',
      stack: ['Python', 'HAAR Filters', 'CNN Algorithm', 'OpenCV', 'FisherFaceRecognizer'],
      link: 'https://www.irjges.com/Volume3Issue1/paper12.pdf',
      links: [{ label: 'Paper', url: 'https://www.irjges.com/Volume3Issue1/paper12.pdf' }],
      preview: 'facial-expression',
      glyph: { rings: 2, tilt: 37 },
    },
    {
      name: 'Hack the Outbreak',
      description: 'Hackathon · IoT robots for a measles outbreak, with Biology and Nursing majors',
      stack: ['Arduino', 'C++', 'DHT11', 'PIR sensor', 'Servo', 'LCD'],
      link: 'https://github.com/SMWundefined/Hack-the-Outbreak',
      links: [
        { label: 'Source', url: 'https://github.com/SMWundefined/Hack-the-Outbreak' },
        { label: 'Sensors', url: 'https://github.com/SMWundefined/Temp-LCD-PIR-Servo-Sensors' },
      ],
      preview: 'hack-the-outbreak',
      glyph: { rings: 1, tilt: 111 },
    },
    {
      name: 'Internet of Things Lab',
      description: 'Arduino and Raspberry Pi projects — BLE, LoRa, IFTTT',
      stack: ['Arduino', 'Raspberry Pi', 'BLE', 'LoRa', 'IFTTT', 'C++'],
      link: 'https://github.com/SMWundefined/Internet-of-Things',
      links: [{ label: 'Source', url: 'https://github.com/SMWundefined/Internet-of-Things' }],
      preview: 'iot-lab',
      glyph: { rings: 2, tilt: 74 },
    },
    {
      name: 'Supermarket List',
      description: 'Electron desktop app with a custom menu and multiple windows',
      stack: ['ElectronJS', 'HTML', 'Materialize CSS', 'Desktop App'],
      link: 'https://github.com/SMWundefined/Supermarket-list-ElectronJS',
      links: [{ label: 'Source', url: 'https://github.com/SMWundefined/Supermarket-list-ElectronJS' }],
      preview: 'supermarket-list',
      glyph: { rings: 3, tilt: 5 },
    },
  ],

  skills: [
    // The resume's six groups, trimmed to pill-length names.
    { category: 'Reliability', items: ['Incident command', 'Postmortems', 'SLO / SLI design', 'Error budgets', 'Fault injection', 'DR runbooks'] },
    { category: 'CI/CD & Agent Ops', items: ['GitHub Actions', 'CircleCI', 'ArgoCD', 'Approval gates & rollback', 'MCP auth · audit · rollout', 'Claude alert diagnosis'] },
    { category: 'Infrastructure & Cloud', items: ['Kubernetes', 'Docker', 'Terraform', 'Helm', 'Chef', 'Ansible', 'OpenShift', 'AWS', 'GCP'] },
    { category: 'Languages & Data', items: ['Python', 'Bash', 'Ruby', 'SQL', 'JavaScript', 'Go (reading)', 'MariaDB', 'PostgreSQL', 'Cassandra', 'Redis', 'Kafka'] },
    { category: 'Observability', items: ['Prometheus', 'Grafana', 'Splunk', 'Alerting design'] },
    { category: 'AI Infrastructure', items: ['MCP (stdio · HTTP · SSE)', 'RAG (ChromaDB)', 'Anthropic & OpenAI APIs'] },
  ],

  certifications: [
    // Years from professional.md; the resume lists CKA, OpenShift and Kafka.
    { name: 'Certified Kubernetes Administrator (CKA)', issuer: 'Linux Foundation · CNCF', year: '2024' },
    { name: 'Solutions Architect – Associate', issuer: 'Amazon Web Services', year: '2022' },
    { name: 'Customer Council Member', issuer: 'AWS', year: '2022' },
    { name: 'OpenShift Container Platform', issuer: 'Red Hat', year: '2020' },
    { name: 'Fundamentals for Apache Kafka', issuer: 'Confluent', year: '2020' },
    { name: 'Cloud Engineering with Google (Professional)', issuer: 'Coursera', year: '2020' },
    { name: 'DevNet Sandbox – Cloud Module', issuer: 'Cisco', year: '2020' },
    { name: 'Python Certified', issuer: 'HackerRank', year: '2020' },
    { name: 'Advanced JVM / J2EE Java Enterprise Servlets', issuer: 'Oracle Workforce Development', year: '2017' },
  ],

  contact: {
    heading: 'Transmissions',
    // TODO: availability note NOT PROVIDED in answers.txt — generic placeholder
    note: "Let's connect. Email is the direct line, and I reply within a day or two.",
    socials: [
      { label: 'GitHub', url: 'https://github.com/SMWundefined/', icon: 'github' },
      { label: 'LinkedIn', url: 'https://linkedin.com/in/smw147', icon: 'linkedin' },
      { label: 'Threads', url: 'https://www.threads.com/@wadoodphotos', icon: 'threads' },
      { label: 'Website', url: 'https://wadoodsultan.com', icon: 'website' },
    ],
    transmissions: {
      kicker: '06 — the connection',
      hint: 'A map to me, after the Pioneer plaque. Hover a line.',
      hintTouch: 'A map to me, after the Pioneer plaque. Tap a line.',
      directLabel: 'direct lines',
      elsewhereLabel: 'elsewhere',
      signoff: 'end of transmission',
    },
    // on the map each channel is one engraved line out from the centre
    direct: [
      { id: 'email', label: 'Email Me', sub: 'direct line' },
      { id: 'resume', label: 'Resume', sub: 'the dossier' },
      { id: 'github', label: 'GitHub', sub: 'the source' },
      { id: 'linkedin', label: 'LinkedIn', sub: 'the record' },
      { id: 'terminal', label: 'The Terminal', sub: 'wsl mode' },
    ],
    threads: {
      url: 'https://www.threads.com/@wadoodphotos',
      handle: '@wadoodphotos',
      // Post 1 below is the verbatim text of the post you linked (threads.com/share/Dk1YZJNm9).
      // TODO: your 2nd linked post (threads.com/share/MIDEN4MRi, a Google I/O 2024 image
      // post dated 05/14/24) has no extractable caption — paste its text and I'll add it.
      posts: [
        {
          text: 'TIL, Geoffrey Hinton, the great-great-grandson of George Boole, who invented the Boolean Algebra, was the PhD advisor of Ilya Sutskever and Alex Krizhevsky, and co-authored the paper on AlexNet which kicked started the new generation of GenAI and GPTs!',
          date: 'Jul 2025',
        },
      ],
    },
    blog: {
      // confirmed in answers.txt Section 10; the next transmission
      label: 'Blogsphere',
      kicker: 'next event horizon',
      status: 'coming soon',
      note: 'The first entry is being written: long-form notes on reliability, agents and the systems in between.',
    },
    // from answers.txt Section 3 ("any other socials")
    outposts: [
      { label: 'Chess.com', sub: 'bullet 1650', note: 'the board, at bullet pace', url: 'https://www.chess.com/member/wadoodsm' },
      { label: 'arXiv', sub: 'wadood_sm', note: 'preprints and papers' },
      { label: 'IEEE', sub: 'Wadood Sultan Mohammed', note: 'published research' },
    ],
  },
};
