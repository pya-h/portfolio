import { ProfileSchema, type Profile } from '../utils/schema';

export const profile: Profile = ProfileSchema.parse({
  name: 'Pedram Makanparast',
  handle: 'pya-h',
  taglines: [
    'Systems, Protocols & Backend Engineer',
    'Specializing in High-Throughput SVM/EVM Protocols & Compiler Systems',
  ],
  bio: 'Systems, protocols, and backend engineer with 9+ years of hands-on software development experience (programming since 2015). Holds a B.Sc. in Electrical Engineering (Control Systems) from Iran University of Science & Technology (IUST). Expert in high-throughput blockchain protocols (SVM/Solana, EVM), automated market maker (AMM) mathematics, custom compiler pipelines in Rust, and production backend services in Go and Python.',
  location: 'Tehran (Remote Worldwide / Open to Relocation)',
  availability: 'Available for Remote Full-Time Protocol Engineering & Senior Backend Roles',
  email: 'pedram.mpaya@gmail.com',
  links: {
    github: 'https://github.com/pya-h',
    githubResearch: 'https://github.com/pydea-rs',
    githubAlt: 'https://github.com/pa-ya',
    linkedin: 'https://www.linkedin.com/in/pedram-makanparast/',
    pyronFi: 'https://pyron.fi',
    omeniumApp: 'https://apps.apple.com/ro/app/omenium/id6474731194',
    pricerBot: 'https://t.me/online_pricer_bot',
  },
  education: {
    institution: 'Iran University of Science and Technology (IUST)',
    degree: 'Bachelor of Science (B.Sc.)',
    field: 'Electrical Engineering — Control Systems',
    period: '2015 – 2021',
    notes: 'Rigorous mathematical background in discrete control theory, state-space modeling, numerical analysis, differential equations, and signal processing.',
  },
});
