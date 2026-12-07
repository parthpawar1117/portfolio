/* ============================================================================
   CONTENT — single source of truth. Personal details carried over from the
   previous portfolio; projects re-ranked with the strongest GitHub work first.
   ============================================================================ */

const GH = "https://github.com/parthpawar1117";

export const site = {
  name: "Parth Pawar",
  handle: "parth.fit()",
  role: "AI/ML engineer · builder · founder",
  tagline: "I build intelligent products and turn ideas into impact.",
  location: "Pune, India",
  coords: "18.52°N 73.85°E",
  email: "parthpawarsnap11@gmail.com",
  resume: "/ParthPawar-Resume.pdf",
  github: GH,
  socials: [
    { label: "GitHub", href: GH },
    { label: "LinkedIn", href: "https://www.linkedin.com/in/parth-pawar-221a2b335/" },
    { label: "Instagram", href: "https://www.instagram.com/parth__pawar_1/" },
  ],
};

/** The three clusters the hero's dendrogram resolves into. */
export const clusters = [
  { label: "ENGINEER", note: "ML models, typed systems, smart contracts, 140+ tests across projects" },
  { label: "BUILDER", note: "Shipped products, a patent filing, an HCI study, live demos" },
  { label: "FOUNDER", note: "FundNexus co-founder, campus D2C operations" },
] as const;

/* --- TRAINING LOG: life as a loss curve ---------------------------------- */
export type Checkpoint = { year: number; title: string; detail: string; at: number };
/** `at` = position along the curve, 0..1. */
export const checkpoints: Checkpoint[] = [
  { year: 2020, at: 0.04, title: "Initialised: AdvanceMask", detail: "Built an active-filtration mask during COVID-19. Patent filed." },
  { year: 2022, at: 0.2, title: "2nd internationally", detail: "Jigyasa 2022, after 1st at taluka, district, divisional, state and national level." },
  { year: 2024, at: 0.4, title: "B.Tech, AI & ML", detail: "Vijaybhoomi University. Class of 2028." },
  { year: 2025, at: 0.58, title: "Co-founded FundNexus", detail: "Startup–investor matchmaking. 13-person team, 60+ startups, 30+ investors." },
  { year: 2025, at: 0.7, title: "Head of Ops, Campus D2C", detail: "Direct-to-room essentials. 100+ orders a month, 100% fulfilment." },
  { year: 2026, at: 0.86, title: "Shipping in public", detail: "Hackathon builds in fintech data, DeFi hooks and security tooling." },
];

/* --- EXPERIMENTS: projects as an experiment-tracking table ---------------- */
export type Metric = { k: string; v: string };
export type Experiment = {
  run: string;
  slug: string;
  name: string;
  tag: string;
  year: string;
  status: "live" | "shipped" | "research" | "patent filing";
  stack: string[];
  summary: string;
  metrics: Metric[];
  notes: string[];
  repo?: string;
  site?: string;
};

