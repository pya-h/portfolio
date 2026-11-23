import fs from 'node:fs';
import path from 'node:path';
import { focusLanes } from '../src/data/focus-lanes';
import { toPublicCatalog } from '../src/data/registry';

const outputDir = path.resolve('public/og');
fs.mkdirSync(outputDir, { recursive: true });
const ogHostUrl = (() => {
  const siteUrl = process.env.SITE_URL || 'https://pya-h.github.io';
  const rawBase = process.env.BASE_PATH ?? '/portfolio';
  const normalizedBase = rawBase === '/' ? '' : `/${rawBase.replace(/^\/+|\/+$/g, '')}`;
  return `${new URL(siteUrl).host}${normalizedBase}`;
})();

function escapeXml(value: string): string {
  return value.replace(/[&<>"']/g, (char) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;',
  })[char]!);
}

function wrap(value: string, maxLength: number): string[] {
  const words = value.split(/\s+/);
  const lines: string[] = [];
  let line = '';
  for (const word of words) {
    if (line && `${line} ${word}`.length > maxLength) {
      lines.push(line);
      line = word;
    } else {
      line = line ? `${line} ${word}` : word;
    }
  }
  if (line) lines.push(line);
  return lines.slice(0, 3);
}

function card(title: string, subtitle: string, eyebrow: string, accent = '#3558d4'): string {
  const titleLines = wrap(title, 34);
  const titleMarkup = titleLines.map((line, index) =>
    `<text x="92" y="${252 + index * 68}" class="title">${escapeXml(line)}</text>`,
  ).join('\n');
  const subtitleLines = wrap(subtitle, 54).slice(0, 2);
  const subtitleY = 278 + titleLines.length * 68;
  const subtitleMarkup = subtitleLines.map((line, index) =>
    `<text x="96" y="${subtitleY + index * 36}" class="subtitle">${escapeXml(line)}</text>`,
  ).join('\n');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630" role="img" aria-label="${escapeXml(`${title} — Pedram Makanparast portfolio`)}">
  <defs>
    <pattern id="grid" width="32" height="32" patternUnits="userSpaceOnUse"><path d="M 32 0 L 0 0 0 32" fill="none" stroke="#dcdad0" stroke-width="1" opacity=".55"/></pattern>
    <linearGradient id="wash" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${accent}" stop-opacity=".14"/><stop offset="1" stop-color="#13776b" stop-opacity=".05"/></linearGradient>
  </defs>
  <rect width="1200" height="630" fill="#f5f4ef"/>
  <rect width="1200" height="630" fill="url(#grid)"/>
  <circle cx="1085" cy="118" r="186" fill="url(#wash)"/>
  <path d="M0 500 C210 430 342 590 563 516 S900 421 1200 499" fill="none" stroke="${accent}" stroke-width="2" opacity=".25"/>
  <rect x="62" y="55" width="1076" height="520" rx="28" fill="#ffffff" fill-opacity=".94" stroke="#dcdad0" stroke-width="2"/>
  <rect x="92" y="94" width="8" height="30" rx="4" fill="${accent}"/>
  <text x="118" y="116" class="eyebrow">${escapeXml(eyebrow.toUpperCase())}</text>
  ${titleMarkup}
  ${subtitleMarkup}
  <line x1="96" y1="510" x2="1104" y2="510" stroke="#dcdad0" stroke-width="2"/>
  <text x="96" y="548" class="footer">PEDRAM MAKANPARAST · PaYa</text>
  <text x="1104" y="548" text-anchor="end" class="url">${escapeXml(ogHostUrl)}</text>
  <style>
    .eyebrow{font:700 20px ui-monospace,SFMono-Regular,Menlo,monospace;letter-spacing:2px;fill:#55606c}
    .title{font:800 54px Inter,Arial,sans-serif;letter-spacing:-1.3px;fill:#1a2027}
    .subtitle{font:400 25px Inter,Arial,sans-serif;fill:#55606c}
    .footer{font:700 17px ui-monospace,SFMono-Regular,Menlo,monospace;letter-spacing:1px;fill:#1a2027}
    .url{font:400 16px ui-monospace,SFMono-Regular,Menlo,monospace;fill:#55606c}
  </style>
</svg>`;
}

const cards = new Map<string, { title: string; subtitle: string; eyebrow: string; accent?: string }>([
  ['overview.svg', { title: 'Systems, Protocols & Backend Engineer', subtitle: 'Solana and EVM protocols · Rust compiler projects · Go and Python backend systems', eyebrow: 'Portfolio overview', accent: '#3558d4' }],
  ['catalog.svg', { title: 'Project Catalog', subtitle: 'Browse protocol, backend, data, and systems projects across multiple accounts', eyebrow: 'Engineering index', accent: '#13776b' }],
  ['about.svg', { title: 'Engineering Background', subtitle: 'Control systems thinking, software projects, and professional experience', eyebrow: 'About Pedram', accent: '#80500f' }],
  ['not-found.svg', { title: 'Route not found', subtitle: 'Return to the portfolio overview or browse the project catalog', eyebrow: '404 · signal interrupted', accent: '#80500f' }],
]);

function laneAccent(laneId?: string): string {
  switch (laneId) {
    case 'protocols':
      return '#3558d4';
    case 'backend':
      return '#13776b';
    case 'ml':
      return '#6d28d9';
    default:
      return '#80500f';
  }
}

for (const lane of focusLanes) {
  cards.set(`focus-${lane.slug}.svg`, {
    title: lane.title,
    subtitle: lane.headline,
    eyebrow: 'Engineering focus',
    accent: laneAccent(lane.id),
  });
}

for (const project of toPublicCatalog().filter((record) => record.caseStudySlug || record.sourceVisibility === 'private-nda')) {
  cards.set(`project-${project.slug}.svg`, {
    title: project.title,
    subtitle: project.tagline,
    eyebrow: project.sourceVisibility === 'private-nda' ? 'Public product' : 'Project case study',
    accent: laneAccent(project.primaryLane),
  });
}

for (const [filename, content] of cards) {
  fs.writeFileSync(path.join(outputDir, filename), card(content.title, content.subtitle, content.eyebrow, content.accent));
}

console.log(`Generated ${cards.size} route-specific SVG Open Graph cards in public/og/.`);
