import { ExperienceSchema, type Experience } from '../utils/schema';

export const experiences: Experience[] = [
  {
    id: 'umbralabs',
    role: 'Senior Blockchain & Fullstack Web3 Engineer (Part-time to Full-time)',
    company: 'UmbraLabs',
    employmentType: 'Part-time -> Full-time',
    period: '2025 – Oct 2026',
    location: 'Remote',
    description:
      'Built and maintained live SVM DeFi infrastructure including Pyron (pyron.fi, lending protocol on Fogo; source private under NDA), authored the Program Chronicle Rust SVM indexer, and architected DekantPM from scratch for the Colosseum Solana Frontier Hackathon.',
    highlights: [
      'Engineered Pyron (pyron.fi) protocol modules, backend indexing pipelines, TypeScript SDKs, and frontend integrations across Rust/Anchor, NestJS, and PostgreSQL (source code under NDA).',
      'Architected DekantPM end-to-end across its Solana program, AMM math logic, backend services, and UI for the Colosseum Solana Frontier Hackathon.',
      'Built Program Chronicle in Rust as a real-time multi-program Solana VM indexer backed by SQLite.',
    ],
    projectIds: ['pyron', 'dekant-pm', 'program-chronicle'],
    claimIds: ['dekant-instructions', 'dekant-tests'],
    skills: ['rust', 'solana', 'amm-math', 'typescript-node', 'postgresql'],
  },
  {
    id: 'coyab',
    role: 'Senior Backend Engineer (Promoted from Junior)',
    company: 'CoinIran (Coyab)',
    employmentType: 'Full-time',
    period: '2024 – 2026',
    location: 'Tehran / Hybrid',
    description:
      'Progressed from junior to senior backend engineer building EVM prediction-market REST APIs, smart contracts, internal admin tooling, and client delivery for Omenium (live on Apple App Store; source private under company NDA).',
    highlights: [
      'Developed Omenium backend infrastructure, smart-contract integrations, and internal operator dashboards alongside the published iOS client (apps.apple.com).',
      'Built high-throughput prediction-market REST APIs and matching services using TypeScript, NestJS, PostgreSQL, Redis, and Solidity.',
      'Designed operator dashboards and automated validation harnesses including Tayadex backend services and concurrency stress tests.',
    ],
    projectIds: ['omenium-ios', 'tayadex-backend'],
    claimIds: [],
    skills: ['typescript-node', 'solidity', 'defi-lending', 'postgresql', 'redis', 'swift-ios', 'docker'],
  },
  {
    id: 'freelance',
    role: 'Freelance Full-Stack & Backend Developer',
    company: 'Freelance & Independent Engineering',
    employmentType: 'Independent / Contract',
    period: '2018 – 2025',
    location: 'Remote',
    description:
      'Delivered client and independent software systems spanning Telegram automation (OnlinePricerBot), RBAC platforms (AccessMan), compilers in Rust (Vela), computer vision pipelines, and C++/Qt desktop software.',
    highlights: [
      'Designed and operated OnlinePricerBot in Python and MySQL delivering gold, currency, and crypto rates on Telegram.',
      'Built open-source systems software including the Vela Rust compiler (targeting C11 and WebAssembly), AccessMan RBAC, PythPal Go SSE oracle cache, and CrypTracker.',
      'Developed applied ML & computer vision tools (CatMeIfUCan ResNet50 classifier, YOLOv4-tiny speed estimator) alongside C++/Qt and Android apps.',
    ],
    projectIds: ['online-pricer-bot', 'accessman', 'vela', 'cryptracker', 'winmore'],
    claimIds: ['onlinepricer-users', 'onlinepricer-queries', 'cryptracker-tests', 'vela-tests', 'accessman-tests'],
    skills: ['python', 'go', 'rust', 'compilers', 'applied-ml', 'c-cpp', 'mysql', 'docker', 'testing-tdd'],
  },
].map((e) => ExperienceSchema.parse(e));
