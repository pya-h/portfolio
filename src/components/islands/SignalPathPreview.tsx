import { useState } from 'preact/hooks';

interface LayerInfo {
  id: 'program' | 'indexer' | 'api' | 'product';
  name: string;
  role: string;
  tech: string[];
  constraints: string;
  shipped: { title: string; desc: string; slug?: string }[];
}

const LAYERS: LayerInfo[] = [
  {
    id: 'program',
    name: '01 // Program',
    role: 'On-Chain Protocol & Smart Contracts',
    tech: ['Rust', 'Solana SVM', 'Anchor', 'Solidity / EVM', 'Fixed-Point Math'],
    constraints: 'Deterministic compute-budget limits, atomic reentrancy guards, memory layout serialization, zero-copy deserialization.',
    shipped: [
      { title: 'Pyron Protocol', desc: 'Isolated-margin lending on Solana ($2.4M peak TVL, Zenith audit)', slug: '/projects/pyron/' },
      { title: 'DekantPM', desc: 'Continuous AMM prediction market across 256 dynamic bins (Top 80 Colosseum)', slug: '/projects/dekant-pm/' },
      { title: 'dekantpm & bmmath', desc: 'Core LMSR & Bayesian belief distribution mathematical libraries', slug: '/projects/' },
    ],
  },
  {
    id: 'indexer',
    name: '02 // Indexer',
    role: 'Historical Catchup & State Reconciliation',
    tech: ['Rust', 'Tokio', 'SQLite / RocksDB', 'RPC Batch Replay', 'SSE Streaming'],
    constraints: 'Handling chain forks, transaction backfilling, asynchronous deduplication, and low-latency state caches.',
    shipped: [
      { title: 'Program Chronicle', desc: 'Solana transaction replay indexer and real-time SSE stream pipeline', slug: '/projects/program-chronicle/' },
      { title: 'DekantPM Indexer', desc: 'Reconstructing continuous market probability density from on-chain slot deltas', slug: '/projects/dekant-pm/' },
      { title: 'OnlinePricerBot Scraper', desc: 'High-frequency gold and currency rate indexing with direct DB indexing', slug: '/projects/online-pricer-bot/' },
    ],
  },
  {
    id: 'api',
    name: '03 // API & Service',
    role: 'High-Concurrency Backends & Oracle Proxies',
    tech: ['Go', 'Python (AsyncIO)', 'TypeScript (Node)', 'PostgreSQL', 'Redis'],
    constraints: 'Sub-millisecond fanout latency, strict hierarchical RBAC, rate-limiting, and resilient database transaction pooling.',
    shipped: [
      { title: 'PythPal', desc: 'Hermes price oracle cache proxy with sub-millisecond SSE broadcast', slug: '/projects/' },
      { title: 'AccessMan', desc: 'Policy-based RBAC engine verified by 220+ automated tests', slug: '/projects/' },
      { title: 'Coyab Exchange Backend', desc: 'Order routing, custodial ledger settlement, and liquidity balancing', slug: '/about/' },
    ],
  },
  {
    id: 'product',
    name: '04 // Product & Client',
    role: 'Responsive Web, Mobile & Developer Interfaces',
    tech: ['Preact / React', 'Swift (iOS)', 'Tailwind CSS', 'WebSockets', 'Canvas2D / WebGL'],
    constraints: 'Zero-flicker hydration, instant client-side state updates, accessible dual themes, and native mobile UI.',
    shipped: [
      { title: 'Omenium iOS Client', desc: 'Production decentralized trading app on Apple App Store', slug: 'https://apps.apple.com/ro/app/omenium/id6474731194' },
      { title: 'OnlinePricerBot', desc: 'Telegram financial bot serving 10,000+ registered active users', slug: '/projects/online-pricer-bot/' },
      { title: 'Vela Compiler & IDE', desc: 'Interactive compiler pipeline for systems programming language', slug: '/projects/vela/' },
    ],
  },
];

