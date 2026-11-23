import { ExperienceSchema, type Experience } from '../utils/schema';

export const experiences: Experience[] = [
  {
    id: 'umbralabs',
    role: 'Senior Protocol & Backend Engineer (Progressed from Part-time to Full-time)',
    company: 'UmbraLabs',
    employmentType: 'Full-time / Core Team',
    period: '2025 – 2026',
    location: 'Remote',
    description:
      'Protocol and backend engineering role. Project identification and public contribution details remain limited pending NDA-safe review.',
    highlights: [],
    projectIds: [],
    claimIds: [],
    skills: ['rust', 'solana', 'anchor', 'typescript', 'defi', 'system-architecture'],
  },
  {
    id: 'coyab',
    role: 'Blockchain & Backend Engineer (Progressed from Junior to Senior)',
    company: 'CoinIran (Coyab)',
    employmentType: 'Full-time',
    period: '2024 – 2026',
    location: 'Tehran / Hybrid',
    description:
      'Developed trading backend microservices, custodial wallet infrastructure, internal management tooling, and native iOS client applications.',
    highlights: [
      'Built Omenium iOS mobile app from scratch (live on Apple App Store) connecting to proprietary exchange trading infrastructure.',
      'Engineered event-driven microservices for order matching, ledger settlement, and deposit monitoring across EVM and Bitcoin networks.',
      'Designed admin dashboards and operator panels for compliance, risk management, and market liquidity monitoring.',
    ],
    projectIds: ['omenium-ios', 'tayadex-backend'],
    claimIds: [],
    skills: ['go', 'python', 'swift', 'typescript', 'postgresql', 'redis', 'docker', 'evm'],
  },
  {
    id: 'freelance',
    role: 'Independent Systems & Backend Consultant',
    company: 'Freelance & Independent Research',
    employmentType: 'Contract / Independent',
    period: '2018 – 2025',
    location: 'Tehran / Remote',
    description:
      'Worked independently across Telegram automation, financial data tools, desktop software in C++/Qt, and web backends.',
    highlights: [
      'Built OnlinePricerBot in Python with MySQL persistence for currency, gold, and cryptocurrency price updates.',
      'Developed desktop utilities in C++ (Qt) and C# (.NET) for algorithmic simulation and numerical linear algebra.',
      'Authored the Vela systems compiler in Rust compiling to C11 with an in-repo WebAssembly interactive IDE.',
    ],
    projectIds: ['online-pricer-bot', 'vela', 'cryptracker', 'winmore', 'accessman'],
    claimIds: ['onlinepricer-users', 'onlinepricer-queries', 'cryptracker-tests', 'vela-tests', 'accessman-tests'],
    skills: ['python', 'rust', 'cplusplus', 'mysql', 'docker', 'compilers', 'testing'],
  },
].map((e) => ExperienceSchema.parse(e));
