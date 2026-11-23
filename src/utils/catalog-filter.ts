import type {
  DevArea,
  Ecosystem,
  EvidenceTag,
  MacroLane,
  Project,
  PublicProject,
  ProjectStage,
  ScopeTier,
} from './schema';

export type CatalogSort = 'curated' | 'scope-desc' | 'alpha-asc';
export type CatalogView = 'grouped' | 'table';

export interface CatalogFilterCriteria {
  query: string;
  ecosystem: 'all' | Ecosystem;
  lane: MacroLane[];
  devArea: DevArea[];
  scopeTier: ScopeTier[];
  account: Project['account'][];
  evidence: EvidenceTag[];
  language: string[];
  stack: string[];
  stage: ProjectStage[];
  sort: CatalogSort;
}

export const defaultFilterCriteria: CatalogFilterCriteria = {
  query: '',
  ecosystem: 'all',
  lane: [],
  devArea: [],
  scopeTier: [],
  account: [],
  evidence: [],
  language: [],
  stack: [],
  stage: [],
  sort: 'curated',
};

const allowed = {
  ecosystem: ['web3', 'web2', 'systems-native'],
  lane: ['protocols', 'backend', 'systems'],
  devArea: [
    'blockchain-defi',
    'amm-quant-math',
    'backend-data',
    'systems-compilers',
    'fullstack-web',
    'bots-automation',
    'applied-ml-data',
    'devops-testing',
    'desktop-mobile-lowlevel',
  ],
  scopeTier: ['L4', 'L3', 'L2', 'L1'],
  account: ['pya-h', 'pydea-rs', 'pa-ya', 'commercial'],
  evidence: ['case-study', 'live-product', 'test-suite', 'benchmark', 'diagram', 'paper', 'audit'],
  stage: [
    'production',
    'company-team',
    'client-freelance',
    'hackathon',
    'open-source',
    'research-simulation',
    'prototype',
    'archived',
  ],
  sort: ['curated', 'scope-desc', 'alpha-asc'],
  view: ['grouped', 'table'],
} as const;

function readList<T extends string>(params: URLSearchParams, key: string, options: readonly T[]): T[] {
  const values = params.getAll(key).flatMap((value) => value.split(','));
  return [...new Set(values.filter((value): value is T => options.includes(value as T)))];
}

export function parseCatalogParams(params: URLSearchParams): {
  criteria: CatalogFilterCriteria;
  view: CatalogView;
} {
  const ecosystem = params.get('eco');
  const sort = params.get('sort');
  const view = params.get('view');

  return {
    criteria: {
      ...defaultFilterCriteria,
      query: params.get('q') ?? '',
      ecosystem: allowed.ecosystem.includes(ecosystem as (typeof allowed.ecosystem)[number])
        ? ecosystem as Ecosystem
        : 'all',
      lane: readList(params, 'lane', allowed.lane),
      devArea: readList(params, 'area', allowed.devArea),
      scopeTier: readList(params, 'scope', allowed.scopeTier),
      account: readList(params, 'account', allowed.account),
      evidence: readList(params, 'evidence', allowed.evidence),
      language: [...new Set(params.getAll('lang').flatMap((value) => value.split(',')).filter(Boolean))],
      stack: [...new Set(params.getAll('stack').flatMap((value) => value.split(',')).filter(Boolean))],
      stage: readList(params, 'stage', allowed.stage),
      sort: allowed.sort.includes(sort as CatalogSort) ? sort as CatalogSort : 'curated',
    },
    view: allowed.view.includes(view as CatalogView) ? view as CatalogView : 'grouped',
  };
}

export function serializeCatalogParams(
  criteria: CatalogFilterCriteria,
  view: CatalogView,
): URLSearchParams {
  const params = new URLSearchParams();
  if (criteria.query) params.set('q', criteria.query);
  if (criteria.ecosystem !== 'all') params.set('eco', criteria.ecosystem);
  if (criteria.lane.length) params.set('lane', criteria.lane.join(','));
  if (criteria.devArea.length) params.set('area', criteria.devArea.join(','));
  if (criteria.scopeTier.length) params.set('scope', criteria.scopeTier.join(','));
  if (criteria.account.length) params.set('account', criteria.account.join(','));
  if (criteria.evidence.length) params.set('evidence', criteria.evidence.join(','));
  if (criteria.language.length) params.set('lang', criteria.language.join(','));
  if (criteria.stack.length) params.set('stack', criteria.stack.join(','));
  if (criteria.stage.length) params.set('stage', criteria.stage.join(','));
  if (criteria.sort !== 'curated') params.set('sort', criteria.sort);
  if (view !== 'grouped') params.set('view', view);
  return params;
}

