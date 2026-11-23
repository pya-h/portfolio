import { useState, useEffect, useMemo, useRef } from 'preact/hooks';
import type { DevArea, EvidenceTag, MacroLane, Project, ProjectStage, PublicProject, ScopeTier } from '../../utils/schema';
import { withBase } from '../../utils/paths';
import {
  filterProjects,
  defaultFilterCriteria,
  parseCatalogParams,
  serializeCatalogParams,
  type CatalogFilterCriteria,
  type CatalogView,
} from '../../utils/catalog-filter';

interface Props {
  initialProjects: PublicProject[];
}

type MultiFacet = 'lane' | 'devArea' | 'scopeTier' | 'account' | 'evidence' | 'language' | 'stack' | 'stage';

const FACET_LABELS: Record<MultiFacet, string> = {
  lane: 'Engineering lane',
  devArea: 'Development area',
  scopeTier: 'Scope tier',
  account: 'Account / origin',
  evidence: 'Evidence',
  language: 'Language',
  stack: 'Technology stack',
  stage: 'Project stage',
};

const STAGE_OPTIONS: { id: ProjectStage; label: string }[] = [
  { id: 'production', label: 'Production' },
  { id: 'company-team', label: 'Company team' },
  { id: 'client-freelance', label: 'Client / freelance' },
  { id: 'hackathon', label: 'Hackathon' },
  { id: 'open-source', label: 'Open source' },
  { id: 'research-simulation', label: 'Research / simulation' },
  { id: 'prototype', label: 'Prototype' },
  { id: 'archived', label: 'Archived' },
];

const DEV_AREA_OPTIONS: { id: DevArea; label: string }[] = [
  { id: 'blockchain-defi', label: 'Blockchain / DeFi' },
  { id: 'amm-quant-math', label: 'AMM / quantitative math' },
  { id: 'backend-data', label: 'Backend / data' },
  { id: 'systems-compilers', label: 'Systems / compilers' },
  { id: 'fullstack-web', label: 'Full-stack web' },
  { id: 'bots-automation', label: 'Bots / automation' },
  { id: 'applied-ml-data', label: 'Applied ML / data' },
  { id: 'devops-testing', label: 'DevOps / testing' },
  { id: 'desktop-mobile-lowlevel', label: 'Desktop / mobile / low-level' },
];

const LANE_OPTIONS: { id: MacroLane; label: string }[] = [
  { id: 'protocols', label: 'Protocols' },
  { id: 'backend', label: 'Backend & data' },
  { id: 'systems', label: 'Systems & tools' },
  { id: 'ml', label: 'Applied ML & data' },
];

const SCOPE_OPTIONS: { id: ScopeTier; label: string }[] = [
  { id: 'L4', label: 'L4 · Protocol / compiler' },
  { id: 'L3', label: 'L3 · Multi-service / app' },
  { id: 'L2', label: 'L2 · Engine / library' },
  { id: 'L1', label: 'L1 · Research / experiment' },
];

const ACCOUNT_OPTIONS: { id: Project['account']; label: string }[] = [
  { id: 'pya-h', label: '@pya-h' },
  { id: 'pydea-rs', label: '@pydea-rs' },
  { id: 'pa-ya', label: '@pa-ya' },
  { id: 'commercial', label: 'Commercial' },
];

const EVIDENCE_OPTIONS: { id: EvidenceTag; label: string }[] = [
  { id: 'case-study', label: 'Case study' },
  { id: 'live-product', label: 'Live product' },
  { id: 'test-suite', label: 'Test suite' },
  { id: 'benchmark', label: 'Benchmark' },
  { id: 'diagram', label: 'Diagram' },
  { id: 'paper', label: 'Paper' },
  { id: 'audit', label: 'Audit' },
];

interface FacetPickerProps {
  label: string;
  options: { value: string; label: string }[];
  selected: string[];
  onToggle: (value: string) => void;
}

function FacetPicker({ label, options, selected, onToggle }: FacetPickerProps) {
  return (
    <details class="facet-picker">
      <summary class="flex items-center justify-between gap-1 px-2.5 py-2 rounded-lg border border-(--border-subtle) bg-(--bg-canvas) text-[11px] font-mono text-(--ink-primary) cursor-pointer">
        <span class="truncate">{label}</span>
        {selected.length > 0 && <span class="text-(--accent-signal) tabular">{selected.length}</span>}
      </summary>
      <fieldset class="facet-picker-options mt-1 p-2 rounded-lg border border-(--border-strong) bg-(--bg-surface) shadow-lg">
        <legend class="sr-only">Filter by {label}</legend>
        {options.map((option) => (
          <label key={option.value} class="flex items-start gap-2 px-1.5 py-1.5 text-[11px] text-(--ink-primary) cursor-pointer hover:bg-(--bg-surface-muted) rounded">
            <input
              type="checkbox"
              checked={selected.includes(option.value)}
              onChange={() => onToggle(option.value)}
              class="mt-0.5 accent-(--accent-signal)"
            />
            <span>{option.label}</span>
          </label>
        ))}
      </fieldset>
    </details>
  );
}

