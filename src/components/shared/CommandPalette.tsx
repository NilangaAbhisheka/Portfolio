'use client';

import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowUpRight,
  Clock,
  Compass,
  FileText,
  FolderKanban,
  Home,
  Layers,
  Mail,
  Network,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { FaGithub, FaLinkedin } from 'react-icons/fa';
import { personal } from '@/data/personal';
import { projects } from '@/data/projects';
import {
  buildCommands,
  filterCommands,
  groupCommands,
  isEditableTarget,
  PORTFOLIO_EVENTS,
  type CommandItem,
} from '@/lib/commandPalette';

const emptySubscribe = () => () => {};

function CommandIcon({ item }: { item: CommandItem }) {
  const cls = 'w-4 h-4 shrink-0';
  if (item.id === 'nav-home') return <Home className={cls} />;
  if (item.id === 'nav-skills') return <Layers className={cls} />;
  if (item.id === 'nav-projects') return <FolderKanban className={cls} />;
  if (item.id === 'nav-architecture') return <Network className={cls} />;
  if (item.id === 'nav-timeline') return <Clock className={cls} />;
  if (item.id === 'nav-contact') return <Mail className={cls} />;
  if (item.id === 'action-resume') return <FileText className={cls} />;
  if (item.id === 'action-github') return <FaGithub className={cls} />;
  if (item.id === 'action-linkedin') return <FaLinkedin className={cls} />;
  if (item.group === 'Projects') return <Sparkles className={cls} />;
  return <Compass className={cls} />;
}

