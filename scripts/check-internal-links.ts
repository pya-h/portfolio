import fs from 'node:fs';
import path from 'node:path';

const DIST_DIR = path.resolve('dist');

console.log('--- Starting Internal Link & Privacy Verification on dist/ ---');

if (!fs.existsSync(DIST_DIR)) {
  console.error(`Dist directory not found: ${DIST_DIR}. Run build first.`);
  process.exit(1);
}

const errors: string[] = [];

// Recursive file scanner
function getAllFiles(dir: string, extFilter?: string[]): string[] {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const files: string[] = [];
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...getAllFiles(fullPath, extFilter));
    } else {
      if (!extFilter || extFilter.some((ext) => entry.name.endsWith(ext))) {
        files.push(fullPath);
      }
    }
  }
  return files;
}

const htmlFiles = getAllFiles(DIST_DIR, ['.html']);
const jsonFiles = getAllFiles(DIST_DIR, ['.json']);
const allPublicFiles = [...htmlFiles, ...jsonFiles];

console.log(`Scanning ${allPublicFiles.length} files in dist/ for privacy leaks...`);

// 1. Privacy Leak Checks
const forbiddenPatterns = [
  { pattern: /delopin/i, label: 'Forbidden company/domain "delopin"' },
  { pattern: /911\s*883\s*9554/, label: 'Forbidden private phone number' },
  { pattern: /\+98911/, label: 'Forbidden phone prefix' },
  { pattern: /\.stuff\//, label: 'Internal planning path leaked' },
];

for (const filePath of allPublicFiles) {
  const content = fs.readFileSync(filePath, 'utf-8');
  const relPath = path.relative(DIST_DIR, filePath);

  for (const { pattern, label } of forbiddenPatterns) {
    if (pattern.test(content)) {
      errors.push(`Privacy leak in "${relPath}": found ${label}`);
    }
  }
}

// 2. Internal Link Integrity
console.log(`Scanning internal links across ${htmlFiles.length} HTML files...`);

const hrefRegex = /href=["']([^"']+)["']/g;

for (const filePath of htmlFiles) {
  const content = fs.readFileSync(filePath, 'utf-8');
  const relPath = path.relative(DIST_DIR, filePath);

  let match: RegExpExecArray | null;
  while ((match = hrefRegex.exec(content)) !== null) {
    const href = match[1];

    // Skip external, anchors, mailto, tel, javascript
    if (
      href.startsWith('http://') ||
      href.startsWith('https://') ||
      href.startsWith('mailto:') ||
      href.startsWith('tel:') ||
      href.startsWith('javascript:') ||
      href.startsWith('#')
    ) {
      continue;
    }

    // Clean query params & hash
    const cleanHref = href.split('?')[0].split('#')[0];
    if (!cleanHref || cleanHref === '') continue;

    // Resolve target path in dist
    let targetPath: string;
    if (cleanHref.startsWith('/')) {
      targetPath = path.join(DIST_DIR, cleanHref);
    } else {
      targetPath = path.resolve(path.dirname(filePath), cleanHref);
    }

    // Target could be an exact file, a directory with index.html, or .html appended
    const exists =
      fs.existsSync(targetPath) ||
      fs.existsSync(path.join(targetPath, 'index.html')) ||
      fs.existsSync(`${targetPath}.html`);

    if (!exists) {
      errors.push(`Broken link in "${relPath}": href="${href}" -> target not found`);
    }
  }
}

if (errors.length > 0) {
  console.error(`Link & Privacy verification FAILED with ${errors.length} error(s):`);
  for (const err of errors) {
    console.error(`  - ${err}`);
  }
  process.exit(1);
} else {
  console.log(`Link & Privacy verification PASSED!`);
  console.log(`  - 0 privacy leaks detected`);
  console.log(`  - All internal links resolved cleanly`);
}
