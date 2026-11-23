import fs from 'node:fs';
import path from 'node:path';
import { allProjects } from '../src/data/projects';
import { claims } from '../src/data/claims';
import { skills } from '../src/data/skills';
import { experiences } from '../src/data/experience';
import { focusLanes } from '../src/data/focus-lanes';
import { profile } from '../src/data/profile';
import { toPublicCatalog, toPublicClaims } from '../src/data/registry';

console.log('--- Starting Content Validation ---');

const errors: string[] = [];
function assertUniqueIds(label: string, records: { id: string }[]): Set<string> {
  const ids = new Set<string>();
  for (const record of records) {
    if (ids.has(record.id)) errors.push(`Duplicate ${label} id: ${record.id}`);
    ids.add(record.id);
  }
  return ids;
}

const projectIds = new Set<string>();
const projectSlugs = new Set<string>();
for (const project of allProjects) {
  if (projectIds.has(project.id)) errors.push(`Duplicate project id: ${project.id}`);
  projectIds.add(project.id);
  if (projectSlugs.has(project.slug)) errors.push(`Duplicate project slug: ${project.slug}`);
  projectSlugs.add(project.slug);
}

const claimIds = new Set<string>();
for (const claim of claims) {
  if (claimIds.has(claim.id)) errors.push(`Duplicate claim id: ${claim.id}`);
  claimIds.add(claim.id);
  for (const projectId of claim.projectIds) {
    if (!projectIds.has(projectId)) errors.push(`Claim "${claim.id}" references nonexistent project "${projectId}"`);
  }
  if (claim.approval === 'approved' && claim.visibility === 'public') {
    if (!claim.scope.trim() || !claim.period.trim()) errors.push(`Public claim "${claim.id}" is missing scope or period.`);
    if (!claim.sourceUrl) errors.push(`Public claim "${claim.id}" is missing a source URL.`);
    if (claim.sourceType !== 'public-artifact' && claim.sourceType !== 'employer-approved') {
      errors.push(`Public claim "${claim.id}" must use a public artifact or employer-approved source.`);
    }
  }
}
assertUniqueIds('skill', skills);
const experienceIds = assertUniqueIds('experience', experiences);
assertUniqueIds('focus lane', focusLanes);

for (const project of allProjects) {
  for (const claimId of project.claimIds) {
    if (!claimIds.has(claimId)) errors.push(`Project "${project.id}" references nonexistent claim "${claimId}"`);
  }
  for (const metric of project.metrics) {
    if (metric.claimId && !claimIds.has(metric.claimId)) {
      errors.push(`Project "${project.id}" metric "${metric.label}" references nonexistent claim "${metric.claimId}"`);
    }
    if (metric.claimId && !project.claimIds.includes(metric.claimId)) {
      errors.push(`Project "${project.id}" metric claim "${metric.claimId}" is missing from claimIds.`);
    }
    const needsClaim = /(?:\$\s?\d|\b\d[\d,.]*\s?(?:%|ms\b|s\b|kb\b|mb\b|gb\b|tests?\b|assertions?\b|instructions?\b|bins?\b|wallets?\b|users?\b|queries\b|projects?\b)|\btop\s+\d+|sub[- ]millisecond)/i.test(metric.value);
    if (needsClaim && !metric.claimId) {
      errors.push(`Project "${project.id}" measurable metric "${metric.label}" needs a ClaimRecord.`);
    }
  }
  if (project.testCount !== undefined) {
    const hasTestClaim = project.claimIds.some((claimId) => {
      const claim = claims.find((entry) => entry.id === claimId);
      return claim?.projectIds.includes(project.id) && /test/i.test(`${claim.shortLabel} ${claim.metric}`);
    });
    if (!hasTestClaim) errors.push(`Project "${project.id}" has a testCount without a corresponding test ClaimRecord.`);
  }
}