export default function CommandPalette() {
  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);

  const baseId = useId();
  const titleId = `${baseId}-title`;
  const descId = `${baseId}-desc`;
  const listboxId = `${baseId}-listbox`;

  const inputRef = useRef<HTMLInputElement>(null);
  const previousActiveElementRef = useRef<HTMLElement | null>(null);
  const shouldRestoreFocusRef = useRef(true);
  const optionRefs = useRef<Map<string, HTMLButtonElement>>(new Map());

  const allCommands = useMemo(() => buildCommands(projects, personal), []);
  const filteredCommands = useMemo(
    () => filterCommands(allCommands, query),
    [allCommands, query],
  );
  const groupedCommands = useMemo(
    () => groupCommands(filteredCommands),
    [filteredCommands],
  );

  // Build flat render-order list so ArrowUp/ArrowDown match visual order
  const flatCommands = useMemo(
    () => groupedCommands.flatMap((section) => section.items),
    [groupedCommands],
  );

  const clampedActiveIndex =
    flatCommands.length > 0 ? Math.min(activeIndex, flatCommands.length - 1) : -1;
  const activeCommand =
    clampedActiveIndex >= 0 ? flatCommands[clampedActiveIndex] : undefined;

  const isMac =
    isClient &&
    typeof navigator !== 'undefined' &&
    /mac|iphone|ipad|ipod/i.test(navigator.platform || navigator.userAgent);

  const openPalette = useCallback(() => {
    previousActiveElementRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    shouldRestoreFocusRef.current = true;
    setQuery('');
    setActiveIndex(0);
    setOpen(true);
  }, []);

  const closePalette = useCallback((restoreFocus = true) => {
    shouldRestoreFocusRef.current = restoreFocus;
    setOpen(false);
  }, []);

  const executeCommand = useCallback(
    (item: CommandItem) => {
      if (item.action.type === 'navigate') {
        closePalette(true);
        window.dispatchEvent(
          new CustomEvent(PORTFOLIO_EVENTS.navigateAnchor, {
            detail: { href: item.action.href },
          }),
        );
        return;
      }

      if (item.action.type === 'project') {
        // Let ProjectModal manage focus once it opens instead of racing restoration
        closePalette(false);
        window.dispatchEvent(
          new CustomEvent(PORTFOLIO_EVENTS.navigateAnchor, {
            detail: { href: item.action.href },
          }),
        );
        window.dispatchEvent(
          new CustomEvent(PORTFOLIO_EVENTS.openProject, {
            detail: { slug: item.action.slug },
          }),
        );
        return;
      }

      if (item.action.type === 'external') {
        window.open(item.action.url, '_blank', 'noopener,noreferrer');
        closePalette(true);
      }
    },
    [closePalette],
  );

  // Global Ctrl+K / Cmd+K shortcut and custom open trigger
  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      if (
        e.repeat ||
        e.altKey ||
        e.shiftKey ||
        !(e.ctrlKey || e.metaKey) ||
        e.key.toLowerCase() !== 'k'
      ) {
        return;
      }

      if (!open && isEditableTarget(e.target)) {
        return;
      }

      if (!open && document.querySelector('[role="dialog"]')) {
        return;
      }

      e.preventDefault();
      if (open) {
        closePalette(true);
      } else {
        openPalette();
      }
    };

    const handleCustomOpen = () => {
      if (!open && !document.querySelector('[role="dialog"]')) {
        openPalette();
      }
    };

    window.addEventListener('keydown', handleGlobalKeyDown);
    window.addEventListener(PORTFOLIO_EVENTS.openCommandPalette, handleCustomOpen);
    return () => {
      window.removeEventListener('keydown', handleGlobalKeyDown);
      window.removeEventListener(PORTFOLIO_EVENTS.openCommandPalette, handleCustomOpen);
    };
  }, [open, openPalette, closePalette]);

  // Body scroll lock, main inert state, focus entry, and focus restoration
  useEffect(() => {
    if (!open) return;

    const prevOverflow = document.body.style.overflow;
    const prevPaddingRight = document.body.style.paddingRight;
    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;

    document.body.style.overflow = 'hidden';
    if (scrollbarWidth > 0) {
      document.body.style.paddingRight = `${scrollbarWidth}px`;
    }

    const mainEl = document.querySelector('main');
    const prevMainInert = mainEl?.inert ?? false;
    const prevMainAriaHidden = mainEl?.getAttribute('aria-hidden') ?? null;
    if (mainEl) {
      mainEl.inert = true;
      mainEl.setAttribute('aria-hidden', 'true');
    }

    const focusRaf = window.requestAnimationFrame(() => {
      inputRef.current?.focus();
    });

    return () => {
      window.cancelAnimationFrame(focusRaf);
      document.body.style.overflow = prevOverflow;
      document.body.style.paddingRight = prevPaddingRight;

      if (mainEl) {
        mainEl.inert = prevMainInert;
        if (prevMainAriaHidden === null) {
          mainEl.removeAttribute('aria-hidden');
        } else {
          mainEl.setAttribute('aria-hidden', prevMainAriaHidden);
        }
      }

      if (shouldRestoreFocusRef.current) {
        const prevFocus = previousActiveElementRef.current;
        if (prevFocus && prevFocus.isConnected) {
          prevFocus.focus();
        }
      }
      previousActiveElementRef.current = null;
    };
  }, [open]);

  // Keep active item visible when navigating with keyboard
  useEffect(() => {
    if (!open || !activeCommand) return;
    const el = optionRefs.current.get(activeCommand.id);
    if (el && typeof el.scrollIntoView === 'function') {
      el.scrollIntoView({ block: 'nearest' });
    }
  }, [open, activeCommand]);

  const handlePaletteKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      closePalette(true);
      return;
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (flatCommands.length === 0) return;
      setActiveIndex((prev) => (prev + 1) % flatCommands.length);
      return;
    }

    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (flatCommands.length === 0) return;
      setActiveIndex((prev) =>
        prev <= 0 ? flatCommands.length - 1 : prev - 1,
      );
      return;
    }

    if (e.key === 'Enter' && activeCommand) {
      e.preventDefault();
      executeCommand(activeCommand);
    }
  };

  if (!isClient || !open) return null;

  const activeOptionId = activeCommand
    ? `${baseId}-opt-${activeCommand.id}`
    : undefined;

  return createPortal(
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-[60] bg-black/75 backdrop-blur-sm"
        aria-hidden="true"
        onClick={() => closePalette(true)}
      />

      {/* Dialog wrapper */}
      <div
        className="fixed inset-0 z-[60] flex items-start justify-center p-3 pt-[10vh] sm:p-6 sm:pt-[14vh] pointer-events-none"
        onKeyDown={handlePaletteKeyDown}
      >
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          aria-describedby={descId}
          tabIndex={-1}
          className="cmd-palette-enter pointer-events-auto w-full max-w-xl overflow-hidden rounded-2xl border border-[#262626] bg-[#111111]/95 backdrop-blur-xl shadow-2xl outline-none"
          onClick={(e) => e.stopPropagation()}
        >
          <h2 id={titleId} className="sr-only">
            Command Palette
          </h2>
          <p id={descId} className="sr-only">
            Search portfolio sections, projects, and quick actions. Use arrow keys to navigate, Enter to select, and Escape to close.
          </p>

          {/* Search input row */}
          <div className="flex items-center gap-3 border-b border-[#262626] px-4 py-3">
            <Search aria-hidden="true" className="h-4 w-4 shrink-0 text-[#a1a1aa]" />
            <input
              ref={inputRef}
              type="text"
              role="combobox"
              aria-expanded="true"
              aria-controls={listboxId}
              aria-activedescendant={activeOptionId}
              aria-autocomplete="list"
              aria-label="Search commands"
              placeholder="Jump to section, project, or action..."
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setActiveIndex(0);
              }}
              className="w-full bg-transparent text-sm text-white placeholder-[#a1a1aa] outline-none font-sans"
            />
            <button
              type="button"
              onClick={() => closePalette(true)}
              aria-label="Close command palette"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[#a1a1aa] hover:bg-white/10 hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3b82f6]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Live result count announcement */}
          <div className="sr-only" aria-live="polite" aria-atomic="true">
            {flatCommands.length === 0
              ? 'No matching commands'
              : `${flatCommands.length} command${flatCommands.length === 1 ? '' : 's'} available`}
          </div>

          {/* Results list */}
          <div
            id={listboxId}
            role="listbox"
            aria-label="Command results"
            className="max-h-[min(60vh,420px)] overflow-y-auto overscroll-contain p-2"
          >
            {groupedCommands.length === 0 ? (
              <div className="py-12 text-center">
                <p className="font-mono text-sm text-[#a1a1aa]">
                  No commands match &quot;{query}&quot;
                </p>
                <p className="mt-1.5 text-xs text-[#71717a]">
                  Try searching for a section, technology, project name, or résumé.
                </p>
              </div>
            ) : (
              groupedCommands.map(({ group, items }) => {
                const groupLabelId = `${baseId}-group-${group.replace(/\s+/g, '-').toLowerCase()}`;
                return (
                  <div
                    key={group}
                    role="group"
                    aria-labelledby={groupLabelId}
                    className="mb-2 last:mb-0"
                  >
                    <p
                      id={groupLabelId}
                      className="px-2.5 py-1.5 text-[10px] font-mono uppercase tracking-widest text-[#71717a]"
                    >
                      {group}
                    </p>
                    <div className="space-y-0.5">
                      {items.map((item) => {
                        const flatIdx = flatCommands.findIndex(
                          (entry) => entry.id === item.id,
                        );
                        const isSelected = flatIdx === clampedActiveIndex;
                        const optionId = `${baseId}-opt-${item.id}`;

                        return (
                          <button
                            key={item.id}
                            id={optionId}
                            ref={(el) => {
                              if (el) optionRefs.current.set(item.id, el);
                              else optionRefs.current.delete(item.id);
                            }}
                            type="button"
                            role="option"
                            aria-selected={isSelected}
                            onMouseEnter={() => setActiveIndex(flatIdx)}
                            onClick={() => executeCommand(item)}
                            className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left transition-colors outline-none ${
                              isSelected
                                ? 'bg-[#3b82f6]/20 text-white ring-1 ring-[#3b82f6]/40'
                                : 'text-[#d4d4d8] hover:bg-white/5 hover:text-white'
                            }`}
                          >
                            <span
                              className={
                                isSelected ? 'text-[#60a5fa]' : 'text-[#a1a1aa]'
                              }
                            >
                              <CommandIcon item={item} />
                            </span>
                            <span className="min-w-0 flex-1">
                              <span className="block truncate text-sm font-medium">
                                {item.label}
                              </span>
                              <span className="block truncate text-xs text-[#a1a1aa]">
                                {item.description}
                              </span>
                            </span>
                            {item.meta && (
                              <span className="hidden sm:inline-block shrink-0 rounded border border-[#262626] bg-[#0a0a0a]/80 px-1.5 py-0.5 font-mono text-[10px] text-[#a1a1aa]">
                                {item.meta}
                              </span>
                            )}
                            {item.action.type === 'external' && (
                              <ArrowUpRight
                                aria-hidden="true"
                                className="h-3.5 w-3.5 shrink-0 text-[#a1a1aa]"
                              />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Footer hints */}
          <div className="flex items-center justify-between border-t border-[#262626] bg-[#0a0a0a]/60 px-4 py-2 text-[10px] font-mono text-[#a1a1aa]">
            <div className="flex items-center gap-3">
              <span>↑↓ Navigate</span>
              <span>↵ Select</span>
              <span>Esc Close</span>
            </div>
            <span className="hidden sm:inline-block rounded border border-[#262626] bg-[#111111] px-1.5 py-0.5">
              {isMac ? '⌘ K' : 'Ctrl K'}
            </span>
          </div>
        </div>
      </div>
    </>,
    document.body,
  );
}
