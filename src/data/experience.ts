import { ExperienceSchema, type Experience } from '../utils/schema';

export const experiences: Experience[] = [
  {
    id: 'umbralabs',
    role: 'Senior Blockchain & Fullstack Web3 Engineer (Part-time to Full-time)',
    company: 'UmbraLabs',
    employmentType: 'Part-time -> Full-time',
    period: 'Jan 2025 – Oct 2026',
    location: 'Remote',
    description:
      'Built and maintained live SVM DeFi infrastructure including Pyron (pyron.fi, lending protocol on Fogo; source private under NDA), authored the Program Chronicle Rust SVM indexer, architected DekantPM from scratch for the Colosseum Solana Frontier Hackathon, and delivered Next.js/React/HTMX dashboards and service frontends.',
    highlights: [
      'Engineered Pyron (pyron.fi) protocol modules, backend indexing pipelines, TypeScript SDKs, and frontend integrations across Rust/Anchor, NestJS, and PostgreSQL (source code under NDA).',
      'Architected DekantPM end-to-end across its Solana program, AMM math logic, backend services, frontend MVP, and trading UI for the Colosseum Solana Frontier Hackathon.',
      'Built Program Chronicle in Rust as a real-time multi-program SVM indexer backed by SQLite, serving account state and events over HTTP + SSE.',
      'Built the public versions of Pyron supporting services: the unified Pyth price service (PythPal, Go) and the early-access access-manager service (AccessMan, TypeScript).',
      'Built dashboards, admin panels, and service frontends with Next.js, React, and HTMX.',
    ],
    projectIds: ['pyron', 'dekant-pm', 'program-chronicle', 'pythpal', 'accessman'],
    claimIds: ['dekant-instructions', 'dekant-tests'],
    skills: ['rust', 'solana', 'amm-math', 'typescript-node', 'postgresql'],
  },
  {
    id: 'coyab',
    role: 'Senior Backend Engineer (Promoted from Junior)',
    company: 'CoinIran (Coyab)',
    employmentType: 'Full-time',
    period: 'Dec 2023 – Mar 2026',
    location: 'Tehran / Hybrid',
    description:
      'Progressed from junior to senior backend engineer across two products: Omenium, a prediction-market product with a React Native iOS/Android client, and OmenArena, a Gnosis CTF prediction-market web app (Next.js + NestJS) deployed to production on Kubernetes (source private under company NDA).',
    highlights: [
      'Omenium: built the backend services, REST APIs, operator tools, and admin panels for the prediction-market product; the React Native client was built by the mobile team. Built OmenBot to drive bots through leagues and edge cases.',
      'OmenArena: built its Gnosis Conditional Token Framework integrations plus Next.js frontend and NestJS backend, and deployed both to production on Kubernetes.',
      'Ran services with production metrics, structured logging, and observability (Prometheus, Grafana, Loki); built React, Angular, and Next.js admin dashboards, Gnosis CTF try-out apps, and Polymarket scrapers.',
    ],
    projectIds: ['omenium-ios', 'omenarena'],
    claimIds: [],
    skills: ['typescript-node', 'solidity', 'defi-lending', 'postgresql', 'redis', 'docker', 'react-preact', 'mobile-backend'],
  },
  {
    id: 'freelance',
    role: 'Freelance Full-Stack & Backend Developer',
    company: 'Freelance & Independent Engineering',
    employmentType: 'Independent / Contract',
    period: '2018 – 2025',
    location: 'Remote',
    description:
      'Delivered 50+ client and independent software systems spanning Telegram automation (OnlinePricerBot), compilers in Rust (Vela), computer vision pipelines, C++/Qt desktop software, and Android apps.',
    highlights: [
      'Designed and operated OnlinePricerBot in Python and MySQL delivering gold, currency, and crypto rates on Telegram.',
      'Built open-source systems software including the Vela Rust compiler (C11 code generation with a WebAssembly IDE), the footprint Linux activity-timeline tool, and CrypTracker.',
      'Developed applied ML & computer vision tools (CatMeIfUCan ResNet50 classifier, YOLOv4-tiny speed estimator) alongside C++/Qt and Android apps.',
    ],
    projectIds: ['online-pricer-bot', 'vela', 'cryptracker', 'winmore'],
    claimIds: ['onlinepricer-users', 'onlinepricer-queries', 'cryptracker-tests', 'vela-tests'],
    skills: ['python', 'go', 'rust', 'compilers', 'applied-ml', 'c-cpp', 'mysql', 'docker', 'testing-tdd'],
  },
].map((e) => ExperienceSchema.parse(e));
