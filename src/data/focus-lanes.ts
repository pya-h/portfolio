import { FocusLaneSchema, type FocusLane } from '../utils/schema';

export const focusLanes: FocusLane[] = [
  {
    id: 'protocols',
    slug: 'protocols',
    title: 'Blockchain & Protocols',
    headline: 'On-Chain Programs & AMM Mathematics',
    openingSummary:
      'Solana (SVM) and EVM protocol engineering, continuous prediction market design, and automated market maker mathematics.',
    featuredProjectIds: ['dekant-pm', 'askaround', 'dekantpm'],
    recommendedProjectIds: [
      'bmmath',
      'sub-bin-continues-simulation',
      'lmsr-vs-bmm-sim',
      'tayadex-backend',
      'scratch-binary-market',
    ],
    featuredClaimIds: ['dekant-colosseum-top80', 'dekant-instructions'],
    experienceHighlightIds: ['umbralabs', 'coyab'],
    seo: {
      title: 'Blockchain & Protocol Engineering — Pedram Makanparast',
      description:
        'Solana SVM and EVM protocol systems, continuous prediction markets, and mathematical AMM models by Pedram Makanparast.',
    },
    enabled: true,
  },
  {
    id: 'backend',
    slug: 'backend',
    title: 'Backend & Data Systems',
    headline: 'High-Concurrency Services, Low-Latency APIs & Financial Indexing',
    openingSummary:
      'Backend services, real-time event delivery, database-backed applications, messaging bots, and role-based authorization systems.',
    featuredProjectIds: ['accessman', 'online-pricer-bot', 'pythpal', 'ai-clinic'],
    recommendedProjectIds: ['stress-test-on-prediction-market', 'winmore', 'cryptracker'],
    featuredClaimIds: ['onlinepricer-users', 'onlinepricer-queries', 'accessman-tests'],
    experienceHighlightIds: ['coyab', 'freelance'],
    seo: {
      title: 'Backend & Data Systems Engineering — Pedram Makanparast',
      description:
        'Go, Python, and TypeScript backend engineering, SSE interfaces, RBAC systems, and database-backed services by Pedram Makanparast.',
    },
    enabled: true,
  },
  {
    id: 'systems',
    slug: 'systems',
    title: 'Systems & Developer Tools',
    headline: 'Custom Compiler Pipelines, Low-Level Runtimes & Blockchain Indexers',
    openingSummary:
      'Building foundational developer tools, compiler frontends/backends in Rust, real-time transaction indexers, and low-overhead operating system monitors. From scratch-written programming languages (Vela, compiling to C11/WASM) to real-time SVM event indexers (Program Chronicle).',
    featuredProjectIds: ['vela', 'program-chronicle', 'footprint', 'anyshape'],
    recommendedProjectIds: ['hide-n-seed', 'lox-plus', 'shatnard', 'assembly-calculators'],
    featuredClaimIds: ['vela-tests'],
    experienceHighlightIds: ['umbralabs', 'freelance'],
    seo: {
      title: 'Systems & Developer Tools — Pedram Makanparast',
      description:
        'Compiler architecture in Rust, systems programming, real-time Solana indexers, and Linux low-level diagnostics by Pedram Makanparast.',
    },
    enabled: true,
  },
  {
    id: 'ml',
    slug: 'ml',
    title: 'Applied ML & Data',
    headline: 'Computer Vision, Statistical Modeling & Telemetry Dashboards',
    openingSummary:
      'Applied machine learning, computer vision tracking pipelines, clinical statistical modeling, and interactive Python data analytics.',
    featuredProjectIds: ['catmeifucan', 'whats-my-speed', 'diabetes-prediction'],
    recommendedProjectIds: ['wordalyzer', 'curious-bob', 'ai-clinic', 'sub-bin-continues-simulation'],
    featuredClaimIds: [],
    experienceHighlightIds: ['freelance'],
    seo: {
      title: 'Applied ML & Data Systems — Pedram Makanparast',
      description:
        'Computer vision with ResNet50 and YOLO, statistical modeling in scikit-learn, and Python data analytics by Pedram Makanparast.',
    },
    enabled: true,
  },
].map((l) => FocusLaneSchema.parse(l));
