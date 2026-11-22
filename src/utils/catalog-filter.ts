import type { Project, Ecosystem, MacroLane, ScopeTier } from './schema';

export interface CatalogFilterCriteria {
  query: string;
  ecosystem: 'all' | Ecosystem;
  lane: 'all' | MacroLane;
  scopeTier: 'all' | ScopeTier;
  account: 'all' | 'pya-h' | 'pydea-rs' | 'pa-ya' | 'commercial';
  evidence: string[];
  language: string;
  sort: 'curated' | 'scope-desc' | 'year-desc' | 'alpha-asc';
}

export const defaultFilterCriteria: CatalogFilterCriteria = {
  query: '',
  ecosystem: 'all',
  lane: 'all',
  scopeTier: 'all',
  account: 'all',
  evidence: [],
  language: 'all',
  sort: 'curated',
};

export function normalizeSearchString(str: string): string {
  return str
    .toLowerCase()
    .replace(/c\+\+/g, 'cpp')
    .replace(/c#/g, 'csharp')
    .replace(/\.net/g, 'dotnet')
    .replace(/[^a-z0-9]/g, '');
}

export function filterProjects(
  projects: Project[],
  criteria: CatalogFilterCriteria
): Project[] {
  const normQuery = normalizeSearchString(criteria.query);

  const filtered = projects.filter((project) => {
    // 1. Text Query Filter
    if (normQuery) {
      const corpus = [
        project.title,
        project.tagline,
        project.summary,
        ...project.languages,
        ...project.stack,
        ...project.devAreas,
        project.ownership,
      ].join(' ');
      const normCorpus = normalizeSearchString(corpus);
      if (!normCorpus.includes(normQuery)) {
        return false;
      }
    }

    // 2. Ecosystem Filter
    if (criteria.ecosystem !== 'all' && project.ecosystem !== criteria.ecosystem) {
      return false;
    }

    // 3. Macro Lane Filter
    if (criteria.lane !== 'all') {
      const inLane =
        project.primaryLane === criteria.lane ||
        project.secondaryLanes.includes(criteria.lane);
      if (!inLane) return false;
    }

    // 4. Scope Tier Filter
    if (criteria.scopeTier !== 'all' && project.scopeTier !== criteria.scopeTier) {
      return false;
    }

    // 5. Account Filter
    if (criteria.account !== 'all' && project.account !== criteria.account) {
      return false;
    }

    // 6. Language Filter
    if (criteria.language !== 'all') {
      const hasLang = project.languages.some(
        (l) => l.toLowerCase() === criteria.language.toLowerCase()
      );
      if (!hasLang) return false;
    }

    // 7. Evidence Tags Filter
    if (criteria.evidence.length > 0) {
      const hasEvidence = criteria.evidence.every((ev) =>
        project.evidenceTags.includes(ev as any)
      );
      if (!hasEvidence) return false;
    }

    return true;
  });

  // Scope tier weights for sorting
  const scopeWeights: Record<ScopeTier, number> = {
    L4: 4,
    L3: 3,
    L2: 2,
    L1: 1,
  };

  return filtered.sort((a, b) => {
    switch (criteria.sort) {
      case 'curated': {
        if (a.featured !== b.featured) {
          return a.featured ? -1 : 1;
        }
        if (a.featured && b.featured) {
          return (a.featuredOrder ?? 99) - (b.featuredOrder ?? 99);
        }
        const weightDiff = scopeWeights[b.scopeTier] - scopeWeights[a.scopeTier];
        if (weightDiff !== 0) return weightDiff;
        return b.year - a.year;
      }
      case 'scope-desc': {
        const weightDiff = scopeWeights[b.scopeTier] - scopeWeights[a.scopeTier];
        if (weightDiff !== 0) return weightDiff;
        return b.year - a.year;
      }
      case 'year-desc': {
        const yearDiff = b.year - a.year;
        if (yearDiff !== 0) return yearDiff;
        return a.title.localeCompare(b.title);
      }
      case 'alpha-asc': {
        return a.title.localeCompare(b.title);
      }
    }
  });
}
