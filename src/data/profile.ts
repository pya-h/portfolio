import { ProfileSchema, type Profile } from '../utils/schema';

export const profile: Profile = ProfileSchema.parse({
  name: 'Pedram Makanparast',
  handle: 'pya-h',
  taglines: [
    'Systems, Protocols & Backend Engineer',
    'SVM/EVM Protocols & Rust Compiler Systems',
  ],
  bio: 'Systems, protocols, and backend engineer with a B.Sc. in Electrical Engineering (Control Systems) from Iran University of Science and Technology (IUST). Works across Solana and EVM protocols, continuous AMM mathematics, Rust compiler pipelines, applied ML pipelines, and backend services in Go, TypeScript, and Python.',
  location: 'Tehran (Remote & Relocation Open)',
  availability: 'Open to new engineering opportunities',
  email: 'pedram.mpaya@gmail.com',
  links: {
    github: 'https://github.com/pya-h',
    githubResearch: 'https://github.com/pydea-rs',
    githubAlt: 'https://github.com/pa-ya',
    codeberg: 'https://codeberg.org/pya-h',
    linkedin: 'https://www.linkedin.com/in/pedram-makanparast-5638a9349',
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
