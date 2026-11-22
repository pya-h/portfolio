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
      {/* Micro-Tabs Header */}
      <div class="flex items-center gap-1 border-b border-(--border-subtle) pb-1.5 mb-3" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'summary'}
          onClick={() => setTab('summary')}
          class={`px-2 py-0.5 text-[11px] font-mono font-medium rounded cursor-pointer transition-colors ${
            tab === 'summary'
              ? 'bg-(--accent-signal-dim) text-(--accent-signal) font-semibold'
              : 'text-(--ink-secondary) hover:text-(--ink-primary)'
          }`}
        >
          Summary
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'architecture'}
          onClick={() => setTab('architecture')}
          class={`px-2 py-0.5 text-[11px] font-mono font-medium rounded cursor-pointer transition-colors ${
            tab === 'architecture'
              ? 'bg-(--accent-signal-dim) text-(--accent-signal) font-semibold'
              : 'text-(--ink-secondary) hover:text-(--ink-primary)'
          }`}
        >
          Architecture
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'ownership'}
          onClick={() => setTab('ownership')}
          class={`px-2 py-0.5 text-[11px] font-mono font-medium rounded cursor-pointer transition-colors ${
            tab === 'ownership'
              ? 'bg-(--accent-signal-dim) text-(--accent-signal) font-semibold'
              : 'text-(--ink-secondary) hover:text-(--ink-primary)'
          }`}
        >
          Ownership & Proof
        </button>
      </div>

      {/* Tab Content */}
      <div class="min-h-[75px] text-xs">
        {tab === 'summary' && (
          <div class="space-y-3">
            <p class="text-(--ink-secondary) leading-relaxed">
              {summary}
            </p>
            {metrics.length > 0 && (
              <div class="flex flex-wrap gap-2 pt-1">
                {metrics.map((m) => (
                  <span
                    key={m.label}
                    class="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-(--bg-surface-muted) text-(--ink-primary) border border-(--border-subtle) font-mono text-[11px]"
                  >
                    <span class="text-(--ink-secondary)">{m.label}:</span>
                    <strong class="text-(--accent-signal)">{m.value}</strong>
                  </span>
                ))}
              </div>
            )}
          </div>
        )}

        {tab === 'architecture' && (
          <div class="space-y-2">
            <div>
              <span class="text-[11px] font-mono text-(--ink-secondary) uppercase tracking-wider block mb-1">
                Core Stack & Languages:
              </span>
              <div class="flex flex-wrap gap-1.5">
                {languages.map((l) => (
                  <span key={l} class="px-2 py-0.5 rounded bg-(--accent-systems-dim) text-(--accent-systems) font-mono text-[11px] font-semibold">
                    {l}
                  </span>
                ))}
                {stack.map((s) => (
                  <span key={s} class="px-2 py-0.5 rounded bg-(--bg-surface-muted) text-(--ink-secondary) font-mono text-[11px] border border-(--border-subtle)">
                    {s}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}

        {tab === 'ownership' && (
          <div class="space-y-1.5 text-xs text-(--ink-secondary)">
            <p>
              <strong class="text-(--ink-primary)">Role:</strong> {ownership}
            </p>
            <p>
              <strong class="text-(--ink-primary)">Team:</strong> {teamContext}
            </p>
            {hasTestSuite && (
              <p>
                <strong class="text-(--ink-primary)">Automated Verification:</strong>{' '}
                <span class="text-(--accent-systems) font-semibold">
                  {testCount ? `${testCount}+ tests verified` : 'Automated test suite'}
                </span>
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