export const experiments: Experiment[] = [
  {
    run: "r-01",
    slug: "crypto-red-list",
    name: "The Crypto Red List",
    tag: "ML · risk model · data viz",
    year: "2026",
    status: "live",
    stack: ["Next.js", "TypeScript", "CoinMarketCap API", "Logistic model", "Vitest"],
    summary:
      "An IUCN-style extinction-risk list for the top 500 cryptocurrencies: each coin gets a measured chance of vanishing within 12 months, tested on years the model never saw.",
    metrics: [
      { k: "out-of-sample AUC", v: "0.748" },
      { k: "riskiest tenth vs base", v: "5.1×" },
      { k: "tests", v: "130" },
    ],
    notes: [
      "Trained on quarterly cohorts Nov 2019 – Nov 2021, tested on Nov 2022 – Nov 2025 (5,526 unseen coin-quarters).",
      "CMC's historical census includes coins that later died, so there is no survivorship bias.",
      "On 15 Nov 2022 it named 10 coins most at risk; 8 of them vanished within a year.",
    ],
    repo: `${GH}/crypto-red-list`,
    site: "https://crypto-red-list.vercel.app",
  },
  {
    run: "r-02",
    slug: "voicelens",
    name: "VoiceLens",
    tag: "smart glasses · speech · Telegram",
    year: "2026",
    status: "shipped",
    stack: ["Even G2 SDK", "TypeScript", "Python", "Telethon", "faster-whisper", "CUDA"],
    summary:
      "Telegram voice notes shown as text on Even G2 glasses, which have no speaker. Reply by speaking: voice notes get a voice note in your own voice, texts get text.",
    metrics: [
      { k: "voice note → text (GPU)", v: "0.17–0.25 s" },
      { k: "tests, written first", v: "163" },
      { k: "undo before send", v: "5 s" },
    ],
    notes: [
      "Hybrid transcription: Telegram's own transcribeAudio on Premium, otherwise Whisper small on the user's GPU.",
      "Hindi and Hinglish arrive as English, because the G2 font can't draw Devanagari.",
      "The reply matches the sender's format; swipe up is always text, swipe down always voice.",
    ],
    repo: `${GH}/voicelens`,
    site: "https://landing-six-rho-51.vercel.app",
  },
  {
    run: "r-03",
    slug: "wardpulse",
    name: "WardPulse",
    tag: "healthcare · signal processing · offline-first",
    year: "2026",
    status: "live",
    stack: ["React 19", "TypeScript", "Web Workers", "IndexedDB", "PWA", "Vitest"],
    summary:
      "An offline-first ward console for low-cost patient monitors: it knows when not to trust a reading, warns before thresholds trip, pages staff and survives the internet dropping.",
    metrics: [
      { k: "early warning vs threshold", v: "18.5 min" },
      { k: "false alarms / bed-hour", v: "0.00 vs 0.33" },
      { k: "tests", v: "187" },
    ],
    notes: [
      "Every second of PPG gets a signal-quality score; 98.8% of readings taken while a patient moves are held out of scoring.",
      "Per-patient baselines and CUSUM trend detection; unanswered P1 emergencies page the nurse, then the doctor.",
      "A validation lab replays 40 simulated bed-hours through the real pipeline in the browser. Simulated patients, not a medical device.",
    ],
    repo: `${GH}/wardpulse/tree/post-hackathon/complete`,
    site: "https://wardpulse-cyan.vercel.app",
  },
  {
    run: "r-04",
    slug: "quantumvault",
    name: "QuantumVault",
    tag: "post-quantum crypto · Bitcoin Cash",
    year: "2026",
    status: "live",
    stack: ["CashScript", "TypeScript", "WOTS", "BCH 2026 VM", "Vitest"],
    summary:
      "A Bitcoin Cash vault locked by a Winternitz one-time signature verified on-chain with nothing but SHA-256, so a quantum computer has no key to break. Every spend rotates the key.",
    metrics: [
      { k: "hash chains per key", v: "67" },
      { k: "attacks rejected", v: "5 / 5" },
      { k: "full spend", v: "3–4.3 kB" },
    ],
    notes: [
      "WOTS with w = 16: 64 message chains plus 3 checksum chains, folded into one 32-byte root.",
      "Uses the May 2026 BCH loops upgrade; op cost ≈ 1.55M + 1,361 per chain hash, measured on the VM.",
      "Forged signature, swapped recipient, attacker's next key, leaked change and key reuse all fail in the contract.",
    ],
    repo: `${GH}/quantumvault`,
    site: "https://parthpawar1117.github.io/quantumvault/",
  },
  {
    run: "r-05",
    slug: "featherweight-locks",
    name: "Featherweight Locks",
    tag: "local LLMs · data cleaning",
    year: "2026",
    status: "shipped",
    stack: ["Ollama", "qwen2.5:1.5b", "Mozilla Otari", "YAML pipelines", "Python"],
    summary:
      "A team of small local models that cleans a deliberately terrible spreadsheet: sixteen stages on one 1.5B model, each allowed to fix exactly one column.",
    metrics: [
      { k: "vs stock, 5 held-out seeds", v: "+32.6 pts" },
      { k: "model weights", v: "0.99 GB vs 1.93" },
      { k: "repair per GB", v: "87.5 vs 31.0" },
    ],
    notes: [
      "Scored card: 86.6% net repair against the stock team's 59.8%, with 2 clean cells broken instead of 6.",
      "Tuned on 3 dev seeds, reported on 5 seeds never looked at; it wins on every one.",
      "Ablations: removing any single stage lowers the score, so every stage earns its place.",
    ],
    repo: `${GH}/otari-fight-night-featherweight`,
  },
  {
    run: "r-06",
    slug: "why-did-my-bag-move",
    name: "Why Did My Bag Move?",
    tag: "fintech · data · MCP",
    year: "2026",
    status: "live",
    stack: ["Next.js 16", "TypeScript", "MCP", "CoinMarketCap API", "Vitest"],
    summary:
      "Splits a crypto portfolio's 24h move into market, sector and coin-specific parts, with every number cited to the live API call it came from.",
    metrics: [
      { k: "tests", v: "91" },
      { k: "surfaces", v: "web · MCP · CLI" },
      { k: "hallucination risk", v: "0 (pure math)" },
    ],
    notes: [
      "Typed API client with an evidence ledger: each call gets an ID (E1, E2…) the UI cites.",
      "Per-coin 30-day beta splits the move into market = β×M, sector = S−M and a residual that sums exactly.",
      "One codebase, three surfaces; cached with labelled stale fallback and per-visitor rate limits.",
    ],
    repo: `${GH}/why-did-my-bag-move`,
    site: "https://why-did-my-bag-move.vercel.app",
  },
  {
    run: "r-07",
    slug: "feereflex",
    name: "FeeReflex",
    tag: "DeFi · Uniswap v4 hook",
    year: "2026",
    status: "shipped",
    stack: ["Solidity", "Uniswap v4", "Reactive Network", "Foundry"],
    summary:
      "A pool that raises its own fee the moment its price goes stale, so arbitrageurs pay liquidity providers instead of draining them. Keeperless and cross-chain.",
    metrics: [
      { k: "LP loss vs control", v: "−75%" },
      { k: "cross-chain loop p50", v: "2 s" },
      { k: "tests / coverage", v: "52 / 98%" },
    ],
    notes: [
      "A reactive contract watches a lead pool on Base Sepolia and the hooked pool on Unichain Sepolia.",
      "Arbitrage-direction swaps pay base + 60% × (gap − base), capped at 5%; normal users keep 0.30%.",
      "14/14 live loops benchmarked against an identical control pool, re-audited from raw chain events.",
    ],
    repo: `${GH}/feereflex`,
    // live on-chain: the deployed FeeReflexHook on Unichain Sepolia (from the repo README)
    site: "https://sepolia.uniscan.xyz/address/0x5323057F37Af59216D7de5CA7c3e965c57f8A080",
  },
  {
    run: "r-08",
    slug: "cybersentinel",
    name: "CyberSentinel",
    tag: "security · posture scoring",
    year: "2026",
    status: "shipped",
    stack: ["Python", "FastAPI", "HTTPX", "SQLite", "Pytest"],
    summary:
      "A non-intrusive auditor for TLS, headers, cookies, CORS and email-spoofing defences that grades any authorised site from 0 to 100.",
    metrics: [
      { k: "scanners", v: "6" },
      { k: "score", v: "0–100 + grade" },
      { k: "fix targets", v: "Nginx · Apache · Express · FastAPI" },
    ],
    notes: [
      "Weighted Security Posture Index built from severity-weighted deductions.",
      "Generates paste-ready remediation snippets per server platform.",
      "Local test bench of hardened, balanced and vulnerable mock servers. Passive checks only.",
    ],
    repo: `${GH}/AuditorforWebsiteSecurity`,
    // the real app, hosted in test-bench-only mode (scans only its own /mock targets)
    site: "https://cybersentinel-orcin-nine.vercel.app",
  },
  {
    run: "r-09",
    slug: "eeg-analysis",
    name: "EEG Clustering",
    tag: "ML research · unsupervised",
    year: "2025–26",
    status: "research",
    stack: ["Python", "NumPy", "scikit-learn", "Decision trees"],
    summary:
      "Ward-linkage agglomerative clustering written from scratch in NumPy on the Bangalore EEG Epilepsy Dataset, verified against scikit-learn and explained by a decision-tree surrogate.",
    metrics: [
      { k: "agreement with scikit-learn", v: "100%" },
      { k: "surrogate test accuracy", v: "96.67%" },
      { k: "clustering libraries (phase 1)", v: "0" },
    ],
    notes: [
      "Every merge step is visible because nothing is hidden inside a library call.",
      "Verified against scikit-learn's Ward clustering: 300 of 300 samples assigned identically.",
      "A decision tree trained on the cluster labels turns them into readable rules. No clinical claim.",
    ],
    repo: `${GH}/eeg-agglomerative-clustering`,
    site: "https://eeg-agglomerative-clustering.vercel.app",
  },
  {
    run: "r-10",
    slug: "libraiq",
    name: "LibraIQ",
    tag: "ML · classification",
    year: "2025–26",
    status: "shipped",
    stack: ["Scikit-learn", "Pandas", "Streamlit"],
    summary: "Predicts High, Medium or Low demand for library books, choosing between five models by comparison rather than assumption.",
    metrics: [
      { k: "models compared", v: "5" },
      { k: "records", v: "500" },
      { k: "classes", v: "3" },
    ],
    notes: [
      "Features: subject, semester, borrowing history, course relevance.",
      "Logistic Regression, Random Forest, Decision Tree, SVM and KNN evaluated side by side.",
      "Streamlit dashboard with school-wise analytics and confusion matrices.",
    ],
    repo: `${GH}/library-book-demand-prediction`,
  },
  {
    run: "r-11",
    slug: "campusfix",
    name: "CampusFix",
    tag: "HCI · UX research",
    year: "2025–26",
    status: "research",
    stack: ["Surveys", "Interviews", "IA", "Tree testing"],
    summary: "Hostel complaints redesigned from the student's side: research first, then a four-feature MVP.",
    metrics: [
      { k: "participants", v: "27 + 3" },
      { k: "features → MVP", v: "18 → 4" },
      { k: "tree-test success", v: "100%" },
    ],
    notes: [
      "58% of surveyed students never got a status update on a complaint.",
      "MoSCoW plus desirability–feasibility–viability scoring cut 18 ideas to 4.",
      "Tree testing with 5 students: every task found on the first try.",
    ],
    repo: `${GH}/CampusFix`,
    site: "https://parthpawar1117.github.io/CampusFix/",
  },
  {
    run: "r-12",
    slug: "advancemask",
    name: "AdvanceMask",
    tag: "hardware · invention",
    year: "2020",
    status: "patent filing",
    stack: ["Brushless motor", "Filtration", "Ergonomics"],
    summary: "An active-airflow protective mask built during COVID-19, deployed in hospitals and taken through to a patent filing.",
    metrics: [
      { k: "reported protection", v: "76.42%" },
      { k: "Jigyasa 2022", v: "2nd intl." },
    ],
    notes: [
      "Brushless motor drives air through a filtration stage instead of relying on fabric.",
      "Designed for long shifts; facilitated hospital deployment.",
      "1st at five levels from taluka to national before the international round.",
    ],
  },
];