export function normalizeSearchString(value: string): string {
  return value
    .toLowerCase()
    .replace(/c\+\+/g, 'cpp')
    .replace(/c#/g, 'csharp')
    .replace(/\.net/g, 'dotnet')
    .replace(/[^a-z0-9]/g, '');
}

function matchesAny<T>(selected: T[], values: T[]): boolean {
  return selected.length === 0 || selected.some((value) => values.includes(value));
}

export function filterProjects(
  projects: PublicProject[],
  criteria: CatalogFilterCriteria,
): PublicProject[] {
  const normalizedQuery = normalizeSearchString(criteria.query);
  const filtered = projects.filter((project) => {
    const isNdaSummary = project.sourceVisibility === 'private-nda';
    if (normalizedQuery) {
      const corpus = [
        project.title,
        project.tagline,
        project.summary,
        ...(isNdaSummary ? [] : [project.account, project.stage, project.scopeTier]),
        ...project.languages,
        ...project.stack,
        ...(!isNdaSummary ? project.devAreas ?? [] : []),
        ...(project.signalLayers ?? []),
      ].join(' ');
      if (!normalizeSearchString(corpus).includes(normalizedQuery)) return false;
    }

    if (isNdaSummary) {
      return criteria.ecosystem === 'all' &&
        criteria.lane.length === 0 &&
        criteria.devArea.length === 0 &&
        criteria.scopeTier.length === 0 &&
        criteria.account.length === 0 &&
        criteria.evidence.length === 0 &&
        criteria.language.length === 0 &&
        criteria.stack.length === 0 &&
        criteria.stage.length === 0;
    }

    if (criteria.ecosystem !== 'all' && project.ecosystem !== criteria.ecosystem) return false;
    if (!matchesAny(criteria.lane, [project.primaryLane, ...(project.secondaryLanes ?? [])].filter((value): value is MacroLane => Boolean(value)))) return false;
    if (!matchesAny(criteria.devArea, project.devAreas ?? [])) return false;
    if (!matchesAny(criteria.scopeTier, [project.scopeTier].filter((value): value is ScopeTier => Boolean(value)))) return false;
    if (!matchesAny(criteria.account, [project.account].filter((value): value is Project['account'] => Boolean(value)))) return false;
    if (!matchesAny(criteria.evidence, project.evidenceTags ?? [])) return false;
    if (!matchesAny(criteria.language.map((value) => value.toLowerCase()), project.languages.map((value) => value.toLowerCase()))) return false;
    if (!matchesAny(criteria.stack.map((value) => value.toLowerCase()), project.stack.map((value) => value.toLowerCase()))) return false;
    if (!matchesAny(criteria.stage, [project.stage].filter((value): value is ProjectStage => Boolean(value)))) return false;
    return true;
  });

  const scopeWeights: Record<ScopeTier, number> = { L4: 4, L3: 3, L2: 2, L1: 1 };
  const scopeWeight = (project: PublicProject) => project.scopeTier ? scopeWeights[project.scopeTier] : 0;
  return filtered.sort((a, b) => {
    switch (criteria.sort) {
      case 'curated':
        if (a.featured !== b.featured) return a.featured ? -1 : 1;
        if (a.featured && b.featured) {
          return (a.featuredOrder ?? 99) - (b.featuredOrder ?? 99);
        }
        return scopeWeight(b) - scopeWeight(a) || a.title.localeCompare(b.title);
      case 'scope-desc':
        return scopeWeight(b) - scopeWeight(a) || a.title.localeCompare(b.title);
      case 'alpha-asc':
        return a.title.localeCompare(b.title);
    }
  });
}
