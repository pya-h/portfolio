import { describe, it, expect } from 'vitest';
import {
  normalizeSearchString,
  filterProjects,
  defaultFilterCriteria,
} from '../../src/utils/catalog-filter';
import { allProjects } from '../../src/data/projects';
import { toPublicCatalog, toPublicClaims } from '../../src/data/registry';

describe('Catalog Filter & Normalization', () => {
  it('normalizes programming language and search punctuation', () => {
    expect(normalizeSearchString('C++')).toBe('cpp');
    expect(normalizeSearchString('C#')).toBe('csharp');
    expect(normalizeSearchString('.NET')).toBe('dotnet');
    expect(normalizeSearchString('Next.js')).toBe('nextjs');
    expect(normalizeSearchString('Sub-Bin Continuous')).toBe('subbincontinuous');
  });

  it('filters projects by text query', () => {
    const results = filterProjects(allProjects, {
      ...defaultFilterCriteria,
      query: 'Solana',
    });
    expect(results.length).toBeGreaterThan(0);
    expect(results.some((p) => p.id === 'pyron')).toBe(true);
    expect(results.some((p) => p.id === 'dekant-pm')).toBe(true);
  });

  it('filters projects by ecosystem', () => {
    const web3Projects = filterProjects(allProjects, {
      ...defaultFilterCriteria,
      ecosystem: 'web3',
    });
    expect(web3Projects.every((p) => p.ecosystem === 'web3')).toBe(true);
    expect(web3Projects.some((p) => p.id === 'pyron')).toBe(true);

    const systemsProjects = filterProjects(allProjects, {
      ...defaultFilterCriteria,
      ecosystem: 'systems-native',
    });
    expect(systemsProjects.every((p) => p.ecosystem === 'systems-native')).toBe(true);
    expect(systemsProjects.some((p) => p.id === 'vela')).toBe(true);
  });

  it('filters projects by macro lane', () => {
    const protocolProjects = filterProjects(allProjects, {
      ...defaultFilterCriteria,
      lane: 'protocols',
    });
    expect(
      protocolProjects.every(
        (p) => p.primaryLane === 'protocols' || p.secondaryLanes.includes('protocols')
      )
    ).toBe(true);
  });

  it('filters projects by scope tier', () => {
    const l4Projects = filterProjects(allProjects, {
      ...defaultFilterCriteria,
      scopeTier: 'L4',
    });
    expect(l4Projects.every((p) => p.scopeTier === 'L4')).toBe(true);
    expect(l4Projects.some((p) => p.id === 'pyron')).toBe(true);
    expect(l4Projects.some((p) => p.id === 'dekant-pm')).toBe(true);
    expect(l4Projects.some((p) => p.id === 'vela')).toBe(true);
  });

  it('filters projects by account provenance', () => {
    const pydeaProjects = filterProjects(allProjects, {
      ...defaultFilterCriteria,
      account: 'pydea-rs',
    });
    expect(pydeaProjects.every((p) => p.account === 'pydea-rs')).toBe(true);
    expect(pydeaProjects.some((p) => p.id === 'dekantpm')).toBe(true);
    expect(pydeaProjects.some((p) => p.id === 'bmmath')).toBe(true);
  });

  it('sorts projects by scope tier descending', () => {
    const sorted = filterProjects(allProjects, {
      ...defaultFilterCriteria,
      sort: 'scope-desc',
    });
    const tiers = sorted.map((p) => p.scopeTier);
    const weightMap: Record<string, number> = { L4: 4, L3: 3, L2: 2, L1: 1 };
    for (let i = 0; i < tiers.length - 1; i++) {
      expect(weightMap[tiers[i]]).toBeGreaterThanOrEqual(weightMap[tiers[i + 1]]);
    }
  });

  it('sorts projects alphabetically', () => {
    const sorted = filterProjects(allProjects, {
      ...defaultFilterCriteria,
      sort: 'alpha-asc',
    });
    for (let i = 0; i < sorted.length - 1; i++) {
      expect(sorted[i].title.localeCompare(sorted[i + 1].title)).toBeLessThanOrEqual(0);
    }
  });
});

describe('Registry Projections & Privacy Safeguards', () => {
  it('strips draft-private projects from public catalog', () => {
    const publicCatalog = toPublicCatalog();
    expect(publicCatalog.every((p) => p.visibility !== 'draft-private')).toBe(true);
  });

  it('only returns approved and public claims in public claims projection', () => {
    const publicClaims = toPublicClaims();
    expect(
      publicClaims.every(
        (c) => c.visibility === 'public' && c.approval === 'approved'
      )
    ).toBe(true);
  });
});
