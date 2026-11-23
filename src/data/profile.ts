import { ProfileSchema, type Profile } from '../utils/schema';

export const profile: Profile = ProfileSchema.parse({
  name: 'Pedram Makanparast',
  handle: 'pya-h',
  taglines: [
    'Systems, Protocols & Backend Engineer',
    'SVM/EVM Protocols & Rust Compiler Systems',
  ],
  bio: 'Systems, protocols, and backend engineer. Holds a B.Sc. in Electrical Engineering (Control Systems) from Iran University of Science & Technology (IUST). Works across Solana and EVM protocols, automated market maker mathematics, compiler pipelines in Rust, and backend services in Go and Python.',
  location: 'Tehran',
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
