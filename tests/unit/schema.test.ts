import { describe, expect, it } from 'vitest';
import { allProjects } from '../../src/data/projects';
import { ProjectSchema, ClaimRecordSchema } from '../../src/utils/schema';
import { claims } from '../../src/data/claims';
import { toPublicCatalog, toPublicExperiences, toPublicSkills } from '../../src/data/registry';

describe('content schemas', () => {
  it('accepts the canonical project records and rejects invalid taxonomy values', () => {
    expect(ProjectSchema.safeParse(allProjects[0]).success).toBe(true);
    expect(ProjectSchema.safeParse({ ...allProjects[0], scopeTier: 'L5' }).success).toBe(false);
  });

  it('requires public claims to carry scope, period, and a dated review record', () => {
    const approved = claims.find((claim) => claim.approval === 'approved')!;
    expect(ClaimRecordSchema.safeParse(approved).success).toBe(true);
    expect(ClaimRecordSchema.safeParse({ ...approved, period: '' }).success).toBe(false);
    expect(ClaimRecordSchema.safeParse({ ...approved, reviewedAt: 'today' }).success).toBe(false);
  });

  it('keeps unreviewed employment dates, titles, and project attribution out of public experience data', () => {
    const publicExperiences = toPublicExperiences();

    expect(publicExperiences).toHaveLength(3);
    expect(publicExperiences.map(({ id }) => id)).toEqual([
      'experience-area-1',
      'experience-area-2',
      'experience-area-3',
    ]);
    for (const experience of publicExperiences) {
      expect(experience.period).toBe('');
      expect(experience.company).toBe('Details pending owner review');
      expect(experience.location).toBe('');
      expect(experience.employmentType).toBe('');
      expect(experience.highlights).toEqual([]);
      expect(experience.projectIds).toEqual([]);
      expect(experience.claimIds).toEqual([]);
      expect(experience.skills).toEqual([]);
    }
    expect(publicExperiences.map(({ role }) => role)).not.toContain('Senior Protocol & Backend Engineer (Progressed from Part-time to Full-time)');

    const publicExperienceIds = toPublicSkills().flatMap(({ experienceIds }) => experienceIds);
    expect(publicExperienceIds).not.toContain('umbralabs');
    expect(publicExperienceIds).not.toContain('coyab');
    expect(publicExperienceIds).not.toContain('freelance');
  });

  it('keeps Pyron public data at a neutral product-reference level', () => {
    const pyron = toPublicCatalog().find((project) => project.id === 'pyron')!;

    expect(pyron.tagline).toMatch(/pending owner review/i);
    expect(pyron.summary).toMatch(/pending owner review/i);
    expect(pyron.languages).toEqual([]);
    expect(pyron.stack).toEqual([]);
    expect(pyron.secondaryRepositories).toEqual([]);
    expect(pyron.ownership).toBeUndefined();
    expect(pyron.teamContext).toBeUndefined();
    expect(pyron.metrics).toEqual([]);
    expect(pyron.claimIds).toEqual([]);
  });
});
