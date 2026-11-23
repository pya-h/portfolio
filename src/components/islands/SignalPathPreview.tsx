import { useState, useEffect } from 'preact/hooks';

interface LayerInfo {
  id: 'program' | 'indexer' | 'api' | 'product';
  step: string;
  shortTitle: string;
  role: string;
  metricBadge: string;
  accentColor: string;
  tech: string[];
  constraints: string;
  catalogHref: string;
  shipped: { title: string; tag: string; desc: string; href: string; external?: boolean }[];
}

const LAYERS: LayerInfo[] = [
  {
    id: 'program',
    step: '01',
    shortTitle: 'Program',
    role: 'On-Chain Execution & Compilers',
    metricBadge: 'Compute & Math Bound',
    accentColor: 'var(--accent-signal)',
    tech: ['Rust', 'Solana SVM', 'Anchor', 'Solidity', 'Fixed-Point Math'],
    constraints: 'Deterministic compute-budget limits, zero-copy deserialization, atomic reentrancy guards, U64F64 fixed-point AMM rounding.',
    catalogHref: '/focus/protocols/',
    shipped: [
      {
        title: 'Pyron Protocol',
        tag: '$2.4M Peak TVL',
        desc: 'Isolated-margin lending on Solana (SVM), Zenith security audited.',
        href: '/projects/pyron/',
      },
      {
        title: 'DekantPM',
        tag: 'Top 80 / 2,857',
        desc: '17-instruction continuous prediction market across 256 dynamic bins.',
        href: '/projects/dekant-pm/',
      },
      {
        title: 'Vela Language',
        tag: '110+ Compiler Tests',
        desc: 'Dependency-free Rust compiler emitting portable C11 & WASM.',
        href: '/projects/vela/',
      },
    ],
  },
  {
    id: 'indexer',
    step: '02',
    shortTitle: 'Indexer',
    role: 'Slot Replay & Event Ingestion',
    metricBadge: '< 150ms State Sync',
    accentColor: 'var(--accent-systems)',
    tech: ['Rust', 'Tokio', 'SQLite WAL', 'Batch RPC Replay', 'SSE'],
    constraints: 'Chain reorg recovery, historical slot catchup seamlessly merging into live WebSocket streams without dropped events.',
    catalogHref: '/projects/program-chronicle/',
    shipped: [
      {
        title: 'Program Chronicle',
        tag: 'Catchup + SSE',
        desc: 'Solana SVM slot replay indexer and real-time event broadcaster.',
        href: '/projects/program-chronicle/',
      },
      {
        title: 'DekantPM Indexer',
        tag: '256-Bin Density',
        desc: 'Reconstructs continuous market curves directly from slot deltas.',
        href: '/projects/dekant-pm/',
      },
      {
        title: 'OnlinePricer Scraper',
        tag: '99.8% Uptime',
        desc: 'Fault-tolerant ingestion daemon with outlier sanity checks.',
        href: '/projects/online-pricer-bot/',
      },
    ],
  },
  {
    id: 'api',
    step: '03',
    shortTitle: 'API & Service',
    role: 'Low-Latency Proxies & Backends',
    metricBadge: '2.5M+ Monthly Req',
    accentColor: 'var(--accent-violet)',
    tech: ['Go', 'Python AsyncIO', 'TypeScript', 'PostgreSQL', 'MySQL', 'Redis'],
    constraints: 'Sub-millisecond cache fanout, raw SQL indexing without ORM overhead, strict RBAC policy evaluation, and rate-limiting.',
    catalogHref: '/focus/backend/',
    shipped: [
      {
        title: 'AccessMan',
        tag: '220+ Tests',
        desc: 'Hierarchical RBAC & policy engine verified with strict test suite.',
        href: '/projects/?q=AccessMan',
      },
      {
        title: 'PythPal Oracle Proxy',
        tag: 'Go REST + SSE',
        desc: 'In-memory Hermes price feed cache with real-time fanout.',
        href: '/projects/?q=PythPal',
      },
      {
        title: 'OnlinePricerBot API',
        tag: '< 2ms MySQL',
        desc: 'Hand-tuned query engine powering 2.5M requests per month.',
        href: '/projects/online-pricer-bot/',
      },
    ],
  },
  {
    id: 'product',
    step: '04',
    shortTitle: 'Product',
    role: 'Web, Mobile & Bot Interfaces',
    metricBadge: '10,000+ Live Users',
    accentColor: 'var(--accent-status)',
    tech: ['Preact / React', 'Swift (iOS)', 'Tailwind v4', 'WebGL', 'Telegram API'],
    constraints: 'Zero-flicker hydration, responsive client-side state updates, real-time WebSocket order books, accessible dual themes.',
    catalogHref: '/projects/',
    shipped: [
      {
        title: 'Omenium iOS App',
        tag: 'App Store Live',
        desc: 'Native Swift trading client engineered at Coyab / CoinIran.',
        href: 'https://apps.apple.com/ro/app/omenium/id6474731194',
        external: true,
      },
      {
        title: 'OnlinePricerBot UI',
        tag: '10,000+ Users',
        desc: 'High-concurrency Telegram bot for live currency and gold rates.',
        href: '/projects/online-pricer-bot/',
      },
      {
        title: 'Pyron Interface',
        tag: '6,000+ Wallets',
        desc: 'Production DeFi lending dashboard on Fogo/Solana.',
        href: 'https://pyron.fi',
        external: true,
      },
    ],
  },
];