export default function SignalPathPreview() {
  const [activeLayer, setActiveLayer] = useState<LayerInfo['id']>('program');

  const current = LAYERS.find((l) => l.id === activeLayer) || LAYERS[0];

  return (
    <div class="rounded-xl border border-(--border-subtle) bg-(--bg-surface) p-4 sm:p-6 shadow-xs">
      <div class="flex items-center justify-between pb-3 mb-4 border-b border-(--border-subtle)">
        <div class="flex items-center gap-2">
          <span class="inline-block w-2 h-2 rounded-full bg-(--accent-signal) animate-pulse"></span>
          <span class="font-mono text-xs font-semibold uppercase tracking-wider text-(--ink-primary)">
            End-to-End Signal Path Architecture
          </span>
        </div>
        <span class="text-[11px] font-mono text-(--ink-secondary) hidden sm:inline">
          Click any stage to inspect shipped systems
        </span>
      </div>

      {/* Signal Flow Nodes */}
      <div class="grid grid-cols-2 md:grid-cols-4 gap-2 mb-6" role="tablist" aria-label="Signal Path Stages">
        {LAYERS.map((layer) => {
          const isSelected = layer.id === activeLayer;
          return (
            <button
              key={layer.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => setActiveLayer(layer.id)}
              class={`p-3 rounded-lg text-left transition-all border cursor-pointer relative ${
                isSelected
                  ? 'bg-(--accent-signal-dim) border-(--accent-signal) shadow-xs'
                  : 'bg-(--bg-surface-muted) border-(--border-subtle) hover:border-(--border-strong)'
              }`}
            >
              <div class="text-[11px] font-mono font-semibold text-(--ink-secondary) mb-1">
                {layer.name}
              </div>
              <div class="text-xs font-bold text-(--ink-primary) leading-snug">
                {layer.role.split('&')[0]}
              </div>
            </button>
          );
        })}
      </div>

      {/* Active Layer Inspector Panel */}
      <div class="rounded-lg bg-(--bg-canvas) border border-(--border-subtle) p-4">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 mb-3 border-b border-(--border-subtle)">
          <div>
            <h4 class="text-sm font-bold text-(--ink-primary) font-mono">
              {current.name} &mdash; <span class="text-(--accent-signal)">{current.role}</span>
            </h4>
            <p class="text-xs text-(--ink-secondary) mt-0.5">
              <strong class="text-(--ink-primary)">Critical constraints:</strong> {current.constraints}
            </p>
          </div>
          <div class="flex flex-wrap gap-1">
            {current.tech.map((t) => (
              <span key={t} class="text-[10px] font-mono px-2 py-0.5 rounded bg-(--bg-surface) text-(--ink-secondary) border border-(--border-subtle)">
                {t}
              </span>
            ))}
          </div>
        </div>

        <div>
          <div class="text-[11px] font-mono uppercase tracking-wider text-(--ink-secondary) mb-2">
            Verifiable Shipped Systems in This Layer:
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {current.shipped.map((item) => (
              <a
                key={item.title}
                href={item.slug}
                target={item.slug?.startsWith('http') ? '_blank' : undefined}
                rel={item.slug?.startsWith('http') ? 'noopener noreferrer' : undefined}
                class="p-2.5 rounded bg-(--bg-surface) border border-(--border-subtle) hover:border-(--accent-signal) transition-colors group block text-decoration-none"
              >
                <div class="text-xs font-semibold text-(--ink-primary) group-hover:text-(--accent-signal) flex items-center justify-between">
                  <span>{item.title}</span>
                  <span class="text-[10px] text-(--ink-secondary) group-hover:text-(--accent-signal)">↗</span>
                </div>
                <div class="text-[11px] text-(--ink-secondary) mt-1 line-clamp-2 leading-relaxed">
                  {item.desc}
                </div>
              </a>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
