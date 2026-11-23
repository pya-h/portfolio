import { allProjects } from './projects';
import { claims } from './claims';
import { skills } from './skills';
import { experiences } from './experience';
import { focusLanes } from './focus-lanes';
import { profile } from './profile';
import type { Project, PublicProject, ClaimRecord, SkillRecord, FocusLane, Experience } from '../utils/schema';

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
export function toPublicCatalog(): PublicProject[] {
  const publicClaims = toPublicClaims();
  return allProjects
    .filter((project) => project.visibility !== 'draft-private')
    .map((project) => {
      const isNdaSummary = project.sourceVisibility === 'private-nda';
      const publicClaimIds = project.claimIds.filter((claimId) => publicClaims.some((claim) => claim.id === claimId));
      const {
        primaryLane,
        secondaryLanes,
        ecosystem,
        devAreas,
        stage,
        scopeTier,
        account,
        signalLayers,
        evidenceTags,
        caseStudySlug,
        ownership,
        teamContext,
        year,
        ...publicProject
      } = project;
      if (isNdaSummary) {
        return {
          ...publicProject,
          primaryRepository: null,
          secondaryRepositories: [],
          metrics: project.metrics.filter((metric) => !metric.claimId),
          claimIds: publicClaimIds,
          hasTestSuite: false,
          testCount: undefined,
          primaryLane,
          secondaryLanes,
          ecosystem,
          devAreas,
          stage,
          scopeTier,
          account,
          signalLayers,
          evidenceTags: evidenceTags.filter((tag) => tag === 'live-product' || tag === 'case-study'),
          caseStudySlug,
        } satisfies PublicProject;
      }
      return {
        ...publicProject,
        primaryRepository: project.primaryRepository?.isPrivate ? null : project.primaryRepository,
        secondaryRepositories: project.secondaryRepositories,
        languages: project.languages,
        stack: project.stack,
        signalLayers,
        evidenceTags,
        metrics: project.metrics.filter((metric) => !metric.claimId),
        claimIds: publicClaimIds,
        hasTestSuite: project.primaryRepository !== null && project.hasTestSuite,
        testCount: undefined,
        primaryLane,
        secondaryLanes,
        ecosystem,
        devAreas,
        stage,
        scopeTier,
        account,
        caseStudySlug,
      };
    });
}

export function toPublicClaims(): ClaimRecord[] {
  return claims.filter((c) => c.visibility === 'public' && c.approval === 'approved');
}

/** Return approved public career records while filtering out unapproved numeric claim references. */
export function toPublicExperiences(): Experience[] {
  const publicClaimIds = new Set(toPublicClaims().map((claim) => claim.id));
  return experiences.map((experience) => ({
    ...experience,
    claimIds: experience.claimIds.filter((claimId) => publicClaimIds.has(claimId)),
  }));
}

/** Keep public skill-to-experience evidence links intact. */
export function toPublicSkills(): SkillRecord[] {
  return skills.map((skill) => ({ ...skill }));
}

export function getFeaturedProjects(): PublicProject[] {
  const orderById = new Map(
    allProjects.filter((project) => project.featured).map((project) => [project.id, project.featuredOrder ?? 99]),
  );
  return toPublicCatalog()
    .filter((project) => orderById.has(project.id))
    .sort((a, b) => (orderById.get(a.id) ?? 99) - (orderById.get(b.id) ?? 99));
}

export function getProjectsByLane(lane: 'protocols' | 'backend' | 'systems' | 'ml'): PublicProject[] {
  return toPublicCatalog().filter(
    (project) => project.primaryLane === lane || project.secondaryLanes?.includes(lane)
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
