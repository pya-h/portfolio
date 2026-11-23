import fs from 'node:fs';
import path from 'node:path';

const DIST_DIR = path.resolve('dist');
const SITE_ORIGIN = process.env.SITE_URL || 'https://pya-h.github.io';
const TEXT_EXTENSIONS = new Set(['.html', '.xml', '.json', '.webmanifest']);
const LINK_ATTRIBUTE = /\b(?:href|src|poster|action)\s*=\s*(["'])(.*?)\1/g;
const URL_PATTERN = /^https:\/\//i;
const REQUEST_TIMEOUT_MS = 8_000;
const CONCURRENCY = 5;

if (!fs.existsSync(DIST_DIR)) {
  console.error(`dist/ not found. Run the static build before checking external links.`);
  process.exit(1);
}

function walk(dir: string): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const fullPath = path.join(dir, entry.name);
    return entry.isDirectory() ? walk(fullPath) : [fullPath];
  });
}

const urls = new Set<string>();
for (const file of walk(DIST_DIR).filter((entry) => TEXT_EXTENSIONS.has(path.extname(entry)))) {
  const html = fs.readFileSync(file, 'utf8');
  let match: RegExpExecArray | null;
  while ((match = LINK_ATTRIBUTE.exec(html)) !== null) {
    const value = match[2].trim().replace(/[),.;]+$/, '');
    if (!URL_PATTERN.test(value)) continue;
    try {
      const url = new URL(value);
      if (url.protocol === 'https:' && url.origin !== SITE_ORIGIN) urls.add(url.href);
    } catch {
      console.warn(`Skipping malformed external URL in ${path.relative(DIST_DIR, file)}: ${value}`);
    }
  }
}

const queue = [...urls];
const failures: { url: string; message: string }[] = [];
let checked = 0;

async function check(url: string): Promise<void> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    let response = await fetch(url, {
      method: 'HEAD',
      redirect: 'follow',
      signal: controller.signal,
      headers: { 'user-agent': 'Portfolio-link-check/1.0' },
    });
    if ([403, 405, 501].includes(response.status)) {
      response = await fetch(url, {
        method: 'GET',
        redirect: 'follow',
        signal: controller.signal,
        headers: { Range: 'bytes=0-0', 'user-agent': 'Portfolio-link-check/1.0' },
      });
    }
    if (!response.ok) failures.push({ url, message: `HTTP ${response.status}` });
    checked += 1;
    if (checked % 10 === 0 || checked === urls.size) console.log(`Checked ${checked}/${urls.size} links`);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    failures.push({ url, message: message.includes('aborted') ? 'request timed out' : message });
    checked += 1;
    if (checked % 10 === 0 || checked === urls.size) console.log(`Checked ${checked}/${urls.size} links`);
  } finally {
    clearTimeout(timeout);
  }
}

await Promise.all(Array.from({ length: Math.min(CONCURRENCY, queue.length) }, async () => {
  while (queue.length > 0) {
    const url = queue.shift();
    if (url) await check(url);
  }
}));

if (failures.length > 0) {
  console.error(`External link check found ${failures.length} unreachable or unverified link(s):`);
  for (const failure of failures) console.error(`  - ${failure.url}: ${failure.message}`);
  process.exit(1);
}

console.log(`External link check passed: ${urls.size} unique HTTPS links responded successfully.`);
