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

  it('exposes verified employment roles and companies while filtering out unapproved claim IDs', () => {
    const publicExperiences = toPublicExperiences();

    expect(publicExperiences).toHaveLength(3);
    expect(publicExperiences.map(({ id }) => id)).toEqual([
      'umbralabs',
      'coyab',
      'freelance',
    ]);
    expect(publicExperiences[0].company).toBe('UmbraLabs');
    expect(publicExperiences[1].company).toBe('CoinIran (Coyab)');
    expect(publicExperiences[2].company).toBe('Freelance & Independent Engineering');
    for (const experience of publicExperiences) {
      expect(experience.period.length).toBeGreaterThan(0);
      expect(experience.highlights.length).toBeGreaterThan(0);
    }

    const publicExperienceIds = toPublicSkills().flatMap(({ experienceIds }) => experienceIds);
    expect(publicExperienceIds).toContain('umbralabs');
    expect(publicExperienceIds).toContain('coyab');
    expect(publicExperienceIds).toContain('freelance');
  });

  it('keeps Pyron source private under NDA while surfacing approved product link and public tech stack', () => {
    const pyron = toPublicCatalog().find((project) => project.id === 'pyron')!;

    expect(pyron.liveUrl).toBe('https://pyron.fi');
    expect(pyron.primaryRepository).toBeNull();
    expect(pyron.languages).toEqual(['Rust', 'TypeScript']);
    expect(pyron.stack).toContain('Solana SVM');
    expect(pyron.secondaryRepositories).toEqual([]);
    expect(pyron.ownership).toBeUndefined();
    expect(pyron.teamContext).toBeUndefined();
    expect(pyron.metrics).toEqual([]);
    expect(pyron.claimIds).toEqual([]);
  });
});