/* --- IN PRODUCTION: ventures -------------------------------------------- */
export const ventures = [
  {
    name: "FundNexus",
    role: "Co-founder & CMO",
    since: "2025",
    href: "https://fundnexus.in",
    kpis: [
      { k: "startups", v: "60+" },
      { k: "investors", v: "30+" },
      { k: "team", v: "13" },
    ],
    line: "Matching early-stage startups with the right investors.",
  },
  {
    name: "Campus D2C",
    role: "Head of Operations",
    since: "2025",
    href: "https://d2c.aexiz.in",
    kpis: [
      { k: "orders / month", v: "100+" },
      { k: "fulfilment", v: "100%" },
    ],
    line: "Essentials delivered straight to hostel rooms.",
  },
];

/* --- FEATURE IMPORTANCE: skills ----------------------------------------- */
export const features = [
  { name: "Python", weight: 0.96, group: "ml" },
  { name: "Shipping under deadline", weight: 0.93, group: "product" },
  { name: "Scikit-learn · NumPy · Pandas", weight: 0.9, group: "ml" },
  { name: "TypeScript · Next.js", weight: 0.84, group: "eng" },
  { name: "Testing (Vitest · Pytest · Foundry)", weight: 0.8, group: "eng" },
  { name: "User research · IA", weight: 0.76, group: "product" },
  { name: "Operations · GTM", weight: 0.72, group: "product" },
  { name: "Solidity · Uniswap v4", weight: 0.66, group: "eng" },
  { name: "FastAPI · MCP", weight: 0.62, group: "eng" },
] as const;

export const alsoBuilt = [
  { name: "TOTP Authenticator", line: "RFC 6238 one-time passwords as a Python CLI." },
  { name: "Smart Study Planner", line: "Academic planner for students.", href: `${GH}/Smart-Study-Planner` },
];
