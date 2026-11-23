import { describe, it, expect } from 'vitest';
import {
  normalizeSearchString,
  filterProjects,
  defaultFilterCriteria,
  parseCatalogParams,
  serializeCatalogParams,
  type CatalogFilterCriteria,
} from '../../src/utils/catalog-filter';
import { allProjects } from '../../src/data/projects';
import { toPublicCatalog, toPublicClaims } from '../../src/data/registry';
import { claims } from '../../src/data/claims';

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

    const protocolResults = filterProjects(allProjects, {
      ...defaultFilterCriteria,
      query: 'protocol',
    });
    expect(protocolResults.some((p) => p.id === 'pyron')).toBe(true);

    const mlResults = filterProjects(allProjects, {
      ...defaultFilterCriteria,
      lane: ['ml'],
    });
    expect(mlResults.some((p) => p.id === 'catmeifucan')).toBe(true);
    expect(mlResults.some((p) => p.id === 'whats-my-speed')).toBe(true);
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
      lane: ['protocols'],
    });
    expect(
      protocolProjects.every(
        (p) => p.primaryLane === 'protocols' || (p.secondaryLanes?.includes('protocols') ?? false)
      )
    ).toBe(true);
  });

  it('filters projects by scope tier', () => {
    const l4Projects = filterProjects(allProjects, {
      ...defaultFilterCriteria,
      scopeTier: ['L4'],
    });
    expect(l4Projects.every((p) => p.scopeTier === 'L4')).toBe(true);
    expect(l4Projects.some((p) => p.id === 'pyron')).toBe(true);
    expect(l4Projects.some((p) => p.id === 'dekant-pm')).toBe(true);
    expect(l4Projects.some((p) => p.id === 'vela')).toBe(true);
  });

  it('filters projects by account provenance', () => {
    const pydeaProjects = filterProjects(allProjects, {
      ...defaultFilterCriteria,
      account: ['pydea-rs'],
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
      expect(weightMap[tiers[i] ?? ''] ?? 0).toBeGreaterThanOrEqual(weightMap[tiers[i + 1] ?? ''] ?? 0);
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

  it('round-trips multi-select facets through URL parameters', () => {
    const criteria: CatalogFilterCriteria = {
      ...defaultFilterCriteria,
      query: 'fixed point',
      lane: ['protocols', 'systems'],
      scopeTier: ['L4', 'L3'],
      language: ['Rust', 'TypeScript'],
      stack: ['Solana SVM', 'Anchor'],
    };
    const parsed = parseCatalogParams(serializeCatalogParams(criteria, 'table'));
    expect(parsed.criteria).toEqual(criteria);
    expect(parsed.view).toBe('table');
  });

  it('combines facets with AND and selected values within a facet with OR', () => {
    const results = filterProjects(allProjects, {
      ...defaultFilterCriteria,
      lane: ['protocols', 'systems'],
      language: ['Rust'],
      stage: ['hackathon'],
    });
    expect(results.length).toBeGreaterThan(0);
    expect(results.every((project) => project.languages.includes('Rust'))).toBe(true);
    expect(results.every((project) => project.stage === 'hackathon')).toBe(true);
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

  it('keeps all unapproved project years, ownership details, counts, and claim values out of the catalog projection', () => {
    const catalog = toPublicCatalog();
    const publicJson = JSON.stringify(catalog);
    const pendingClaims = claims.filter((claim) => claim.approval !== 'approved' || claim.visibility !== 'public');
    const pendingIds = new Set(pendingClaims.map((claim) => claim.id));

    expect(catalog.every((project) => project.year === undefined)).toBe(true);
    expect(catalog.every((project) => project.ownership === undefined && project.teamContext === undefined)).toBe(true);
    expect(catalog.every((project) => project.testCount === undefined)).toBe(true);
    expect(catalog.every((project) => project.claimIds.every((id) => !pendingIds.has(id)))).toBe(true);
    for (const claim of pendingClaims) expect(publicJson).not.toContain(claim.metric);
  });

  it('removes unapproved metric claims and counts from the public catalog', () => {
    const catalog = toPublicCatalog();
    const pyron = catalog.find((project) => project.id === 'pyron');
    const dekant = catalog.find((project) => project.id === 'dekant-pm');
    expect(pyron?.metrics).toEqual([]);
    expect(pyron?.testCount).toBeUndefined();
    expect(pyron?.claimIds).toEqual([]);
    expect(pyron?.year).toBeUndefined();
    expect(pyron?.ownership).toBeUndefined();
    expect(pyron?.teamContext).toBeUndefined();
    expect(pyron?.hasTestSuite).toBe(false);
    expect(pyron?.primaryRepository).toBeNull();
    expect(pyron?.languages).toEqual(['Rust', 'TypeScript']);
    expect(pyron?.stack).toContain('Solana SVM');
    expect(pyron?.secondaryRepositories).toEqual([]);
    expect(pyron?.signalLayers).toEqual(['product']);
    expect(pyron?.evidenceTags).not.toContain('audit');
    expect(dekant?.metrics).toEqual([]);
    expect(dekant?.testCount).toBeUndefined();
    expect(catalog.every((project) => project.claimIds.every((id) => toPublicClaims().some((claim) => claim.id === id)))).toBe(true);
  });
});
