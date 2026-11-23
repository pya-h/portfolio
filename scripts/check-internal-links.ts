import fs from 'node:fs';
import path from 'node:path';
import { allProjects } from '../src/data/projects';
import { claims } from '../src/data/claims';

const DIST_DIR = path.resolve('dist');
const SITE_BASE = '/portfolio';
const TEXT_EXTENSIONS = new Set(['.html', '.json', '.js', '.css', '.svg', '.txt', '.xml', '.webmanifest', '.map']);

if (!fs.existsSync(DIST_DIR)) {
  console.error(`Dist directory not found: ${DIST_DIR}. Run build first.`);
  process.exit(1);
}

const errors: string[] = [];
function getFiles(dir: string): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const fullPath = path.join(dir, entry.name);
    return entry.isDirectory() ? getFiles(fullPath) : [fullPath];
  });
}

const files = getFiles(DIST_DIR);
const textFiles = files.filter((file) => TEXT_EXTENSIONS.has(path.extname(file)));
const htmlFiles = files.filter((file) => file.endsWith('.html'));
const htmlByRoute = new Map<string, { file: string; ids: Set<string> }>();
const idPattern = /\bid\s*=\s*(["'])(.*?)\1/g;

for (const file of htmlFiles) {
  const content = fs.readFileSync(file, 'utf8');
  const relative = path.relative(DIST_DIR, file).split(path.sep).join('/');
  const route = relative === 'index.html'
    ? '/'
    : relative.endsWith('/index.html')
      ? `/${relative.slice(0, -'index.html'.length)}`
      : `/${relative}`;
  const ids = new Set<string>();
  let match: RegExpExecArray | null;
  while ((match = idPattern.exec(content)) !== null) ids.add(match[2]);
  htmlByRoute.set(route, { file, ids });
}

function getMainContent(page: { file: string; ids: Set<string> }): string {
  const html = fs.readFileSync(page.file, 'utf8');
  const start = html.indexOf('<main id="main-content"');
  const contentStart = start === -1 ? -1 : html.indexOf('>', start) + 1;
  const end = contentStart === -1 ? -1 : html.indexOf('</main>', contentStart);
  return contentStart < 0 || end < 0 ? '' : html.slice(contentStart, end);
}

const aboutPage = htmlByRoute.get('/about/');
if (aboutPage) {
  const aboutContent = getMainContent(aboutPage).replace(/<svg\b[\s\S]*?<\/svg>/gi, '');
  if (/\b(?:19|20)\d{2}\b/.test(aboutContent)) {
    errors.push('Unreviewed employment or education year found on the public About page.');
  }
}

const pyronPage = htmlByRoute.get('/projects/pyron/');
if (pyronPage) {
  const pyronContent = getMainContent(pyronPage);
  const unapprovedPyronDetails = /\b(?:solana|lending|interest rate|TVL|wallets?|audit|anchor|rust)\b/i;
  if (unapprovedPyronDetails.test(pyronContent)) {
    errors.push('Unreviewed Pyron product, implementation, or outcome detail found on its public case-study page.');
  }
}

const forbiddenPatterns = [
  { pattern: /delopin/i, label: 'Forbidden company/domain "delopin"' },
  { pattern: /911\s*883\s*9554/, label: 'Forbidden private phone number' },
  { pattern: /\+98911/, label: 'Forbidden phone prefix' },
  { pattern: /\.stuff\//i, label: 'Internal planning path' },
  { pattern: /src\/private-notes\//i, label: 'Private notes path' },
  { pattern: /(?:^|[\\/])(?:resume|cv)(?:\.html|\.pdf|[\\/])/im, label: 'CV/resume artifact reference' },
  { pattern: /\b(?:UmbraLabs|CoinIran|Coyab)\b/i, label: 'Unreviewed employer attribution' },
  { pattern: /Senior Protocol & Backend Engineer|Progressed from (?:Part-time to Full-time|Junior to Senior)/i, label: 'Unreviewed role title or progression' },
  { pattern: /\bB\.Sc\.\s*Electrical Engineering\b/i, label: 'Unreviewed education wording' },
  { pattern: /\b(?:2015\s*[–-]\s*2021|2018\s*[–-]\s*2025|2024\s*[–-]\s*2026|2025\s*[–-]\s*2026)\b/i, label: 'Unreviewed employment or education date range' },
  { pattern: /isolated[- ]market/i, label: 'Unapproved Pyron market-design detail' },
  { pattern: /isolated lending/i, label: 'Unapproved Pyron lending detail' },
  { pattern: /(?:Solana[- ]based )?lending product|lending markets?/i, label: 'Unapproved Pyron product detail' },
  { pattern: /dynamic interest rate curves?|lending utilization rates?|lending pools/i, label: 'Unapproved Pyron implementation detail' },
  { pattern: /isolated margin markets?/i, label: 'Unapproved Pyron lending detail' },
];

const pendingClaimPatterns: { pattern: RegExp; label: string }[] = claims
  .filter((claim) => claim.approval !== 'approved' || claim.visibility !== 'public')
  .map((claim) => ({ pattern: new RegExp(claim.metric.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i'), label: `pending claim "${claim.id}" (${claim.metric})` }));
pendingClaimPatterns.push(
  { pattern: /Top\s*80\s*(?:\/|out of)\s*2,?857/i, label: 'pending Frontier placement claim' },
  { pattern: /2,?857\s+(?:global\s+)?(?:entries|submissions|teams)/i, label: 'pending Frontier placement population' },
);

for (const file of textFiles) {
  const content = fs.readFileSync(file, 'utf8');
  const relative = path.relative(DIST_DIR, file);
  for (const { pattern, label } of [...forbiddenPatterns, ...pendingClaimPatterns]) {
    if (pattern.test(content)) errors.push(`Privacy/claim leak in "${relative}": ${label}.`);
  }
  for (const project of allProjects.filter((entry) => entry.visibility === 'draft-private')) {
    if (project.title && content.toLowerCase().includes(project.title.toLowerCase())) {
      errors.push(`Draft project "${project.id}" leaked into "${relative}".`);
    }
  }
}

function findHtmlTarget(sourceFile: string, href: string): { file: string; ids: Set<string> } | undefined {
  let targetPath: string;
  if (href.startsWith('/')) {
    const pathOnly = decodeURIComponent(href.split(/[?#]/, 1)[0]);
    if (pathOnly !== SITE_BASE && !pathOnly.startsWith(`${SITE_BASE}/`)) {
      errors.push(`Internal URL is outside configured base "${SITE_BASE}": ${href}`);
      return undefined;
    }
    const relative = pathOnly.slice(SITE_BASE.length).replace(/^\//, '');
    targetPath = path.join(DIST_DIR, relative);
  } else {
    targetPath = path.resolve(path.dirname(sourceFile), decodeURIComponent(href.split(/[?#]/, 1)[0]));
  }

  const candidates = [
    targetPath,
    path.join(targetPath, 'index.html'),
    `${targetPath}.html`,
    targetPath.endsWith('.html') ? targetPath : '',
  ].filter(Boolean);
  const target = candidates.find((candidate) => fs.existsSync(candidate) && fs.statSync(candidate).isFile());
  if (!target) return undefined;
  const relative = path.relative(DIST_DIR, target).split(path.sep).join('/');
  const route = relative === 'index.html'
    ? '/'
    : relative.endsWith('/index.html')
      ? `/${relative.slice(0, -'index.html'.length)}`
      : `/${relative}`;
  return htmlByRoute.get(route) ?? { file: target, ids: new Set<string>() };
}

const linkAttribute = /\b(?:href|src|poster|action)\s*=\s*(["'])(.*?)\1/g;
for (const file of htmlFiles) {
  const content = fs.readFileSync(file, 'utf8');
  const rel = path.relative(DIST_DIR, file);
  let match: RegExpExecArray | null;
  while ((match = linkAttribute.exec(content)) !== null) {
    const value = match[2].trim();
    if (!value || /^(?:[a-z][a-z\d+.-]*:|\/\/|data:)/i.test(value)) continue;

    const [pathPart, hash] = value.split('#', 2);
    const sourceRelative = path.relative(DIST_DIR, file).split(path.sep).join('/');
    const sourceRoute = sourceRelative === 'index.html'
      ? '/'
      : sourceRelative.endsWith('/index.html')
        ? `/${sourceRelative.slice(0, -'index.html'.length)}`
        : `/${sourceRelative}`;
    const localTarget = pathPart ? findHtmlTarget(file, pathPart) : htmlByRoute.get(sourceRoute);
    if (pathPart && !localTarget) {
      errors.push(`Broken internal link in "${rel}": ${value}`);
      continue;
    }
    if (hash && localTarget && localTarget.ids.size > 0 && !localTarget.ids.has(decodeURIComponent(hash))) {
      errors.push(`Broken fragment in "${rel}": ${value} (target has no id="${decodeURIComponent(hash)}")`);
    }
  }
}

if (errors.length > 0) {
  console.error(`Link & Privacy verification FAILED with ${errors.length} error(s):`);
  for (const error of errors) console.error(`  - ${error}`);
  process.exit(1);
}

console.log('Link & Privacy verification PASSED!');
console.log(`  - Scanned ${textFiles.length} textual files across dist/`);
console.log(`  - Verified links and fragments in ${htmlFiles.length} HTML files`);
console.log('  - No unapproved claim metrics, private notes, CV files, or forbidden contact details found');
