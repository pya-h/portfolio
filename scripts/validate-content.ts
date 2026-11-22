import { allProjects } from '../src/data/projects';
import { claims } from '../src/data/claims';
import { skills } from '../src/data/skills';
import { experiences } from '../src/data/experience';
import { focusLanes } from '../src/data/focus-lanes';
import { profile } from '../src/data/profile';

console.log('--- Starting Content Validation ---');

const errors: string[] = [];

// 1. Unique IDs & Slugs
const projectIds = new Set<string>();
const projectSlugs = new Set<string>();
for (const p of allProjects) {
  if (projectIds.has(p.id)) errors.push(`Duplicate project id: ${p.id}`);
  projectIds.add(p.id);
  if (projectSlugs.has(p.slug)) errors.push(`Duplicate project slug: ${p.slug}`);
  projectSlugs.add(p.slug);
}

const claimIds = new Set<string>();
for (const c of claims) {
  if (claimIds.has(c.id)) errors.push(`Duplicate claim id: ${c.id}`);
  claimIds.add(c.id);

  for (const pid of c.projectIds) {
    if (!projectIds.has(pid)) {
      errors.push(`Claim "${c.id}" references nonexistent project "${pid}"`);
    }
  }
}

// 2. Skills cross-references
for (const s of skills) {
  for (const pid of s.projectIds) {
    if (!projectIds.has(pid)) {
      errors.push(`Skill "${s.id}" references nonexistent project "${pid}"`);
    }
  }
}

// 3. Focus lanes cross-references
for (const lane of focusLanes) {
  for (const pid of lane.featuredProjectIds) {
    if (!projectIds.has(pid)) {
      errors.push(`Lane "${lane.id}" featuredProjectIds references nonexistent project "${pid}"`);
    }
  }
  for (const pid of lane.recommendedProjectIds) {
    if (!projectIds.has(pid)) {
      errors.push(`Lane "${lane.id}" recommendedProjectIds references nonexistent project "${pid}"`);
    }
  }
  for (const cid of lane.featuredClaimIds) {
    if (!claimIds.has(cid)) {
      errors.push(`Lane "${lane.id}" featuredClaimIds references nonexistent claim "${cid}"`);
    }
  }
}

// 4. Experience cross-references
for (const exp of experiences) {
  for (const pid of exp.projectIds) {
    if (!projectIds.has(pid)) {
      errors.push(`Experience "${exp.id}" references nonexistent project "${pid}"`);
    }
  }
  for (const cid of exp.claimIds) {
    if (!claimIds.has(cid)) {
      errors.push(`Experience "${exp.id}" references nonexistent claim "${cid}"`);
    }
  }
}

// 5. Privacy & forbidden terms audit
const forbiddenPatterns = [
  { pattern: /delopin/i, label: 'Forbidden company/domain "delopin"' },
  { pattern: /911\s*883\s*9554/, label: 'Forbidden private phone number' },
  { pattern: /\+98911/, label: 'Forbidden phone prefix' },
];

const serializableData = JSON.stringify({
  allProjects,
  claims,
  skills,
  experiences,
  focusLanes,
  profile,
});

for (const { pattern, label } of forbiddenPatterns) {
  if (pattern.test(serializableData)) {
    errors.push(`Privacy check failed: found ${label}`);
  }
}

// 6. External URLs protocol check
const urlRegex = /(https?:\/\/[^\s"',]+)/g;
const matches = serializableData.match(urlRegex) || [];
for (const url of matches) {
  if (url.startsWith('http://')) {
    errors.push(`Insecure HTTP URL found: ${url} (must use HTTPS)`);
  }
}

if (errors.length > 0) {
  console.error(`Validation FAILED with ${errors.length} error(s):`);
  for (const err of errors) {
    console.error(`  - ${err}`);
  }
  process.exit(1);
} else {
  console.log(`Validation PASSED!`);
  console.log(`  - Projects: ${allProjects.length}`);
  console.log(`  - Claims: ${claims.length}`);
  console.log(`  - Skills: ${skills.length}`);
  console.log(`  - Experiences: ${experiences.length}`);
  console.log(`  - Focus Lanes: ${focusLanes.length}`);
}
