import type { ClaimRecord, Experience, FocusLane, Project, SkillRecord } from './schema';

function orderedMatches<T extends { id: string }>(ids: string[], records: T[]): T[] {
  const byId = new Map(records.map((record) => [record.id, record]));
  const seen = new Set<string>();
  return ids.flatMap((id) => {
    const record = byId.get(id);
    if (!record || seen.has(id)) return [];
    seen.add(id);
    return [record];
  });
}

export interface ResolvedFocusLane {
  featuredProjects: Project[];
  recommendedProjects: Project[];
  featuredClaims: ClaimRecord[];
  highlightedExperiences: Experience[];
}

/** Resolve a lane against caller-provided projections while retaining the lane's explicit order. */
export function resolveFocusLane(
  lane: FocusLane,
  projects: Project[],
  claims: ClaimRecord[],
  experiences: Experience[],
): ResolvedFocusLane {
  return {
    featuredProjects: orderedMatches(lane.featuredProjectIds, projects),
    recommendedProjects: orderedMatches(lane.recommendedProjectIds, projects),
    featuredClaims: orderedMatches(lane.featuredClaimIds, claims),
    highlightedExperiences: orderedMatches(lane.experienceHighlightIds, experiences),
  };
}

export interface SkillEvidenceMaps {
  projectsBySkill: Map<string, Project[]>;
  skillsByProject: Map<string, SkillRecord[]>;
  experiencesBySkill: Map<string, Experience[]>;
  skillsByExperience: Map<string, SkillRecord[]>;
}

/** Build both directions of the skill, project, and experience evidence relationships. */
export function buildSkillEvidenceMaps(
  skills: SkillRecord[],
  projects: Project[],
  experiences: Experience[],
): SkillEvidenceMaps {
  const projectMap = new Map(projects.map((project) => [project.id, project]));
  const experienceMap = new Map(experiences.map((experience) => [experience.id, experience]));
  const projectsBySkill = new Map<string, Project[]>();
  const skillsByProject = new Map<string, SkillRecord[]>();
  const experiencesBySkill = new Map<string, Experience[]>();
  const skillsByExperience = new Map<string, SkillRecord[]>();

  for (const skill of skills) {
    projectsBySkill.set(skill.id, orderedMatches(skill.projectIds, projects));
    experiencesBySkill.set(skill.id, orderedMatches(skill.experienceIds, experiences));
    for (const projectId of skill.projectIds) {
      const project = projectMap.get(projectId);
      if (!project) continue;
      const related = skillsByProject.get(projectId) ?? [];
      related.push(skill);
      skillsByProject.set(projectId, related);
    }
    for (const experienceId of skill.experienceIds) {
      if (!experienceMap.has(experienceId)) continue;
      const related = skillsByExperience.get(experienceId) ?? [];
      related.push(skill);
      skillsByExperience.set(experienceId, related);
    }
  }

  return { projectsBySkill, skillsByProject, experiencesBySkill, skillsByExperience };
}

/** Resolve experience-to-project links without changing canonical records. */
export function resolveExperienceProjects(
  experiences: Experience[],
  projects: Project[],
): Map<string, Project[]> {
  return new Map(experiences.map((experience) => [
    experience.id,
    orderedMatches(experience.projectIds, projects),
  ]));
}
