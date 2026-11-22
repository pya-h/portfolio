import { allProjects } from './projects';
import { claims } from './claims';
import { skills } from './skills';
import { experiences } from './experience';
import { focusLanes } from './focus-lanes';
import { profile } from './profile';
import type { Project, ClaimRecord, SkillRecord, FocusLane } from '../utils/schema';

// Maps for fast O(1) lookups
export const projectsById = new Map<string, Project>(
  allProjects.map((p) => [p.id, p])
);

export const projectsBySlug = new Map<string, Project>(
  allProjects.map((p) => [p.slug, p])
);

export const claimsById = new Map<string, ClaimRecord>(
  claims.map((c) => [c.id, c])
);

export const skillsById = new Map<string, SkillRecord>(
  skills.map((s) => [s.id, s])
);

export const focusLanesBySlug = new Map<string, FocusLane>(
  focusLanes.map((l) => [l.slug, l])
);

// Public data projections
export function toPublicCatalog(): Project[] {
  return allProjects.filter((p) => p.visibility !== 'draft-private');
}

export function toPublicClaims(): ClaimRecord[] {
  return claims.filter((c) => c.visibility === 'public' && c.approval === 'approved');
}

export function getFeaturedProjects(): Project[] {
  return toPublicCatalog()
    .filter((p) => p.featured)
    .sort((a, b) => (a.featuredOrder ?? 99) - (b.featuredOrder ?? 99));
}

export function getProjectsByLane(lane: 'protocols' | 'backend' | 'systems'): Project[] {
  return toPublicCatalog().filter(
    (p) => p.primaryLane === lane || p.secondaryLanes.includes(lane)
  );
}

export function getProjectBySlug(slug: string): Project | undefined {
  return projectsBySlug.get(slug);
}

export function getClaimsForProject(projectId: string): ClaimRecord[] {
  return toPublicClaims().filter((c) => c.projectIds.includes(projectId));
}

export function getSkillsForDomain(domain: SkillRecord['domain']): SkillRecord[] {
  return skills.filter((s) => s.domain === domain);
}

export { allProjects, claims, skills, experiences, focusLanes, profile };
