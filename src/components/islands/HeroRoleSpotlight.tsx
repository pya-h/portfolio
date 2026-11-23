import { useState } from 'preact/hooks';
import { withBase } from '../../utils/paths';

type LensId = 'protocols' | 'backend' | 'systems' | 'ml';

interface LensSpec {
  id: LensId;
  label: string;
  accent: string;
  title: string;
  pitch: string;
  highlights: { label: string; value: string }[];
  stack: string[];
  flagshipTitle: string;
  flagshipHref: string;
  laneHref: string;
}

const LENSES: LensSpec[] = [
  {
    id: 'protocols',
    label: 'Protocols',
    accent: 'var(--accent-signal)',
    title: 'Solana SVM, EVM & AMM Math',
    pitch: 'Solana program engineering, fixed-point mathematics, and continuous prediction market research.',
    highlights: [
      { label: 'Protocol work', value: 'Solana SVM' },
      { label: 'Research', value: 'Continuous markets' },
    ],
    stack: ['Rust', 'Solana', 'Anchor', 'Solidity', 'Fixed-Point'],
    flagshipTitle: 'DekantPM Case Study',
    flagshipHref: '/projects/dekant-pm/',
    laneHref: '/focus/protocols/',
  },
  {
    id: 'backend',
    label: 'Backend',
    accent: 'var(--accent-systems)',
    title: 'High-Concurrency APIs & Data',
    pitch: 'Go and Python services, data-backed products, policy engines, and real-time APIs.',
    highlights: [
      { label: 'Service languages', value: 'Go · Python' },
      { label: 'Core themes', value: 'Data · APIs' },
    ],
    stack: ['Go', 'Python', 'PostgreSQL', 'MySQL', 'Redis', 'SSE'],
    flagshipTitle: 'OnlinePricerBot Study',
    flagshipHref: '/projects/online-pricer-bot/',
    laneHref: '/focus/backend/',
  },
  {
    id: 'systems',
    label: 'Systems',
    accent: 'var(--accent-status)',
    title: 'Compilers, Indexers & Low-Level',
    pitch: 'Compiler pipelines, blockchain indexing, and systems tools built around Rust and C.',
    highlights: [
      { label: 'Compiler project', value: 'Rust → C11' },
      { label: 'Data systems', value: 'Indexing · streaming' },
    ],
    stack: ['Rust', 'C11', 'WASM', 'Tokio', 'C++', 'Linux'],
    flagshipTitle: 'Vela Compiler Study',
    flagshipHref: '/projects/vela/',
    laneHref: '/focus/systems/',
  },
  {
    id: 'ml',
    label: 'Applied ML',
    accent: 'var(--accent-violet)',
    title: 'Vision, Statistical Models & Analytics',
    pitch: 'ResNet50 breed classification, YOLOv4-tiny + KCF tracking, clinical regression, and Dash analytics.',
    highlights: [
      { label: 'Computer vision', value: 'ResNet50 · YOLO' },
      { label: 'Data & stats', value: 'scikit-learn · Dash' },
    ],
    stack: ['Python', 'Keras', 'OpenCV', 'scikit-learn', 'Dash'],
    flagshipTitle: 'Explore ML Catalog',
    flagshipHref: '/projects/?lane=ml',
    laneHref: '/focus/ml/',
  },
];

export default function HeroRoleSpotlight() {
  const [selected, setSelected] = useState<LensId>('protocols');
  const active = LENSES.find((l) => l.id === selected) || LENSES[0];

  return (
    <div class="atlas-panel role-lens p-5 sm:p-6 flex flex-col justify-between min-h-[20rem] overflow-hidden">
      <div>
        <div class="flex items-center justify-between gap-2 mb-3">
          <span class="text-[10px] font-mono uppercase tracking-wider text-(--ink-secondary) flex items-center gap-1.5">
            <span class="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: active.accent }}></span>
            <span>Interactive Role Lens</span>
          </span>
          <span class="text-[10px] font-mono text-(--accent-systems)">
            Quick Role Fit
          </span>
        </div>

        {/* Lens Switcher Tabs */}
        <div class="grid grid-cols-2 sm:grid-cols-4 gap-1 p-1 rounded-xl bg-(--bg-surface-muted) border border-(--border-subtle) mb-4" role="group" aria-label="Choose an engineering focus">
          {LENSES.map((lens) => {
            const isSel = lens.id === selected;
            return (
              <button
                key={lens.id}
                type="button"
                aria-pressed={isSel}
                onClick={() => setSelected(lens.id)}
                class={`py-1.5 px-2 rounded-lg text-xs font-mono cursor-pointer transition-all ${
                  isSel
                    ? 'bg-(--bg-surface) text-(--ink-primary) font-bold shadow-xs scale-[1.01]'
                    : 'text-(--ink-secondary) hover:text-(--ink-primary)'
                }`}
              >
                {lens.label}
              </button>
            );
          })}
        </div>

        {/* Animated Active Lens Details */}
        <div key={active.id} class="space-y-3 animate-panel-enter" aria-live="polite">
          <div>
            <h2 class="text-sm font-bold text-(--ink-primary)" style={{ color: active.accent }}>
              {active.title}
            </h2>
            <p class="text-xs text-(--ink-secondary) leading-relaxed mt-1">
              {active.pitch}
            </p>
          </div>

          <div class="grid grid-cols-2 gap-2">
            {active.highlights.map((m) => (
              <div
                key={m.label}
                class="p-2.5 rounded-xl bg-(--bg-canvas) border border-(--border-subtle)"
              >
                <div class="text-[10px] font-mono text-(--ink-secondary) uppercase truncate">
                  {m.label}
                </div>
                <div class="text-base font-extrabold font-mono text-(--ink-primary) tabular mt-0.5">
                  {m.value}
                </div>
              </div>
            ))}
          </div>

          <div class="flex flex-wrap gap-1.5 pt-1">
            {active.stack.map((tech) => (
              <a
                key={tech}
                href={withBase(`/projects/?q=${encodeURIComponent(tech)}`)}
                class="px-2 py-0.5 rounded-md text-[10px] font-mono bg-(--bg-surface-muted) text-(--ink-secondary) hover:text-(--ink-primary) border border-(--border-subtle) hover:border-(--accent-signal) transition-colors"
                title={`Filter Catalog by ${tech}`}
              >
                {tech}
              </a>
            ))}
          </div>
        </div>
      </div>

      {/* Connected Actions */}
      <div class="pt-4 mt-4 border-t border-(--border-subtle) flex items-center justify-between gap-2 text-xs font-mono">
        <a
          href={withBase(active.flagshipHref)}
          class="text-(--accent-signal) font-semibold hover:underline inline-flex items-center gap-1"
        >
          <span>{active.flagshipTitle}</span>
          <span>&rarr;</span>
        </a>
        <a
          href={withBase(active.laneHref)}
          class="px-2.5 py-1 rounded-lg bg-(--bg-surface-muted) hover:bg-(--accent-signal-dim) hover:text-(--accent-signal) text-(--ink-primary) text-[11px] transition-colors"
        >
          Enter Lane &rarr;
        </a>
      </div>
    </div>
  );
}
