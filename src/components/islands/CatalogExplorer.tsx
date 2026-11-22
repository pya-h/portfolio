import { useState, useEffect, useMemo } from 'preact/hooks';
import type { Project, Ecosystem, MacroLane, ScopeTier } from '../../utils/schema';
import {
  filterProjects,
  defaultFilterCriteria,
  type CatalogFilterCriteria,
} from '../../utils/catalog-filter';

interface Props {
  initialProjects: Project[];
}

export default function CatalogExplorer({ initialProjects }: Props) {
  const [criteria, setCriteria] = useState<CatalogFilterCriteria>(defaultFilterCriteria);
  const [viewMode, setViewMode] = useState<'grouped' | 'table'>('grouped');

  // Initialize from URL search params on mount
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const eco = params.get('eco') as Ecosystem | null;
      const lane = params.get('lane') as MacroLane | null;
      const scope = params.get('scope') as ScopeTier | null;
      const q = params.get('q');
      const sort = params.get('sort') as CatalogFilterCriteria['sort'] | null;
      const view = params.get('view');

      if (eco || lane || scope || q || sort) {
        setCriteria((prev) => ({
          ...prev,
          ecosystem: eco || prev.ecosystem,
          lane: lane || prev.lane,
          scopeTier: scope || prev.scopeTier,
          query: q || prev.query,
          sort: sort || prev.sort,
        }));
      }

      if (view === 'table' || view === 'grouped') {
        setViewMode(view);
      }
    } catch {}
  }, []);

  // Sync to URL
  const updateCriteria = (updater: (prev: CatalogFilterCriteria) => CatalogFilterCriteria) => {
    setCriteria((prev) => {
      const next = updater(prev);
      try {
        const params = new URLSearchParams();
        if (next.query) params.set('q', next.query);
        if (next.ecosystem !== 'all') params.set('eco', next.ecosystem);
        if (next.lane !== 'all') params.set('lane', next.lane);
        if (next.scopeTier !== 'all') params.set('scope', next.scopeTier);
        if (next.sort !== 'curated') params.set('sort', next.sort);
        if (viewMode !== 'grouped') params.set('view', viewMode);

        const newUrl = `${window.location.pathname}${params.toString() ? `?${params.toString()}` : ''}`;
        window.history.replaceState(null, '', newUrl);
      } catch {}
      return next;
    });
  };

  const filteredProjects = useMemo(() => {
    return filterProjects(initialProjects, criteria);
  }, [initialProjects, criteria]);

  // Counts for ecosystem tabs
  const ecoCounts = useMemo(() => {
    const counts = { all: initialProjects.length, web3: 0, web2: 0, 'systems-native': 0 };
    for (const p of initialProjects) {
      if (p.ecosystem === 'web3') counts.web3++;
      else if (p.ecosystem === 'web2') counts.web2++;
      else if (p.ecosystem === 'systems-native') counts['systems-native']++;
    }
    return counts;
  }, [initialProjects]);

  // Grouped projects by primary lane
  const groupedProjects = useMemo(() => {
    const groups: Record<MacroLane, Project[]> = {
      protocols: [],
      backend: [],
      systems: [],
    };
    for (const p of filteredProjects) {
      groups[p.primaryLane].push(p);
    }
    return groups;
  }, [filteredProjects]);

  const resetFilters = () => {
    setCriteria(defaultFilterCriteria);
    try {
      window.history.replaceState(null, '', window.location.pathname);
    } catch {}
  };

  const laneLabels: Record<MacroLane, string> = {
    protocols: 'Blockchain & Protocols',
    backend: 'Backend & Data Systems',
    systems: 'Systems & Developer Tools',
  };

  return (
    <div class="space-y-6">
      {/* Top Filter & Control Toolbar */}
      <div class="p-4 sm:p-5 rounded-xl border border-(--border-subtle) bg-(--bg-surface) shadow-xs space-y-4">
        {/* Row 1: Ecosystem Quick Tabs & View Switcher */}
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-(--border-subtle)">
          <div class="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Ecosystem Filter">
            {[
              { id: 'all', label: `All (${ecoCounts.all})` },
              { id: 'web3', label: `Web3 & On-Chain (${ecoCounts.web3})` },
              { id: 'web2', label: `Web2 & Services (${ecoCounts.web2})` },
              { id: 'systems-native', label: `Systems & Native (${ecoCounts['systems-native']})` },
            ].map((eco) => {
              const active = criteria.ecosystem === eco.id;
              return (
                <button
                  key={eco.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => updateCriteria((c) => ({ ...c, ecosystem: eco.id as any }))}
                  class={`px-2.5 py-1 text-xs font-mono rounded cursor-pointer transition-colors ${
                    active
                      ? 'bg-(--accent-signal) text-white font-semibold shadow-xs'
                      : 'bg-(--bg-surface-muted) text-(--ink-secondary) hover:text-(--ink-primary) hover:bg-(--border-subtle)'
                  }`}
                >
                  {eco.label}
                </button>
              );
            })}
          </div>

          <div class="flex items-center gap-2 self-end sm:self-auto">
            <span class="text-[11px] font-mono text-(--ink-secondary)">View:</span>
            <div class="inline-flex rounded border border-(--border-subtle) p-0.5 bg-(--bg-surface-muted)">
              <button
                type="button"
                onClick={() => setViewMode('grouped')}
                class={`px-2 py-0.5 text-xs font-mono rounded cursor-pointer transition-colors ${
                  viewMode === 'grouped'
                    ? 'bg-(--bg-surface) text-(--ink-primary) font-semibold shadow-xs'
                    : 'text-(--ink-secondary) hover:text-(--ink-primary)'
                }`}
              >
                Grouped
              </button>
              <button
                type="button"
                onClick={() => setViewMode('table')}
                class={`px-2 py-0.5 text-xs font-mono rounded cursor-pointer transition-colors ${
                  viewMode === 'table'
                    ? 'bg-(--bg-surface) text-(--ink-primary) font-semibold shadow-xs'
                    : 'text-(--ink-secondary) hover:text-(--ink-primary)'
                }`}
              >
                Table
              </button>
            </div>
          </div>
        </div>

        {/* Row 2: Search Input & Multi-Facet Selectors */}
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {/* Search Input */}
          <div class="lg:col-span-2 relative">
            <input
              type="text"
              placeholder="Search by name, stack, math, or tag..."
              value={criteria.query}
              onInput={(e) =>
                updateCriteria((c) => ({ ...c, query: (e.target as HTMLInputElement).value }))
              }
              class="w-full px-3 py-1.5 text-xs rounded border border-(--border-subtle) bg-(--bg-canvas) text-(--ink-primary) placeholder-(--ink-secondary) focus:border-(--accent-signal) focus:outline-hidden"
            />
            {criteria.query && (
              <button
                type="button"
                onClick={() => updateCriteria((c) => ({ ...c, query: '' }))}
                class="absolute right-2.5 top-1.5 text-xs text-(--ink-secondary) hover:text-(--ink-primary) cursor-pointer"
              >
                &times;
              </button>
            )}
          </div>

          {/* Lane Selector */}
          <div>
            <select
              value={criteria.lane}
              onChange={(e) =>
                updateCriteria((c) => ({
                  ...c,
                  lane: (e.target as HTMLSelectElement).value as any,
                }))
              }
              class="w-full px-2.5 py-1.5 text-xs font-mono rounded border border-(--border-subtle) bg-(--bg-canvas) text-(--ink-primary) cursor-pointer"
            >
              <option value="all">All Lanes</option>
              <option value="protocols">Protocols</option>
              <option value="backend">Backend & Data</option>
              <option value="systems">Systems & Tools</option>
            </select>
          </div>

          {/* Scope Tier Selector */}
          <div>
            <select
              value={criteria.scopeTier}
              onChange={(e) =>
                updateCriteria((c) => ({
                  ...c,
                  scopeTier: (e.target as HTMLSelectElement).value as any,
                }))
              }
              class="w-full px-2.5 py-1.5 text-xs font-mono rounded border border-(--border-subtle) bg-(--bg-canvas) text-(--ink-primary) cursor-pointer"
            >
              <option value="all">All Scope Tiers</option>
              <option value="L4">L4 Full Protocol / Compiler</option>
              <option value="L3">L3 Multi-Service / Product</option>
              <option value="L2">L2 Core Engine / Model</option>
              <option value="L1">L1 Research / Primitive</option>
            </select>
          </div>

          {/* Sort Selector */}
          <div>
            <select
              value={criteria.sort}
              onChange={(e) =>
                updateCriteria((c) => ({
                  ...c,
                  sort: (e.target as HTMLSelectElement).value as any,
                }))
              }
              class="w-full px-2.5 py-1.5 text-xs font-mono rounded border border-(--border-subtle) bg-(--bg-canvas) text-(--ink-primary) cursor-pointer"
            >
              <option value="curated">Sort: Curated Ranking</option>
              <option value="scope-desc">Sort: Scope (L4 &rarr; L1)</option>
              <option value="year-desc">Sort: Year (Newest First)</option>
              <option value="alpha-asc">Sort: A &rarr; Z Alphabetical</option>
            </select>
          </div>
        </div>

        {/* Row 3: Live Count & Active Filter Reset */}
        <div class="flex items-center justify-between text-xs font-mono text-(--ink-secondary) pt-1">
          <div aria-live="polite">
            Showing <strong class="text-(--ink-primary)">{filteredProjects.length}</strong> of{' '}
            <strong class="text-(--ink-primary)">{initialProjects.length}</strong> verified repositories
          </div>

          {(criteria.query ||
            criteria.ecosystem !== 'all' ||
            criteria.lane !== 'all' ||
            criteria.scopeTier !== 'all' ||
            criteria.sort !== 'curated') && (
            <button
              type="button"
              onClick={resetFilters}
              class="text-(--accent-signal) hover:underline cursor-pointer"
            >
              Reset All Filters
            </button>
          )}
        </div>
      </div>

      {/* Empty State */}
      {filteredProjects.length === 0 && (
        <div class="p-12 text-center rounded-xl border border-(--border-subtle) bg-(--bg-surface)">
          <div class="font-mono text-xs text-(--accent-status) uppercase tracking-wider mb-2">
            No Matching Repositories
          </div>
          <h3 class="text-base font-bold text-(--ink-primary) mb-2">
            No projects matched your active filter criteria
          </h3>
          <p class="text-xs text-(--ink-secondary) max-w-md mx-auto mb-4">
            Try resetting your search query, selecting "All Ecosystems", or expanding the scope tier.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            class="px-3 py-1.5 rounded text-xs font-mono bg-(--accent-signal) text-white font-medium cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      )}

      {/* View Mode 1: Grouped Directory */}
      {viewMode === 'grouped' && filteredProjects.length > 0 && (
        <div class="space-y-12">
          {(['protocols', 'backend', 'systems'] as MacroLane[]).map((lane) => {
            const laneProjects = groupedProjects[lane];
            if (laneProjects.length === 0) return null;

            return (
              <section key={lane} class="space-y-4">
                <div class="flex items-center justify-between pb-2 border-b border-(--border-subtle)">
                  <div class="flex items-center gap-2">
                    <span class="w-2 h-2 rounded-full bg-(--accent-signal)"></span>
                    <h3 class="text-lg font-bold text-(--ink-primary) tracking-tight">
                      {laneLabels[lane]}
                    </h3>
                    <span class="text-xs font-mono text-(--ink-secondary)">
                      ({laneProjects.length})
                    </span>
                  </div>
                  <a
                    href={`/focus/${lane}/`}
                    class="text-xs font-mono text-(--accent-signal) hover:underline"
                  >
                    View {lane} lane &rarr;
                  </a>
                </div>

                <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {laneProjects.map((p) => (
                    <div
                      key={p.id}
                      class="p-4 rounded-xl border border-(--border-subtle) bg-(--bg-surface) hover:border-(--border-strong) transition-colors flex flex-col justify-between"
                    >
                      <div>
                        <div class="flex items-center justify-between gap-2 mb-2">
                          <div class="flex items-center gap-1.5">
                            <span class="px-1.5 py-0.5 rounded text-[10px] font-mono text-(--ink-secondary) bg-(--bg-surface-muted) border border-(--border-subtle)">
                              {p.scopeTier}
                            </span>
                            <span class="px-1.5 py-0.5 rounded text-[10px] font-mono text-(--accent-systems) bg-(--accent-systems-dim)">
                              {p.account}
                            </span>
                            {p.hasTestSuite && (
                              <span class="px-1.5 py-0.5 rounded text-[10px] font-mono text-(--accent-signal) bg-(--accent-signal-dim)">
                                {p.testCount ? `${p.testCount} tests` : 'tests'}
                              </span>
                            )}
                          </div>
                          <span class="text-xs font-mono text-(--ink-secondary)">{p.year}</span>
                        </div>

                        <h4 class="text-sm font-bold text-(--ink-primary) tracking-tight">
                          {p.title}
                        </h4>
                        <p class="text-xs font-medium text-(--accent-signal) mt-0.5 font-mono">
                          {p.tagline}
                        </p>
                        <p class="text-xs text-(--ink-secondary) mt-2 line-clamp-3 leading-relaxed">
                          {p.summary}
                        </p>

                        <div class="flex flex-wrap gap-1 mt-3">
                          {p.languages.map((l) => (
                            <span
                              key={l}
                              class="text-[10px] font-mono px-1.5 py-0.5 rounded bg-(--bg-canvas) text-(--ink-primary) border border-(--border-subtle)"
                            >
                              {l}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div class="pt-3 mt-3 border-t border-(--border-subtle) flex items-center justify-between text-xs font-mono">
                        {p.caseStudySlug ? (
                          <a
                            href={`/projects/${p.caseStudySlug}/`}
                            class="text-(--accent-signal) font-semibold hover:underline"
                          >
                            Case Study &rarr;
                          </a>
                        ) : p.liveUrl ? (
                          <a
                            href={p.liveUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            class="text-(--accent-systems) hover:underline"
                          >
                            Live Product ↗
                          </a>
                        ) : (
                          <span class="text-[11px] text-(--ink-secondary)">Independent</span>
                        )}

                        {p.primaryRepository ? (
                          <a
                            href={p.primaryRepository.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            class="text-(--ink-secondary) hover:text-(--ink-primary)"
                          >
                            Source ↗
                          </a>
                        ) : (
                          <span class="text-[10px] text-(--accent-status)">NDA / Private</span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      )}

      {/* View Mode 2: Compact Matrix / Table */}
      {viewMode === 'table' && filteredProjects.length > 0 && (
        <div class="overflow-x-auto rounded-xl border border-(--border-subtle) bg-(--bg-surface)">
          <table class="w-full text-left text-xs border-collapse">
            <thead>
              <tr class="border-b border-(--border-subtle) bg-(--bg-surface-muted) font-mono text-[11px] text-(--ink-secondary) uppercase tracking-wider">
                <th class="py-2.5 px-3">Project / Repository</th>
                <th class="py-2.5 px-3">Scope</th>
                <th class="py-2.5 px-3">Ecosystem</th>
                <th class="py-2.5 px-3">Account</th>
                <th class="py-2.5 px-3">Languages & Stack</th>
                <th class="py-2.5 px-3">Verification</th>
                <th class="py-2.5 px-3">Links</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-(--border-subtle)">
              {filteredProjects.map((p) => (
                <tr key={p.id} class="hover:bg-(--bg-canvas) transition-colors">
                  <td class="py-2.5 px-3">
                    <div class="font-bold text-(--ink-primary)">{p.title}</div>
                    <div class="text-[11px] text-(--ink-secondary) line-clamp-1">{p.tagline}</div>
                  </td>
                  <td class="py-2.5 px-3 font-mono text-[11px]">
                    <span class="px-1.5 py-0.5 rounded bg-(--bg-surface-muted) text-(--ink-primary) border border-(--border-subtle)">
                      {p.scopeTier}
                    </span>
                  </td>
                  <td class="py-2.5 px-3 font-mono text-[11px] uppercase text-(--accent-signal)">
                    {p.ecosystem}
                  </td>
                  <td class="py-2.5 px-3 font-mono text-[11px] text-(--ink-secondary)">
                    {p.account}
                  </td>
                  <td class="py-2.5 px-3">
                    <div class="flex flex-wrap gap-1">
                      {p.languages.map((l) => (
                        <span key={l} class="text-[10px] font-mono px-1 py-0.2 rounded bg-(--bg-surface-muted)">
                          {l}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td class="py-2.5 px-3 font-mono text-[11px]">
                    {p.hasTestSuite ? (
                      <span class="text-(--accent-systems)">
                        {p.testCount ? `${p.testCount} tests` : 'Yes'}
                      </span>
                    ) : (
                      <span class="text-(--ink-secondary)">&mdash;</span>
                    )}
                  </td>
                  <td class="py-2.5 px-3 font-mono text-[11px] whitespace-nowrap">
                    <div class="flex items-center gap-2">
                      {p.caseStudySlug && (
                        <a href={`/projects/${p.caseStudySlug}/`} class="text-(--accent-signal) hover:underline font-semibold">
                          Case Study
                        </a>
                      )}
                      {p.liveUrl && (
                        <a href={p.liveUrl} target="_blank" rel="noopener noreferrer" class="text-(--accent-systems) hover:underline">
                          Live ↗
                        </a>
                      )}
                      {p.primaryRepository && (
                        <a href={p.primaryRepository.url} target="_blank" rel="noopener noreferrer" class="text-(--ink-secondary) hover:text-(--ink-primary)">
                          Repo ↗
                        </a>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