export default function SignalPathPreview() {
  const [activeLayer, setActiveLayer] = useState<LayerInfo['id']>('program');
  const [autoCycle, setAutoCycle] = useState(true);

  useEffect(() => {
    if (!autoCycle) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setAutoCycle(false);
      return;
    }
    const timer = window.setInterval(() => {
      if (document.hidden) return;
      setActiveLayer((prev) => {
        const idx = LAYERS.findIndex((l) => l.id === prev);
        return LAYERS[(idx + 1) % LAYERS.length].id;
      });
    }, 5200);
    return () => window.clearInterval(timer);
  }, [autoCycle]);

  const handleSelect = (id: LayerInfo['id']) => {
    setAutoCycle(false);
    setActiveLayer(id);
  };

  const current = LAYERS.find((l) => l.id === activeLayer) || LAYERS[0];

  return (
    <div class="bento-card rounded-2xl p-4 sm:p-6 relative overflow-hidden">
      {/* Subtle Top Deck Header */}
      <div class="flex flex-wrap items-center justify-between gap-2 pb-4 mb-5 border-b border-(--border-subtle)">
        <div class="flex items-center gap-2.5">
          <span class="relative flex h-2.5 w-2.5">
            <span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-(--accent-systems) opacity-60"></span>
            <span class="relative inline-flex rounded-full h-2.5 w-2.5 bg-(--accent-systems)"></span>
          </span>
          <span class="font-mono text-xs font-bold uppercase tracking-wider text-(--ink-primary)">
            Interactive System Signal Path
          </span>
          <span class="hidden sm:inline-block px-2 py-0.5 rounded bg-(--bg-surface-muted) border border-(--border-subtle) text-[10px] font-mono text-(--ink-secondary)">
            Program &rarr; Indexer &rarr; API &rarr; Product
          </span>
        </div>

        <div class="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setAutoCycle((prev) => !prev)}
            class={`px-2 py-0.5 rounded-md text-[10px] font-mono border cursor-pointer transition-colors ${
              autoCycle
                ? 'bg-(--accent-systems-dim) border-(--accent-systems)/40 text-(--accent-systems)'
                : 'bg-(--bg-surface-muted) border-(--border-subtle) text-(--ink-secondary) hover:text-(--ink-primary)'
            }`}
            title="Toggle automatic stage cycle"
          >
            {autoCycle ? '● Auto-Trace ON' : '○ Auto-Trace PAUSED'}
          </button>

          <a
            href={current.catalogHref}
            class="text-[11px] font-mono text-(--accent-signal) hover:underline inline-flex items-center gap-1"
          >
            <span>Inspect {current.shortTitle}</span>
            <span>&rarr;</span>
          </a>
        </div>
      </div>

      {/* Connected Interactive Pipeline Nodes with Animated SVG Signal Traces */}
      <div class="relative mb-6">
        {/* Desktop SVG Signal Conduit Behind Nodes */}
        <svg
          class="hidden md:block absolute inset-x-0 top-1/2 -translate-y-1/2 w-full h-10 pointer-events-none z-0"
          viewBox="0 0 1000 40"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="signalGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stop-color="var(--accent-signal)" />
              <stop offset="35%" stop-color="var(--accent-systems)" />
              <stop offset="70%" stop-color="var(--accent-violet)" />
              <stop offset="100%" stop-color="var(--accent-status)" />
            </linearGradient>
          </defs>
          <line
            x1="120"
            y1="20"
            x2="880"
            y2="20"
            stroke="var(--border-strong)"
            stroke-width="2"
          />
          <line
            x1="120"
            y1="20"
            x2="880"
            y2="20"
            stroke="url(#signalGrad)"
            stroke-width="3"
            class="animate-signal-flow"
          />
        </svg>

        <div
          class="grid grid-cols-2 md:grid-cols-4 gap-3 relative z-10"
          role="tablist"
          aria-label="Signal Path Pipeline Stages"
        >
          {LAYERS.map((layer) => {
            const isSelected = layer.id === activeLayer;
            return (
              <button
                key={layer.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => handleSelect(layer.id)}
                class={`p-3.5 rounded-xl text-left transition-all duration-200 border cursor-pointer relative overflow-hidden group ${
                  isSelected
                    ? 'bg-(--bg-surface) border-(--accent-signal) shadow-lg ring-1 ring-(--accent-signal)/35 -translate-y-0.5'
                    : 'bg-(--bg-surface-muted) border-(--border-subtle) hover:border-(--border-strong) hover:bg-(--bg-surface)'
                }`}
              >
                <div class="flex items-center justify-between gap-2 mb-1.5">
                  <span
                    class="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded"
                    style={{
                      backgroundColor: isSelected ? 'var(--accent-signal-dim)' : 'var(--bg-canvas)',
                      color: isSelected ? layer.accentColor : 'var(--ink-secondary)',
                    }}
                  >
                    STAGE {layer.step}
                  </span>
                  <span
                    class={`w-2 h-2 rounded-full transition-transform ${
                      isSelected ? 'scale-125' : 'opacity-40 group-hover:opacity-80'
                    }`}
                    style={{
                      backgroundColor: layer.accentColor,
                      boxShadow: isSelected ? `0 0 10px ${layer.accentColor}` : 'none',
                    }}
                  ></span>
                </div>

                <div class="text-sm font-bold text-(--ink-primary) tracking-tight">
                  {layer.shortTitle}
                </div>
                <div class="text-[11px] font-mono text-(--ink-secondary) mt-0.5 truncate">
                  {layer.metricBadge}
                </div>

                {isSelected && (
                  <div
                    class="absolute bottom-0 inset-x-0 h-0.5"
                    style={{ backgroundColor: layer.accentColor }}
                  ></div>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Animated Active Layer Inspector Surface */}
      <div
        key={current.id}
        class="rounded-xl bg-(--bg-canvas) border border-(--border-subtle) p-4 sm:p-5 animate-panel-enter"
      >
        <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-4 mb-4 border-b border-(--border-subtle)">
          <div class="space-y-1 max-w-2xl">
            <div class="flex flex-wrap items-center gap-2">
              <span
                class="text-xs font-mono font-bold uppercase"
                style={{ color: current.accentColor }}
              >
                Layer {current.step} // {current.shortTitle}
              </span>
              <span class="text-xs text-(--ink-secondary)">&mdash;</span>
              <h3 class="text-sm font-bold text-(--ink-primary)">{current.role}</h3>
            </div>
            <p class="text-xs text-(--ink-secondary) leading-relaxed">
              <strong class="text-(--ink-primary)">Engineering Invariants:</strong> {current.constraints}
            </p>
          </div>

          <div class="flex flex-wrap gap-1.5 lg:justify-end">
            {current.tech.map((t) => (
              <a
                key={t}
                href={`/projects/?q=${encodeURIComponent(t.split(' ')[0])}`}
                class="text-[10px] font-mono px-2 py-0.5 rounded-md bg-(--bg-surface) text-(--ink-secondary) hover:text-(--ink-primary) border border-(--border-subtle) hover:border-(--accent-signal) transition-colors"
                title={`Filter catalog by ${t}`}
              >
                {t}
              </a>
            ))}
          </div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-3">
          {current.shipped.map((item) => (
            <a
              key={item.title}
              href={item.href}
              target={item.external ? '_blank' : undefined}
              rel={item.external ? 'noopener noreferrer' : undefined}
              class="p-3.5 rounded-xl bg-(--bg-surface) border border-(--border-subtle) hover:border-(--accent-signal) transition-all group block text-decoration-none hover:-translate-y-0.5 hover:shadow-md"
            >
              <div class="flex items-center justify-between gap-2 mb-1">
                <span class="text-xs font-bold text-(--ink-primary) group-hover:text-(--accent-signal) transition-colors">
                  {item.title}
                </span>
                <span class="text-[10px] font-mono px-1.5 py-0.5 rounded bg-(--bg-surface-muted) text-(--accent-systems) shrink-0">
                  {item.tag}
                </span>
              </div>
              <p class="text-[11px] text-(--ink-secondary) leading-relaxed line-clamp-2">
                {item.desc}
              </p>
              <div class="mt-2 text-[10px] font-mono text-(--accent-signal) opacity-80 group-hover:opacity-100 flex items-center gap-1">
                <span>{item.external ? 'Open live product ↗' : 'Inspect architecture →'}</span>
              </div>
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}