const publicClaims = toPublicClaims();
const publicClaimIds = new Set(publicClaims.map((claim) => claim.id));
for (const claim of publicClaims) {
  if (claim.approval !== 'approved' || claim.visibility !== 'public') {
    errors.push(`Unapproved claim "${claim.id}" is present in the public claims projection.`);
  }
}
for (const project of toPublicCatalog()) {
  if (project.visibility === 'draft-private') errors.push(`Draft project "${project.id}" is present in the public catalog.`);
  if (project.year !== undefined) errors.push(`Unreviewed project year leaked from "${project.id}".`);
  if (project.ownership || project.teamContext) errors.push(`Unreviewed project ownership wording leaked from "${project.id}".`);
  if (project.testCount !== undefined) errors.push(`Unreviewed project test count leaked from "${project.id}".`);
  if (project.claimIds.some((id) => !publicClaimIds.has(id))) errors.push(`Unapproved claim reference leaked from "${project.id}".`);
  if (project.metrics.some((metric) => metric.claimId)) errors.push(`Claim metric leaked from public catalog project "${project.id}".`);
  if (project.primaryRepository?.isPrivate) errors.push(`Private repository leaked from public project "${project.id}".`);
  if (project.sourceVisibility === 'private-nda') {
    const restrictedFields = [
      'primaryLane', 'secondaryLanes', 'ecosystem', 'devAreas', 'stage', 'scopeTier', 'account',
      'caseStudySlug', 'year', 'ownership', 'teamContext',
    ] as const;
    if (restrictedFields.some((field) => project[field] !== undefined)) {
      errors.push(`NDA-summary project "${project.id}" exposes restricted classification or ownership metadata.`);
    }
    if (project.title !== 'Pyron Protocol' || project.tagline !== 'Public product link · details pending review' ||
      project.summary !== 'Further project details are pending owner review.') {
      errors.push(`NDA-summary project "${project.id}" contains non-approved public copy.`);
    }
    if (project.primaryRepository || project.languages.length || project.stack.length || project.secondaryRepositories.length) {
      errors.push(`NDA-summary project "${project.id}" exposes implementation details in the public projection.`);
    }
    if ((project.signalLayers?.length ?? 0) || project.metrics.length || project.claimIds.length || project.hasTestSuite) {
      errors.push(`NDA-summary project "${project.id}" exposes unreviewed evidence in the public projection.`);
    }
    if (project.featured || project.featuredOrder !== undefined) {
      errors.push(`NDA-summary project "${project.id}" exposes internal catalog ranking metadata.`);
    }
    if (project.liveUrl !== 'https://pyron.fi') {
      errors.push(`NDA-summary project "${project.id}" is missing its approved public product link.`);
    }
  }
}

for (const skill of skills) {
  for (const projectId of skill.projectIds) {
    if (!projectIds.has(projectId)) errors.push(`Skill "${skill.id}" references nonexistent project "${projectId}"`);
  }
  for (const experienceId of skill.experienceIds) {
    if (!experienceIds.has(experienceId)) errors.push(`Skill "${skill.id}" references nonexistent experience "${experienceId}"`);
  }
}

for (const lane of focusLanes) {
  for (const projectId of [...lane.featuredProjectIds, ...lane.recommendedProjectIds]) {
    if (!projectIds.has(projectId)) errors.push(`Lane "${lane.id}" references nonexistent project "${projectId}"`);
  }
  for (const claimId of lane.featuredClaimIds) {
    if (!claimIds.has(claimId)) errors.push(`Lane "${lane.id}" references nonexistent claim "${claimId}"`);
  }
}

for (const experience of experiences) {
  for (const projectId of experience.projectIds) {
    if (!projectIds.has(projectId)) errors.push(`Experience "${experience.id}" references nonexistent project "${projectId}"`);
  }
  for (const claimId of experience.claimIds) {
    if (!claimIds.has(claimId)) errors.push(`Experience "${experience.id}" references nonexistent claim "${claimId}"`);
  }
}

const forbiddenPatterns = [
  { pattern: /delopin/i, label: 'Forbidden company/domain "delopin"' },
  { pattern: /911\s*883\s*9554/, label: 'Forbidden private phone number' },
  { pattern: /\+98911/, label: 'Forbidden phone prefix' },
];
const sourceData = JSON.stringify({ allProjects, claims, skills, experiences, focusLanes, profile });
for (const { pattern, label } of forbiddenPatterns) {
  if (pattern.test(sourceData)) errors.push(`Privacy check failed: found ${label}`);
}

