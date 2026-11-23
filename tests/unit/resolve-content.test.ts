import { describe, expect, it } from 'vitest';
import { experiences } from '../../src/data/experience';
import { focusLanes } from '../../src/data/focus-lanes';
import { skills } from '../../src/data/skills';
import { allProjects } from '../../src/data/projects';
import { toPublicCatalog, toPublicClaims } from '../../src/data/registry';
import { buildSkillEvidenceMaps, resolveExperienceProjects, resolveFocusLane } from '../../src/utils/resolve-content';

describe('content relationship resolvers', () => {
  it('preserves lane curation order while resolving only public records', () => {
    const lane = focusLanes.find((entry) => entry.id === 'protocols')!;
    const resolved = resolveFocusLane(lane, toPublicCatalog(), toPublicClaims(), experiences);

    expect(resolved.featuredProjects.map((project) => project.id)).toEqual(lane.featuredProjectIds);
    expect(resolved.recommendedProjects.map((project) => project.id)).toEqual(lane.recommendedProjectIds);
    expect(resolved.featuredClaims.map((claim) => claim.id)).toEqual(['dekant-instructions']);
    expect(resolved.highlightedExperiences.map((experience) => experience.id)).toEqual(lane.experienceHighlightIds);
    expect(resolved.featuredProjects.every((project) => project.ownership === undefined)).toBe(true);
  });

  it('builds ordered skill-to-project and reverse project-to-skill maps', () => {
    const maps = buildSkillEvidenceMaps(skills, toPublicCatalog(), experiences);
    const rust = skills.find((skill) => skill.id === 'rust')!;
    const projects = maps.projectsBySkill.get(rust.id)!;

    expect(projects.map((project) => project.id)).toEqual(rust.projectIds);
    expect(maps.skillsByProject.get('vela')).toContain(rust);
    expect(maps.skillsByProject.get('vela')?.every((skill) => skill.projectIds.includes('vela'))).toBe(true);
    expect(maps.experiencesBySkill.get(rust.id)?.map((experience) => experience.id)).toEqual(rust.experienceIds);
    expect(maps.skillsByExperience.get('freelance')?.every((skill) => skill.experienceIds.includes('freelance'))).toBe(true);
  });

  it('resolves experience project links in their curated order and ignores missing projections', () => {
    const list = resolveExperienceProjects(experiences, toPublicCatalog());
    const freelance = experiences.find((entry) => entry.id === 'freelance')!;
    const resolved = list.get(freelance.id)!;

    expect(resolved.map((project) => project.id)).toEqual(freelance.projectIds);
    expect(resolved.every((project) => allProjects.some((raw) => raw.id === project.id))).toBe(true);
  });
});
