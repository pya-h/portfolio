import { useState } from 'preact/hooks';

interface Props {
  summary: string;
  stack: string[];
  languages: string[];
  ownership: string;
  teamContext: string;
  metrics: { label: string; value: string; detail?: string }[];
  testCount?: number;
  hasTestSuite: boolean;
}

export default function ProjectCardTabs({
  summary,
  stack,
  languages,
  ownership,
  teamContext,
  metrics,
  testCount,
  hasTestSuite,
}: Props) {
  const [tab, setTab] = useState<'summary' | 'architecture' | 'ownership'>('summary');

  return (
    <div class="mt-4">
      {/* Segmented Pill Tabs */}
      <div
        class="inline-flex items-center gap-1 p-1 rounded-lg bg-(--bg-surface-muted) border border-(--border-subtle) mb-3"
        role="tablist"
      >
        {[
          { id: 'summary', label: 'Overview' },
          { id: 'architecture', label: 'Stack' },
          { id: 'ownership', label: 'Ownership & Proof' },
        ].map((item) => {
          const isActive = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setTab(item.id as any)}
              class={`px-2.5 py-1 text-[11px] font-mono rounded-md cursor-pointer transition-all ${
                isActive
                  ? 'bg-(--bg-surface) text-(--ink-primary) font-semibold shadow-xs'
                  : 'text-(--ink-secondary) hover:text-(--ink-primary)'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      <div key={tab} class="min-h-[82px] text-xs animate-panel-enter">
        {tab === 'summary' && (
          <div class="space-y-3">
            <p class="text-(--ink-secondary) leading-relaxed">
              {summary}
            </p>
            {metrics.length > 0 && (
              <div class="flex flex-wrap gap-1.5 pt-1">
                {metrics.map((m) => (
                  <span
                    key={m.label}
                    class="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-(--bg-canvas) text-(--ink-primary) border border-(--border-subtle) font-mono text-[11px]"
                  >
                    <span class="text-(--ink-secondary)">{m.label}:</span>
                    <strong class="text-(--accent-signal) tabular">{m.value}</strong>
                  </span>
                ))}
              </div>
            )}
          </div>
        )}

        {tab === 'architecture' && (
          <div class="space-y-2">
            <span class="text-[10px] font-mono text-(--ink-secondary) uppercase tracking-wider block">
              Click any tag to filter Catalog:
            </span>
            <div class="flex flex-wrap gap-1.5">
              {languages.map((l) => (
                <a
                  key={l}
                  href={`/projects/?q=${encodeURIComponent(l)}`}
                  class="px-2 py-0.5 rounded-md bg-(--accent-systems-dim) text-(--accent-systems) hover:ring-1 hover:ring-(--accent-systems) font-mono text-[11px] font-semibold transition-all"
                >
                  {l}
                </a>
              ))}
              {stack.map((s) => (
                <a
                  key={s}
                  href={`/projects/?q=${encodeURIComponent(s.split(' ')[0])}`}
                  class="px-2 py-0.5 rounded-md bg-(--bg-canvas) text-(--ink-secondary) hover:text-(--ink-primary) font-mono text-[11px] border border-(--border-subtle) hover:border-(--accent-signal) transition-colors"
                >
                  {s}
                </a>
              ))}
            </div>
          </div>
        )}

        {tab === 'ownership' && (
          <div class="space-y-1.5 text-xs text-(--ink-secondary) bg-(--bg-canvas) p-3 rounded-lg border border-(--border-subtle)">
            <p>
              <strong class="text-(--ink-primary)">Role:</strong> {ownership}
            </p>
            <p>
              <strong class="text-(--ink-primary)">Team Context:</strong> {teamContext}
            </p>
            {hasTestSuite && (
              <p>
                <strong class="text-(--ink-primary)">Verification:</strong>{' '}
                <span class="text-(--accent-systems) font-mono font-semibold">
                  {testCount ? `${testCount}+ automated tests` : 'Verified test suite'}
                </span>
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