const caseStudyDir = path.resolve('src/content/case-studies');
const caseStudyFiles = fs.readdirSync(caseStudyDir).filter((name) => /\.(md|mdx)$/.test(name));
const caseStudyIds = new Set(caseStudyFiles.map((name) => name.replace(/\.(md|mdx)$/, '')));
const caseStudyProjectIds = new Set<string>();
const architectureSource = fs.readFileSync(path.resolve('src/components/astro/ArchitectureFigure.astro'), 'utf8');
const availableDiagrams = new Set([...architectureSource.matchAll(/diagram\s*===\s*['"]([^'"]+)['"]/g)].map((match) => match[1]));
const allSourceTexts = [sourceData];
const sourceFiles = fs.readdirSync(path.resolve('src'), { recursive: true, withFileTypes: true });
for (const entry of sourceFiles) {
  if (!entry.isFile() || !/\.(ts|tsx|astro|md|mdx)$/.test(entry.name)) continue;
  const sourcePath = path.join(entry.parentPath, entry.name);
  const text = fs.readFileSync(sourcePath, 'utf8');
  if (/(?:from\s*|import\s*\()\s*['"][^'"]*private-notes/i.test(text)) {
    errors.push(`Source file "${path.relative(process.cwd(), sourcePath)}" imports from src/private-notes/.`);
  }
  allSourceTexts.push(text);
}
for (const project of allProjects) {
  if (project.caseStudySlug && !caseStudyIds.has(project.caseStudySlug)) {
    errors.push(`Project "${project.id}" references missing case-study file "${project.caseStudySlug}".`);
  }
}
for (const name of caseStudyFiles) {
  const content = fs.readFileSync(path.join(caseStudyDir, name), 'utf8');
  const slug = name.replace(/\.(md|mdx)$/, '');
  const projectId = content.match(/^projectId:\s*["']?([^\s"']+)/m)?.[1];
  if (!projectId || !projectIds.has(projectId)) errors.push(`Case study "${name}" has an unknown or missing projectId.`);
  if (projectId) {
    if (caseStudyProjectIds.has(projectId)) errors.push(`More than one case study references project "${projectId}".`);
    caseStudyProjectIds.add(projectId);
    const project = allProjects.find((entry) => entry.id === projectId);
    if (project?.caseStudySlug !== slug) errors.push(`Case study "${name}" does not match project "${projectId}" caseStudySlug.`);
  }
  const narrativeBlock = content.match(/^narrativeSections:\s*\n((?:\s+-[^\n]*\n?)*)/m)?.[1] ?? '';
  const narrativeSections = [...narrativeBlock.matchAll(/^\s+-\s*([^\s#]+)\s*$/gm)].map((match) => match[1]);
  const supportedNarrativeSections = new Set(['story', 'challenges']);
  for (const section of narrativeSections) {
    if (!supportedNarrativeSections.has(section)) errors.push(`Case study "${name}" declares unsupported narrative section "${section}".`);
  }
  if (new Set(narrativeSections).size !== narrativeSections.length) {
    errors.push(`Case study "${name}" declares a duplicate narrative section.`);
  }
  const narrativeOrder = [
    'glance',
    'why',
    'contribution',
    'system-shape',
    ...(narrativeSections.includes('story') ? ['story'] : []),
    'decisions',
    ...(narrativeSections.includes('challenges') ? ['challenges'] : []),
    'verification',
    'outcome',
    'reflection',
    'explore',
  ];
  for (const section of ['story', 'challenges']) {
    const declared = narrativeSections.includes(section);
    const present = new RegExp(`<h2[^>]+id=["']${section}["']`, 'i').test(content);
    if (declared !== present) errors.push(`Case study "${name}" must declare and render optional section "${section}" together.`);
  }
  const sectionPositions = narrativeOrder.map((section) => {
    const position = content.search(new RegExp(`<h2[^>]+id=["']${section}["']`, 'i'));
    if (position < 0) {
      errors.push(`Case study "${name}" is missing section "${section}".`);
    }
    return position;
  });
  if (sectionPositions.every((position) => position >= 0) && sectionPositions.some((position, index) => index > 0 && position <= sectionPositions[index - 1])) {
    errors.push(`Case study "${name}" sections are not in the required narrative order.`);
  }
  if (/^year\s*:/m.test(content)) errors.push(`Case study "${name}" exposes an unreviewed project year.`);
  const featuredMetrics = content.match(/^featuredMetrics\s*:/m);
  if (featuredMetrics) errors.push(`Case study "${name}" has inline featuredMetrics; publish reviewed claims from the ClaimRecord projection instead.`);
  const diagrams = [...content.matchAll(/<ArchitectureFigure\s+[^>]*diagram=["']([^"']+)["']/g)].map((match) => match[1]);
  for (const diagram of diagrams) {
    if (!availableDiagrams.has(diagram)) errors.push(`Case study "${name}" references missing architecture diagram "${diagram}".`);
  }
  if (slug !== 'pyron' && diagrams.length === 0) errors.push(`Case study "${name}" is missing its architecture figure.`);
}

const urlRegex = /https?:\/\/[^\s"'<>)}\]]+/g;
const checkedUrls = new Set<string>();
for (const text of allSourceTexts) {
  for (const rawUrl of text.match(urlRegex) ?? []) {
    const url = rawUrl.replace(/[.,;!?]+$/, '');
    if (url === 'http://www.w3.org/2000/svg') continue;
    if (checkedUrls.has(url)) continue;
    checkedUrls.add(url);
    try {
      const parsed = new URL(url);
      if (parsed.protocol !== 'https:' || !parsed.hostname) errors.push(`Insecure or invalid URL found: ${url} (must be a valid HTTPS URL).`);
    } catch {
      errors.push(`Invalid URL found: ${url}.`);
    }
  }
}

if (errors.length > 0) {
  console.error(`Validation FAILED with ${errors.length} error(s):`);
  for (const error of errors) console.error(`  - ${error}`);
  process.exit(1);
}

console.log('Validation PASSED!');
console.log(`  - Projects: ${allProjects.length}`);
console.log(`  - Claims: ${claims.length} (${publicClaims.length} approved and public)`);
console.log(`  - Skills: ${skills.length}`);
console.log(`  - Experiences: ${experiences.length}`);
console.log(`  - Case studies: ${caseStudyFiles.length}`);