export default function CatalogExplorer({ initialProjects }: Props) {
  const [criteria, setCriteria] = useState<CatalogFilterCriteria>(defaultFilterCriteria);
  const [viewMode, setViewMode] = useState<CatalogView>('grouped');
  const [inspectedProject, setInspectedProject] = useState<PublicProject | null>(null);
  const drawerRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const restoreFocusRef = useRef<HTMLElement | null>(null);

  // Initialize from URL search params on mount
  useEffect(() => {
    try {
      const parsed = parseCatalogParams(new URLSearchParams(window.location.search));
      setCriteria(parsed.criteria);
      setViewMode(parsed.view);
    } catch {}
  }, []);

  // Keep focus inside the project details dialog and return it to its trigger.
  useEffect(() => {
    if (!inspectedProject) {
      restoreFocusRef.current?.focus();
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeButtonRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setInspectedProject(null);
        return;
      }

      if (event.key !== 'Tab' || !drawerRef.current) return;
      const focusable = Array.from(
        drawerRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ),
      ).filter((element) => element.offsetParent !== null);
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (!first || !last) return;

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [inspectedProject]);

  const openInspector = (project: PublicProject, event: Event) => {
    if (!inspectedProject) restoreFocusRef.current = event.currentTarget as HTMLElement;
    setInspectedProject(project);
  };

  // Sync to URL
  const syncUrl = (next: CatalogFilterCriteria, nextView: CatalogView) => {
    try {
      const params = serializeCatalogParams(next, nextView);
      const newUrl = `${window.location.pathname}${params.toString() ? `?${params.toString()}` : ''}`;
      window.history.replaceState(null, '', newUrl);
    } catch {}
  };

  const updateCriteria = (updater: (prev: CatalogFilterCriteria) => CatalogFilterCriteria) => {
    setCriteria((prev) => {
      const next = updater(prev);
      syncUrl(next, viewMode);
      return next;
    });
  };

  const changeViewMode = (mode: CatalogView) => {
    setViewMode(mode);
    syncUrl(criteria, mode);
  };

  const toggleFacet = <K extends MultiFacet>(field: K, value: CatalogFilterCriteria[K][number]) => {
    updateCriteria((prev) => {
      const selected = prev[field] as string[];
      const token = value as string;
      return {
        ...prev,
        [field]: selected.includes(token)
          ? selected.filter((item) => item !== token)
          : [...selected, token],
      };
    });
  };

  const removeFacetValue = <K extends MultiFacet>(field: K, value: CatalogFilterCriteria[K][number]) => {
    updateCriteria((prev) => ({
      ...prev,
      [field]: (prev[field] as string[]).filter((item) => item !== value),
    }));
  };

  const filteredProjects = useMemo(() => {
    return filterProjects(initialProjects, criteria);
  }, [initialProjects, criteria]);

  const languageOptions = useMemo(
    () => [...new Set(initialProjects.flatMap((project) => project.languages))].sort(),
    [initialProjects],
  );
  const stackOptions = useMemo(
    () => [...new Set(initialProjects.flatMap((project) => project.stack))].sort(),
    [initialProjects],
  );

  // Counts for ecosystem tabs
  const ecoCounts = useMemo(() => {
    const counts = { all: initialProjects.length, web3: 0, web2: 0, 'systems-native': 0 };
    for (const p of initialProjects) {
      if (p.sourceVisibility === 'private-nda') continue;
      if (p.ecosystem === 'web3') counts.web3++;
      else if (p.ecosystem === 'web2') counts.web2++;
      else if (p.ecosystem === 'systems-native') counts['systems-native']++;
    }
    return counts;
  }, [initialProjects]);

  // Grouped projects by primary lane
  const groupedProjects = useMemo(() => {
    const groups: Record<MacroLane, PublicProject[]> = {
      protocols: [],
      backend: [],
      systems: [],
      ml: [],
    };
    for (const p of filteredProjects) {
      if (p.primaryLane) groups[p.primaryLane].push(p);
    }
    return groups;
  }, [filteredProjects]);

  const limitedPublicProjects = useMemo(
    () => filteredProjects.filter((project) => !project.primaryLane),
    [filteredProjects],
  );

  const relatedForInspected = useMemo(() => {
    if (!inspectedProject) return [];
    if (inspectedProject.sourceVisibility === 'private-nda' || !inspectedProject.primaryLane) return [];
    return initialProjects
      .filter((p) => p.id !== inspectedProject.id && p.primaryLane === inspectedProject.primaryLane)
      .slice(0, 3);
  }, [inspectedProject, initialProjects]);

  const resetFilters = () => {
    setCriteria(defaultFilterCriteria);
    syncUrl(defaultFilterCriteria, viewMode);
  };

  const laneLabels: Record<MacroLane, string> = {
    protocols: 'Blockchain & Protocols',
    backend: 'Backend & Data Systems',
    systems: 'Systems & Developer Tools',
    ml: 'Applied ML & Data',
  };

  const laneAccents: Record<MacroLane, string> = {
    protocols: 'var(--accent-signal)',
    backend: 'var(--accent-systems)',
    systems: 'var(--accent-status)',
    ml: 'var(--accent-violet)',
  };

  const hasActiveFilters = Boolean(criteria.query) || criteria.ecosystem !== 'all' ||
    ([criteria.lane, criteria.devArea, criteria.scopeTier, criteria.account, criteria.evidence,
      criteria.language, criteria.stack, criteria.stage].some((values) => values.length > 0)) ||
    criteria.sort !== 'curated';

  const handleCardSpotlight = (e: PointerEvent) => {
    const el = e.currentTarget as HTMLElement;
    const rect = el.getBoundingClientRect();
    el.style.setProperty('--mouse-x', `${e.clientX - rect.left}px`);
    el.style.setProperty('--mouse-y', `${e.clientY - rect.top}px`);
  };

  return (
    <div class="space-y-6">
      {/* Catalog controls and accessible multi-select filters */}
      <div class="bento-card rounded-2xl p-4 sm:p-5 space-y-4">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3.5 border-b border-(--border-subtle)">
          <div class="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter by ecosystem">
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
                  aria-pressed={active}
                  onClick={() => updateCriteria((current) => ({ ...current, ecosystem: eco.id as CatalogFilterCriteria['ecosystem'] }))}
                  class={`px-3 py-1.5 text-xs font-mono rounded-lg cursor-pointer transition-all ${
                    active
                      ? 'bg-(--accent-signal-solid) text-white font-bold shadow-xs'
                      : 'bg-(--bg-surface-muted) text-(--ink-secondary) hover:text-(--ink-primary)'
                  }`}
                >
                  {eco.label}
                </button>
              );
            })}
          </div>

          <div class="flex items-center gap-2 self-end sm:self-auto" role="group" aria-label="Catalog layout">
            <span class="text-[11px] font-mono text-(--ink-secondary)">Layout:</span>
            <button
              type="button"
              aria-pressed={viewMode === 'grouped'}
              onClick={() => changeViewMode('grouped')}
              class={`px-2.5 py-1 text-xs font-mono rounded-md cursor-pointer transition-colors ${
                viewMode === 'grouped'
                  ? 'bg-(--bg-surface) text-(--ink-primary) font-semibold shadow-xs'
                  : 'text-(--ink-secondary) hover:text-(--ink-primary)'
              }`}
            >
              Grouped
            </button>
            <button
              type="button"
              aria-pressed={viewMode === 'table'}
              onClick={() => changeViewMode('table')}
              class={`px-2.5 py-1 text-xs font-mono rounded-md cursor-pointer transition-colors ${
                viewMode === 'table'
                  ? 'bg-(--bg-surface) text-(--ink-primary) font-semibold shadow-xs'
                  : 'text-(--ink-secondary) hover:text-(--ink-primary)'
              }`}
            >
              Table
            </button>
          </div>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-[minmax(0,1fr)_auto] gap-3">
          <div class="relative">
            <label for="catalog-search" class="sr-only">Search projects</label>
            <input
              id="catalog-search"
              type="search"
              placeholder="Search projects, languages, stack, or work..."
              value={criteria.query}
              onInput={(event) => updateCriteria((current) => ({ ...current, query: (event.currentTarget as HTMLInputElement).value }))}
              class="w-full px-3.5 py-2 text-xs rounded-xl border border-(--border-subtle) bg-(--bg-canvas) text-(--ink-primary) placeholder-(--ink-secondary) focus:border-(--accent-signal) focus:outline-hidden"
            />
          </div>

          <label class="flex items-center gap-2 text-xs font-mono text-(--ink-secondary)">
            <span>Sort</span>
            <select
              value={criteria.sort}
              aria-label="Sort projects"
              onChange={(event) => updateCriteria((current) => ({ ...current, sort: (event.currentTarget as HTMLSelectElement).value as CatalogFilterCriteria['sort'] }))}
              class="px-3 py-2 rounded-xl border border-(--border-subtle) bg-(--bg-canvas) text-(--ink-primary) cursor-pointer"
            >
              <option value="curated">Recommended</option>
              <option value="scope-desc">Scope (L4 to L1)</option>
              <option value="alpha-asc">A to Z</option>
            </select>
          </label>
        </div>

        <div class="grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-8 gap-2">
          <FacetPicker label={FACET_LABELS.lane} options={LANE_OPTIONS.map(({ id, label }) => ({ value: id, label }))} selected={criteria.lane} onToggle={(value) => toggleFacet('lane', value as MacroLane)} />
          <FacetPicker label={FACET_LABELS.devArea} options={DEV_AREA_OPTIONS.map(({ id, label }) => ({ value: id, label }))} selected={criteria.devArea} onToggle={(value) => toggleFacet('devArea', value as DevArea)} />
          <FacetPicker label={FACET_LABELS.scopeTier} options={SCOPE_OPTIONS.map(({ id, label }) => ({ value: id, label }))} selected={criteria.scopeTier} onToggle={(value) => toggleFacet('scopeTier', value as ScopeTier)} />
          <FacetPicker label={FACET_LABELS.account} options={ACCOUNT_OPTIONS.map(({ id, label }) => ({ value: id, label }))} selected={criteria.account} onToggle={(value) => toggleFacet('account', value as Project['account'])} />
          <FacetPicker label={FACET_LABELS.evidence} options={EVIDENCE_OPTIONS.map(({ id, label }) => ({ value: id, label }))} selected={criteria.evidence} onToggle={(value) => toggleFacet('evidence', value as EvidenceTag)} />
          <FacetPicker label={FACET_LABELS.language} options={languageOptions.map((value) => ({ value, label: value }))} selected={criteria.language} onToggle={(value) => toggleFacet('language', value)} />
          <FacetPicker label={FACET_LABELS.stack} options={stackOptions.map((value) => ({ value, label: value }))} selected={criteria.stack} onToggle={(value) => toggleFacet('stack', value)} />
          <FacetPicker label={FACET_LABELS.stage} options={STAGE_OPTIONS.map(({ id, label }) => ({ value: id, label }))} selected={criteria.stage} onToggle={(value) => toggleFacet('stage', value as ProjectStage)} />
        </div>

        {hasActiveFilters && (
          <div class="flex flex-wrap items-center gap-1.5 pt-2 border-t border-(--border-subtle)" aria-label="Active filters">
            <span class="text-[10px] font-mono uppercase text-(--ink-secondary)">Active filters:</span>
            {criteria.query && <button type="button" onClick={() => updateCriteria((current) => ({ ...current, query: '' }))} class="filter-chip">Search: {criteria.query} <span aria-hidden="true">×</span></button>}
            {criteria.ecosystem !== 'all' && <button type="button" onClick={() => updateCriteria((current) => ({ ...current, ecosystem: 'all' }))} class="filter-chip">{criteria.ecosystem} <span aria-hidden="true">×</span></button>}
            {criteria.lane.map((value) => <button key={`lane-${value}`} type="button" onClick={() => removeFacetValue('lane', value)} class="filter-chip">{value} <span aria-hidden="true">×</span></button>)}
            {criteria.devArea.map((value) => <button key={`area-${value}`} type="button" onClick={() => removeFacetValue('devArea', value)} class="filter-chip">{value} <span aria-hidden="true">×</span></button>)}
            {criteria.scopeTier.map((value) => <button key={`scope-${value}`} type="button" onClick={() => removeFacetValue('scopeTier', value)} class="filter-chip">{value} <span aria-hidden="true">×</span></button>)}
            {criteria.account.map((value) => <button key={`account-${value}`} type="button" onClick={() => removeFacetValue('account', value)} class="filter-chip">{value} <span aria-hidden="true">×</span></button>)}
            {criteria.evidence.map((value) => <button key={`evidence-${value}`} type="button" onClick={() => removeFacetValue('evidence', value)} class="filter-chip">{value} <span aria-hidden="true">×</span></button>)}
            {criteria.language.map((value) => <button key={`language-${value}`} type="button" onClick={() => removeFacetValue('language', value)} class="filter-chip">{value} <span aria-hidden="true">×</span></button>)}
            {criteria.stack.map((value) => <button key={`stack-${value}`} type="button" onClick={() => removeFacetValue('stack', value)} class="filter-chip">{value} <span aria-hidden="true">×</span></button>)}
            {criteria.stage.map((value) => <button key={`stage-${value}`} type="button" onClick={() => removeFacetValue('stage', value)} class="filter-chip">{value} <span aria-hidden="true">×</span></button>)}
            {criteria.sort !== 'curated' && <button type="button" onClick={() => updateCriteria((current) => ({ ...current, sort: 'curated' }))} class="filter-chip">Sort: {criteria.sort} <span aria-hidden="true">×</span></button>}
            <button type="button" onClick={resetFilters} class="px-2 py-1 text-[11px] font-mono text-(--accent-signal) hover:underline">Reset all</button>
          </div>
        )}

        <div class="flex justify-end border-t border-(--border-subtle) pt-2">
          <p role="status" aria-live="polite" aria-atomic="true" class="text-(--ink-secondary) text-[11px]">
            Showing <strong class="text-(--ink-primary)">{filteredProjects.length}</strong> of{' '}
            <strong class="text-(--ink-primary)">{initialProjects.length}</strong> projects
          </p>
        </div>
      </div>

      {/* Empty State */}
      {filteredProjects.length === 0 && (
        <div class="bento-card p-12 text-center rounded-2xl">
          <div class="font-mono text-xs text-(--accent-status) uppercase tracking-wider mb-2">
            Zero Matching Systems
          </div>
          <h3 class="text-base font-bold text-(--ink-primary) mb-2">
            No repositories matched this exact filter combination
          </h3>
          <p class="text-xs text-(--ink-secondary) max-w-md mx-auto mb-4">
            Clear your search query or broaden the language / account / proof filters.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            class="px-4 py-2 rounded-xl text-xs font-mono bg-(--accent-signal-solid) text-white font-semibold cursor-pointer"
          >
            Reset All Filters
          </button>
        </div>
      )}

      {/* View Mode 1: Bento Grouped Directory */}
      {viewMode === 'grouped' && filteredProjects.length > 0 && (
        <div key="view-grouped" class="space-y-12 animate-panel-enter">
          {(['protocols', 'backend', 'systems', 'ml'] as MacroLane[]).map((lane) => {
            const laneProjects = groupedProjects[lane];
            if (laneProjects.length === 0) return null;

            return (
              <section key={lane} class="space-y-4">
                <div class="flex items-center justify-between pb-2.5 border-b border-(--border-subtle)">
                  <div class="flex items-center gap-2.5">
                    <span
                      class="w-2.5 h-2.5 rounded-full"
                      style={{ backgroundColor: laneAccents[lane] }}
                    ></span>
                    <h3 class="text-lg font-extrabold text-(--ink-primary) tracking-tight">
                      {laneLabels[lane]}
                    </h3>
                    <span class="px-2 py-0.5 rounded-full text-[11px] font-mono bg-(--bg-surface-muted) text-(--ink-secondary) tabular">
                      {laneProjects.length}
                    </span>
                  </div>
                  <a
                    href={withBase(`/focus/${lane}/`)}
                    class="text-xs font-mono text-(--accent-signal) hover:underline"
                  >
                    Open {lane} lens &rarr;
                  </a>
                </div>

                <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {laneProjects.map((p) => (
                    <div
                      key={p.id}
                      onPointerMove={handleCardSpotlight}
                      class="bento-card bento-card-interactive rounded-2xl p-4 sm:p-5 flex flex-col justify-between relative overflow-hidden group"
                    >
                      <div
                        class="absolute top-0 inset-x-0 h-0.5 opacity-60 group-hover:opacity-100 transition-opacity"
                        style={{ backgroundColor: laneAccents[lane] }}
                      ></div>

                      <div>
                        <div class="flex items-center justify-between gap-2 mb-2.5">
                          <div class="flex items-center gap-1.5 flex-wrap">
                            {p.sourceVisibility === 'private-nda' ? (
                              <span class="px-1.5 py-0.5 rounded text-[10px] font-mono text-(--accent-status) bg-(--accent-status-dim)">
                                NDA Boundary
                              </span>
                            ) : (
                              <>
                                <span class="px-1.5 py-0.5 rounded text-[10px] font-mono font-bold text-(--ink-primary) bg-(--bg-surface-muted) border border-(--border-subtle)">
                                  {p.scopeTier}
                                </span>
                                <span class="px-1.5 py-0.5 rounded text-[10px] font-mono text-(--accent-systems) bg-(--accent-systems-dim)">
                                  {p.account}
                                </span>
                              </>
                            )}
                            {p.hasTestSuite && (
                              <span class="px-1.5 py-0.5 rounded text-[10px] font-mono text-(--accent-signal) bg-(--accent-signal-dim)">
                                {p.testCount ? `${p.testCount} tests` : 'tested'}
                              </span>
                            )}
                          </div>
                          <span class="text-xs font-mono text-(--ink-secondary) tabular">
                          </span>
                        </div>

                        <h4 class="text-base font-bold text-(--ink-primary) tracking-tight group-hover:text-(--accent-signal) transition-colors">
                          {p.title}
                        </h4>
                        <p class="text-[11px] font-medium text-(--accent-signal) mt-0.5 font-mono">
                          {p.tagline}
                        </p>
                        <p class="text-xs text-(--ink-secondary) mt-2 line-clamp-3 leading-relaxed">
                          {p.summary}
                        </p>

                        <div class="flex flex-wrap gap-1 mt-3">
                          {p.languages.map((l) => (
                            <button
                              key={l}
                              type="button"
                              onClick={() => toggleFacet('language', l)}
                              class="text-[10px] font-mono px-1.5 py-0.5 rounded bg-(--bg-canvas) text-(--ink-primary) border border-(--border-subtle) hover:border-(--accent-signal) cursor-pointer transition-colors"
                              title={`Filter by ${l}`}
                            >
                              {l}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div class="pt-3 mt-4 border-t border-(--border-subtle) flex items-center justify-between gap-2 text-xs font-mono">
                        <div class="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={(event) => openInspector(p, event)}
                            class="px-2.5 py-1 rounded-lg bg-(--bg-surface-muted) hover:bg-(--accent-signal-dim) text-(--ink-primary) hover:text-(--accent-signal) text-[11px] font-semibold cursor-pointer transition-colors"
                          >
                            Quick Inspect
                          </button>

                          {p.caseStudySlug && (
                            <a
                              href={withBase(`/projects/${p.caseStudySlug}/`)}
                              class="text-(--accent-signal) font-semibold hover:underline text-[11px]"
                            >
                              Case Study &rarr;
                            </a>
                          )}
                        </div>

                        {p.primaryRepository ? (
                          <a
                            href={p.primaryRepository.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            class="text-(--ink-secondary) hover:text-(--ink-primary) text-[11px]"
                          >
                            Repo ↗
                          </a>
                        ) : p.liveUrl ? (
                          <a
                            href={p.liveUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            class="text-(--accent-systems) hover:underline text-[11px]"
                          >
                            Live ↗
                          </a>
                        ) : (
                          <span class="text-[10px] text-(--accent-status)">NDA</span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            );
          })}
          {limitedPublicProjects.length > 0 && (
            <section class="limited-records" aria-labelledby="limited-records-title">
              <div class="limited-records__heading">
                <div>
                  <span class="atlas-kicker">Limited public records</span>
                  <h3 id="limited-records-title">Public links with details pending review</h3>
                </div>
                <span class="limited-records__count">{limitedPublicProjects.length}</span>
              </div>
              <div class="limited-records__list">
                {limitedPublicProjects.map((project) => (
                  <article key={project.id} class="limited-record">
                    <div class="min-w-0">
                      <h4>{project.title}</h4>
                      <p>{project.tagline}</p>
                    </div>
                    <div class="limited-record__actions">
                      <button
                        type="button"
                        onClick={(event) => openInspector(project, event)}
                        class="atlas-action"
                      >
                        Review note <span aria-hidden="true">↗</span>
                      </button>
                      {project.liveUrl && (
                        <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" class="atlas-action atlas-action--primary">
                          Public product <span aria-hidden="true">↗</span>
                        </a>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            </section>
          )}
        </div>
      )}

      {/* View Mode 2: Compact Matrix / Table */}
      {viewMode === 'table' && filteredProjects.length > 0 && (
        <div key="view-table" class="bento-card overflow-x-auto rounded-2xl animate-panel-enter" role="region" aria-label="Project catalog table" tabIndex={0}>
          <table class="w-full text-left text-xs border-collapse">
            <thead>
              <tr class="border-b border-(--border-subtle) bg-(--bg-surface-muted) font-mono text-[11px] text-(--ink-secondary) uppercase tracking-wider">
                <th class="py-3 px-4">System / Repository</th>
                <th class="py-3 px-3">Scope</th>
                <th class="py-3 px-3">Ecosystem</th>
                <th class="py-3 px-3">Account</th>
                <th class="py-3 px-3">Languages</th>
                <th class="py-3 px-3">Tests</th>
                <th class="py-3 px-4 text-right">Inspect &amp; Links</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-(--border-subtle)">
              {filteredProjects.map((p) => (
                <tr key={p.id} class="hover:bg-(--bg-canvas) transition-colors group">
                  <td class="py-3 px-4">
                    <button
                      type="button"
                      onClick={(event) => openInspector(p, event)}
                      class="text-left cursor-pointer"
                    >
                      <div class="font-bold text-(--ink-primary) group-hover:text-(--accent-signal) transition-colors">
                        {p.title}
                      </div>
                      <div class="text-[11px] text-(--ink-secondary) line-clamp-1">
                        {p.tagline}
                      </div>
                    </button>
                  </td>
                  <td class="py-3 px-3 font-mono text-[11px]">
                    {p.sourceVisibility === 'private-nda' ? 'Pending review' : (
                      <span class="px-1.5 py-0.5 rounded bg-(--bg-surface-muted) text-(--ink-primary) border border-(--border-subtle)">
                        {p.scopeTier}
                      </span>
                    )}
                  </td>
                  <td class="py-3 px-3 font-mono text-[11px] uppercase text-(--accent-signal)">
                    {p.ecosystem ?? 'Pending review'}
                  </td>
                  <td class="py-3 px-3 font-mono text-[11px] text-(--ink-secondary)">
                    {p.account ?? 'Pending review'}
                  </td>
                  <td class="py-3 px-3">
                    <div class="flex flex-wrap gap-1">
                      {p.languages.map((l) => (
                        <span
                          key={l}
                          class="text-[10px] font-mono px-1.5 py-0.5 rounded bg-(--bg-surface-muted) text-(--ink-primary)"
                        >
                          {l}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td class="py-3 px-3 font-mono text-[11px]">
                    {p.hasTestSuite ? (
                      <span class="text-(--accent-systems) font-semibold">
                        {p.testCount ? `${p.testCount}` : 'Yes'}
                      </span>
                    ) : (
                      <span class="text-(--ink-secondary)">&mdash;</span>
                    )}
                  </td>
                  <td class="py-3 px-4 font-mono text-[11px] whitespace-nowrap text-right">
                    <div class="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={(event) => openInspector(p, event)}
                        class="px-2 py-0.5 rounded bg-(--bg-surface-muted) hover:text-(--accent-signal) cursor-pointer"
                      >
                        Dossier
                      </button>
                      {p.caseStudySlug && (
                        <a
                          href={withBase(`/projects/${p.caseStudySlug}/`)}
                          class="text-(--accent-signal) hover:underline font-semibold"
                        >
                          Study &rarr;
                        </a>
                      )}
                      {p.primaryRepository && (
                        <a
                          href={p.primaryRepository.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          class="text-(--ink-secondary) hover:text-(--ink-primary)"
                        >
                          Repo ↗
                        </a>
                      )}
                      {p.liveUrl && (
                        <a href={p.liveUrl} target="_blank" rel="noopener noreferrer" class="text-(--accent-systems) hover:underline">
                          Live ↗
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

      {/* Slide-Over Quick-Inspect Dossier Drawer */}
      {inspectedProject && (
        <div
          class="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-xs"
          onClick={() => setInspectedProject(null)}
        >
          <div
            ref={drawerRef}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-labelledby="project-inspector-title"
            aria-describedby="project-inspector-summary"
            class="w-full max-w-lg h-full bg-(--bg-surface) border-l border-(--border-strong) shadow-2xl overflow-y-auto p-6 flex flex-col justify-between animate-drawer-in"
            onClick={(event) => event.stopPropagation()}
          >
            <div class="space-y-5">
              {/* Top Bar */}
              <div class="flex items-center justify-between pb-3 border-b border-(--border-subtle)">
                <div class="flex items-center gap-2 text-xs font-mono">
                  <span class="uppercase font-bold text-(--ink-secondary)">
                    {inspectedProject.sourceVisibility === 'private-nda'
                      ? 'NDA boundary · details pending review'
                      : inspectedProject.primaryLane
                        ? `${inspectedProject.primaryLane} • ${inspectedProject.scopeTier ?? 'scope pending'}`
                        : 'Details pending review'}{' '}
                  </span>
                </div>
                <button
                  ref={closeButtonRef}
                  type="button"
                  onClick={() => setInspectedProject(null)}
                  class="px-2 py-1 text-xs font-mono rounded-lg border border-(--border-subtle) text-(--ink-secondary) hover:text-(--ink-primary) cursor-pointer"
                  aria-label="Close project details"
                >
                  ESC &times;
                </button>
              </div>

              {/* Title & Summary */}
              <div>
                <h2 id="project-inspector-title" class="text-2xl font-extrabold text-(--ink-primary) tracking-tight">
                  {inspectedProject.title}
                </h2>
                <p class="text-xs font-mono text-(--accent-signal) mt-1">
                  {inspectedProject.tagline}
                </p>
                <p id="project-inspector-summary" class="text-sm text-(--ink-secondary) leading-relaxed mt-3">
                  {inspectedProject.summary}
                </p>
              </div>

              {/* Metrics */}
              {inspectedProject.metrics.length > 0 && (
                <div class="grid grid-cols-2 gap-2.5">
                  {inspectedProject.metrics.map((m) => (
                    <div
                      key={m.label}
                      class="p-3 rounded-xl bg-(--bg-canvas) border border-(--border-subtle)"
                    >
                      <div class="text-[10px] font-mono uppercase text-(--ink-secondary)">
                        {m.label}
                      </div>
                      <div class="text-base font-bold font-mono text-(--ink-primary) mt-0.5">
                        {m.value}
                      </div>
                      {m.detail && <p class="text-[10px] text-(--ink-secondary) mt-1 break-words">{m.detail}</p>}
                    </div>
                  ))}
                </div>
              )}

              {/* Ownership & Provenance */}
              <div class="p-4 rounded-xl bg-(--bg-canvas) border border-(--border-subtle) space-y-2 text-xs">
                {inspectedProject.sourceVisibility === 'private-nda' ? (
                  <p>Project role, team, and technical details are pending owner review.</p>
                ) : (
                  <div>
                    <strong class="text-(--ink-primary) font-mono">Account / Origin:</strong>{' '}
                    <span class="text-(--accent-systems) font-mono">{inspectedProject.account}</span>
                  </div>
                )}
                {inspectedProject.ownership && <div>
                  <strong class="text-(--ink-primary) font-mono">Ownership:</strong>{' '}
                  <span class="text-(--ink-secondary)">{inspectedProject.ownership}</span>
                </div>}
                {inspectedProject.teamContext && <div>
                  <strong class="text-(--ink-primary) font-mono">Team Context:</strong>{' '}
                  <span class="text-(--ink-secondary)">{inspectedProject.teamContext}</span>
                </div>}
                {inspectedProject.sourceVisibility !== 'private-nda' && !inspectedProject.ownership && !inspectedProject.teamContext && (
                  <p>Project-specific role and team wording is pending owner review.</p>
                )}
                {inspectedProject.hasTestSuite && (
                  <div>
                    <strong class="text-(--ink-primary) font-mono">Verification:</strong>{' '}
                    <span class="text-(--accent-systems) font-mono font-semibold">
                      {inspectedProject.testCount
                        ? `${inspectedProject.testCount}+ automated tests`
                        : 'Verified automated test suite'}
                    </span>
                  </div>
                )}
              </div>

              {/* Stack & Signal Layers */}
              {(inspectedProject.languages.length > 0 || inspectedProject.stack.length > 0) && <div>
                <div class="text-[11px] font-mono uppercase tracking-wider text-(--ink-secondary) mb-2">
                  Languages &amp; Architecture Stack
                </div>
                <div class="flex flex-wrap gap-1.5">
                  {inspectedProject.languages.map((l) => (
                    <span
                      key={l}
                      class="px-2 py-0.5 rounded-md bg-(--accent-systems-dim) text-(--accent-systems) text-xs font-mono font-semibold"
                    >
                      {l}
                    </span>
                  ))}
                  {inspectedProject.stack.map((s) => (
                    <span
                      key={s}
                      class="px-2 py-0.5 rounded-md bg-(--bg-surface-muted) text-(--ink-secondary) text-xs font-mono border border-(--border-subtle)"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </div>}

              {/* Secondary Repositories */}
              {inspectedProject.secondaryRepositories.length > 0 && (
                <div>
                  <div class="text-[11px] font-mono uppercase tracking-wider text-(--ink-secondary) mb-2">
                    Linked Companion Repositories
                  </div>
                  <div class="space-y-1.5">
                    {inspectedProject.secondaryRepositories.map((repo) => (
                      <a
                        key={repo.url}
                        href={repo.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        class="p-2.5 rounded-lg border border-(--border-subtle) bg-(--bg-canvas) hover:border-(--accent-signal) flex items-center justify-between text-xs font-mono transition-colors"
                      >
                        <span class="text-(--ink-primary) font-semibold">{repo.name}</span>
                        <span class="text-(--accent-signal)">GitHub ↗</span>
                      </a>
                    ))}
                  </div>
                </div>
              )}

              {/* Related Projects in Same Lane */}
              {relatedForInspected.length > 0 && inspectedProject.primaryLane && (
                <div>
                  <div class="text-[11px] font-mono uppercase tracking-wider text-(--ink-secondary) mb-2">
                    Related in {laneLabels[inspectedProject.primaryLane]}
                  </div>
                  <div class="grid grid-cols-1 gap-1.5">
                    {relatedForInspected.map((rel) => (
                      <button
                        key={rel.id}
                        type="button"
                        onClick={(event) => openInspector(rel, event)}
                        class="p-2 rounded-lg border border-(--border-subtle) bg-(--bg-canvas) hover:border-(--border-strong) text-left cursor-pointer transition-colors flex items-center justify-between"
                      >
                        <span class="text-xs font-semibold text-(--ink-primary)">{rel.title}</span>
                        <span class="text-[10px] font-mono text-(--ink-secondary)">
                          Inspect &rarr;
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Bottom Actions */}
            <div class="pt-5 mt-6 border-t border-(--border-subtle) flex flex-wrap items-center gap-2.5 text-xs font-mono">
              {inspectedProject.caseStudySlug && (
                <a
                  href={withBase(`/projects/${inspectedProject.caseStudySlug}/`)}
                  class="flex-1 text-center px-4 py-2.5 rounded-xl bg-(--accent-signal-solid) text-white font-bold hover:opacity-95"
                >
                  Open Case Study &rarr;
                </a>
              )}
              {inspectedProject.primaryRepository && (
                <a
                  href={inspectedProject.primaryRepository.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  class="flex-1 text-center px-4 py-2.5 rounded-xl border border-(--border-strong) bg-(--bg-canvas) text-(--ink-primary) hover:border-(--accent-signal)"
                >
                  Source on GitHub ↗
                </a>
              )}
              {inspectedProject.liveUrl && (
                <a
                  href={inspectedProject.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  class="flex-1 text-center px-4 py-2.5 rounded-xl border border-(--accent-systems)/40 bg-(--accent-systems-dim) text-(--accent-systems) font-semibold"
                >
                  Live App ↗
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
