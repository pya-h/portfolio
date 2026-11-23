import { useState, useEffect, useMemo, useRef } from 'preact/hooks';

export interface CommandItem {
  id: string;
  title: string;
  subtitle: string;
  category: 'Case Study' | 'Focus Lane' | 'Repository' | 'Skill' | 'Page';
  href: string;
  external?: boolean;
  keywords: string;
}

interface Props {
  items: CommandItem[];
}

export default function CommandPalette({ items }: Props) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen((prev) => !prev);
      } else if (e.key === 'Escape' && open) {
        e.preventDefault();
        setOpen(false);
      }
    };

    const onOpenEvent = () => setOpen(true);
    const onBeforeSwap = () => {
      setOpen(false);
      document.body.style.overflow = '';
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('open-command-palette', onOpenEvent);
    document.addEventListener('astro:before-swap', onBeforeSwap);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('open-command-palette', onOpenEvent);
      document.removeEventListener('astro:before-swap', onBeforeSwap);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    setQuery('');
    setSelectedIndex(0);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const timer = window.setTimeout(() => inputRef.current?.focus(), 20);
    return () => {
      window.clearTimeout(timer);
      document.body.style.overflow = prevOverflow;
    };
  }, [open]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return items
        .filter((i) => i.category === 'Case Study' || i.category === 'Focus Lane' || i.category === 'Page')
        .slice(0, 12);
    }
    return items
      .filter((i) => {
        const hay = `${i.title} ${i.subtitle} ${i.category} ${i.keywords}`.toLowerCase();
        return hay.includes(q);
      })
      .slice(0, 14);
  }, [items, query]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  const handleKeyDownInModal = (e: KeyboardEvent) => {
    if (filtered.length === 0) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % filtered.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev - 1 + filtered.length) % filtered.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const target = listRef.current?.querySelectorAll<HTMLAnchorElement>('a')[selectedIndex];
      if (target) {
        setOpen(false);
        document.body.style.overflow = '';
        target.click();
      }
    }
  };

  const badgeColors: Record<CommandItem['category'], string> = {
    'Case Study': 'bg-(--accent-signal-dim) text-(--accent-signal)',
    'Focus Lane': 'bg-(--accent-systems-dim) text-(--accent-systems)',
    Repository: 'bg-(--bg-surface-muted) text-(--ink-secondary)',
    Skill: 'bg-(--accent-status-dim) text-(--accent-status)',
    Page: 'bg-(--accent-violet-dim) text-(--accent-violet)',
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        class="inline-flex items-center gap-2 px-2.5 h-8 rounded-lg border border-(--border-subtle) bg-(--bg-surface-muted) text-(--ink-secondary) hover:text-(--ink-primary) hover:border-(--border-strong) transition-colors cursor-pointer text-xs font-mono"
        aria-label="Open quick command palette (Ctrl+K or Cmd+K)"
        title="Quick jump across projects, case studies, lanes & skills (Ctrl+K)"
      >
        <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <circle cx="11" cy="11" r="8" />
          <path d="m21 21-4.3-4.3" />
        </svg>
        <span class="hidden sm:inline text-[11px]">Jump</span>
        <kbd class="hidden md:inline-block px-1 py-0.2 text-[10px] rounded bg-(--bg-canvas) border border-(--border-subtle) text-(--ink-secondary)">
          ⌘K
        </kbd>
      </button>

      {open && (
        <div
          class="fixed inset-0 z-50 flex items-start justify-center pt-[12vh] px-4 bg-black/60 backdrop-blur-xs"
          onClick={() => setOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Quick Navigation Command Palette"
        >
          <div
            class="w-full max-w-xl rounded-2xl border border-(--border-strong) bg-(--bg-surface) shadow-2xl overflow-hidden animate-modal-pop"
            onClick={(e) => e.stopPropagation()}
          >
            <div class="flex items-center gap-3 px-4 py-3 border-b border-(--border-subtle) bg-(--bg-surface-muted)/50">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="text-(--accent-signal) shrink-0" aria-hidden="true">
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.3-4.3" />
              </svg>
              <input
                ref={inputRef}
                type="text"
                value={query}
                onInput={(e) => setQuery((e.target as HTMLInputElement).value)}
                onKeyDown={handleKeyDownInModal}
                placeholder="Search projects, case studies, skills (e.g. Rust, Solana, Pyron, ML)..."
                aria-label="Search navigation entries"
                class="w-full bg-transparent text-sm text-(--ink-primary) placeholder-(--ink-secondary) focus:outline-hidden"
              />
              <button
                type="button"
                onClick={() => setOpen(false)}
                class="px-1.5 py-0.5 text-[10px] font-mono rounded border border-(--border-subtle) text-(--ink-secondary) hover:text-(--ink-primary) cursor-pointer"
              >
                ESC
              </button>
            </div>

            <div ref={listRef} class="max-h-[55vh] overflow-y-auto p-2 space-y-1">
              {filtered.length === 0 ? (
                <div class="py-10 text-center text-xs font-mono text-(--ink-secondary)">
                  No matches for "{query}". Try "Pyron", "Rust", "Vela", or "ResNet50".
                </div>
              ) : (
                filtered.map((item, idx) => {
                  const isActive = idx === selectedIndex;
                  return (
                    <a
                      key={item.id}
                      href={item.href}
                      target={item.external ? '_blank' : undefined}
                      rel={item.external ? 'noopener noreferrer' : undefined}
                      onClick={() => setOpen(false)}
                      onMouseEnter={() => setSelectedIndex(idx)}
                      class={`flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl transition-colors text-decoration-none ${
                        isActive
                          ? 'bg-(--accent-signal-dim) border border-(--accent-signal)/40'
                          : 'border border-transparent hover:bg-(--bg-surface-muted)'
                      }`}
                    >
                      <div class="min-w-0">
                        <div class="flex items-center gap-2">
                          <span class="text-xs font-bold text-(--ink-primary) truncate">
                            {item.title}
                          </span>
                          {item.external && (
                            <span class="text-[10px] font-mono text-(--ink-secondary)">↗</span>
                          )}
                        </div>
                        <div class="text-[11px] text-(--ink-secondary) truncate mt-0.5">
                          {item.subtitle}
                        </div>
                      </div>
                      <span
                        class={`px-2 py-0.5 rounded text-[10px] font-mono font-semibold shrink-0 ${
                          badgeColors[item.category]
                        }`}
                      >
                        {item.category}
                      </span>
                    </a>
                  );
                })
              )}
            </div>

            <div class="px-4 py-2 border-t border-(--border-subtle) bg-(--bg-canvas) flex items-center justify-between text-[10px] font-mono text-(--ink-secondary)">
              <div class="flex items-center gap-3">
                <span>↑↓ Navigate</span>
                <span>↵ Open</span>
                <span>ESC Close</span>
              </div>
              <span>{items.length} indexed entries</span>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
