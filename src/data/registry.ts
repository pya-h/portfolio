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
      if (isNdaSummary) {
        return {
          id: project.id,
          slug: project.slug,
          title: project.title,
          tagline: 'Public product link · details pending review',
          summary: 'Further project details are pending owner review.',
          primaryRepository: null,
          secondaryRepositories: [],
          liveUrl: project.liveUrl,
          languages: [],
          stack: [],
          signalLayers: [],
          evidenceTags: ['live-product'],
          visibility: project.visibility,
          sourceVisibility: project.sourceVisibility,
          metrics: [],
          claimIds: [],
          hasTestSuite: false,
          testCount: undefined,
          featured: false,
          featuredOrder: undefined,
        } satisfies PublicProject;
      }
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

/** Keep unreviewed employment details out of generated pages and client props. */
export function toPublicExperiences(): Experience[] {
  const publicRoles: Record<string, { id: string; role: string }> = {
    umbralabs: { id: 'experience-area-1', role: 'Protocol & Backend Engineering' },
    coyab: { id: 'experience-area-2', role: 'Blockchain & Backend Engineering' },
    freelance: { id: 'experience-area-3', role: 'Systems & Backend Projects' },
  };

  return experiences.map((experience) => ({
    ...experience,
    id: publicRoles[experience.id]?.id ?? 'experience-area',
    role: publicRoles[experience.id]?.role ?? 'Engineering Experience',
    company: 'Details pending owner review',
    employmentType: '',
    period: '',
    location: '',
    description: 'Dates, organization labels, role scope, and project attribution are pending owner review.',
    highlights: [],
    projectIds: [],
    claimIds: [],
    skills: [],
  }));
}

/** Remove private employment IDs while keeping public skill-to-area filters useful. */
export function toPublicSkills(): SkillRecord[] {
  const publicIds: Record<string, string> = {
    umbralabs: 'experience-area-1',
    coyab: 'experience-area-2',
    freelance: 'experience-area-3',
  };

  return skills.map((skill) => ({
    ...skill,
    experienceIds: skill.experienceIds
      .map((id) => publicIds[id])
      .filter((id): id is string => Boolean(id)),
  }));
}

export function getFeaturedProjects(): PublicProject[] {
  const orderById = new Map(
    allProjects.filter((project) => project.featured).map((project) => [project.id, project.featuredOrder ?? 99]),
  );
  return toPublicCatalog()
    .filter((project) => orderById.has(project.id))
    .sort((a, b) => (orderById.get(a.id) ?? 99) - (orderById.get(b.id) ?? 99));
}

export function getProjectsByLane(lane: 'protocols' | 'backend' | 'systems'): PublicProject[] {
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
