import { ExperienceSchema, type Experience } from '../utils/schema';

export const experiences: Experience[] = [
  {
    id: 'umbralabs',
    role: 'Senior Protocol & Backend Engineer (Progressed from Part-time to Full-time Lead)',
    company: 'UmbraLabs',
    employmentType: 'Full-time / Core Team',
    period: '2023 – Present',
    location: 'Remote',
    description:
      'Co-architected and engineered Pyron Protocol (pyron.fi), an autonomous isolated-market lending protocol on Solana (SVM). Led protocol security verification through Zenith audit and engineered high-throughput off-chain synchronization pipelines.',
    highlights: [
      'Engineered core on-chain lending pools and dynamic interest rate curves in Rust (Anchor/SVM).',
      'Scaled system to $2.4M peak Total Value Locked (TVL) and 6,000+ active user wallets.',
      'Passed complete third-party security audit by Zenith with zero high-severity vulnerabilities remaining.',
      'Designed real-time event indexing pipeline ensuring sub-second state reconciliation across RPC endpoints.',
    ],
    projectIds: ['pyron', 'program-chronicle', 'pythpal'],
    claimIds: ['pyron-peak-tvl', 'pyron-wallets', 'pyron-zenith-audit'],
    skills: ['rust', 'solana', 'anchor', 'typescript', 'defi', 'system-architecture'],
  },
  {
    id: 'coyab',
    role: 'Blockchain & Backend Engineer (Progressed from Junior to Senior)',
    company: 'CoinIran (Coyab)',
    employmentType: 'Full-time',
    period: '2021 – 2023',
    location: 'Tehran / Hybrid',
    description:
      'Developed high-performance trading backend microservices, custodial wallet infrastructure, internal management tooling, and native iOS client applications.',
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
    period: '2017 – 2021',
    location: 'Tehran / Remote',
    description:
      'Delivered 50+ independent client projects spanning high-volume Telegram automation bots, financial data scrapers, desktop applications in C++/Qt, and web backends.',
    highlights: [
      'Engineered OnlinePricerBot in Python, scaling to 10,000+ active users and 2.5M monthly query requests with raw MySQL optimization.',
      'Developed desktop utilities in C++ (Qt) and C# (.NET) for algorithmic simulation and numerical linear algebra.',
      'Authored the Vela systems compiler in Rust compiling to C11 with an in-repo WebAssembly interactive IDE.',
    ],
    projectIds: ['online-pricer-bot', 'vela', 'cryptracker', 'winmore', 'accessman'],
    claimIds: ['onlinepricer-users', 'onlinepricer-queries', 'cryptracker-tests', 'vela-tests', 'accessman-tests'],
    skills: ['python', 'rust', 'cplusplus', 'mysql', 'docker', 'compilers', 'testing'],
  },
].map((e) => ExperienceSchema.parse(e));
