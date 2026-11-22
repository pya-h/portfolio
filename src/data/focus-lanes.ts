import { FocusLaneSchema, type FocusLane } from '../utils/schema';

export const focusLanes: FocusLane[] = [
  {
    id: 'protocols',
    slug: 'protocols',
    title: 'Blockchain & Protocols',
    headline: 'High-Throughput On-Chain Programs, DeFi Lending & AMM Mathematics',
    openingSummary:
      'Designing and implementing resilient smart contract protocols on Solana (SVM) and EVM. From production isolated-margin lending (Pyron, $2.4M peak TVL, Zenith audited) to continuous prediction market AMM mathematics (DekantPM, Colosseum Radar Top 80, 275+ tests).',
    featuredProjectIds: ['pyron', 'dekant-pm', 'askaround', 'dekantpm'],
    recommendedProjectIds: [
      'bmmath',
      'sub-bin-continues-simulation',
      'lmsr-vs-bmm-sim',
      'tayadex-backend',
      'scratch-binary-market',
    ],
    featuredClaimIds: [
      'pyron-peak-tvl',
      'pyron-wallets',
      'pyron-zenith-audit',
      'dekant-colosseum-top80',
      'dekant-instructions',
    ],
    experienceHighlightIds: ['umbralabs', 'coyab'],
    seo: {
      title: 'Blockchain & Protocol Engineering — Pedram Makanparast',
      description:
        'Solana SVM and EVM protocol engineering, DeFi isolated lending, continuous prediction markets, and mathematical AMM models by Pedram Makanparast.',
    },
    enabled: true,
  },
  {
    id: 'backend',
    slug: 'backend',
    title: 'Backend & Data Systems',
    headline: 'High-Concurrency Services, Low-Latency APIs & Financial Indexing',
    openingSummary:
      'Architecting resilient distributed backend microservices, real-time event streaming pipelines, and high-load database indexing. From solo-operated bots serving 10,000+ users (OnlinePricerBot, 2.5M monthly queries) to enterprise RBAC authorization engines (AccessMan, 220+ tests).',
    featuredProjectIds: ['accessman', 'online-pricer-bot', 'pythpal', 'ai-clinic'],
    recommendedProjectIds: ['stress-test-on-prediction-market', 'winmore', 'cryptracker'],
    featuredClaimIds: ['onlinepricer-users', 'onlinepricer-queries', 'accessman-tests'],
    experienceHighlightIds: ['coyab', 'freelance'],
    seo: {
      title: 'Backend & Data Systems Engineering — Pedram Makanparast',
      description:
        'Resilient Go, Python, and TypeScript backend engineering, low-latency SSE proxies, RBAC systems, and high-throughput databases by Pedram Makanparast.',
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
].map((l) => FocusLaneSchema.parse(l));
