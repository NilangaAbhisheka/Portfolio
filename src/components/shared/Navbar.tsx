'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { Menu, X, Terminal, Search } from 'lucide-react';
import { personal } from '@/data/personal';
import { PORTFOLIO_EVENTS } from '@/lib/commandPalette';
import ThemeToggle from '@/components/shared/ThemeToggle';

const navItems = [
  { label: 'Projects', href: '#projects' },
  { label: 'Architecture', href: '#architecture' },
  { label: 'Tech Stack', href: '#skills' },
  { label: 'Timeline', href: '#timeline' },
  { label: 'Contact', href: '#contact' },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('');
  const cleanupNavScrollRef = useRef<(() => void) | null>(null);

  const navigateToHash = useCallback((href: string) => {
    cleanupNavScrollRef.current?.();
    if (href === '#hero') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    window.dispatchEvent(new CustomEvent(PORTFOLIO_EVENTS.prepareAnchor, { detail: { href } }));

    const initialTarget = document.querySelector(href);
    if (!initialTarget) return;

    initialTarget.scrollIntoView({ behavior: 'smooth' });

    const mainEl = document.querySelector('main') ?? document.body;
    let lastHeight = mainEl.getBoundingClientRect().height;
    let disposed = false;

    const cleanup = () => {
      if (disposed) return;
      disposed = true;
      resizeObserver.disconnect();
      window.removeEventListener('scrollend', onScrollEnd);
      window.removeEventListener('wheel', cleanup);
      window.removeEventListener('touchstart', cleanup);
      if (cleanupNavScrollRef.current === cleanup) {
        cleanupNavScrollRef.current = null;
      }
    };

    const onScrollEnd = () => {
      const currentTarget = document.querySelector(href);
      if (!currentTarget) {
        cleanup();
        return;
      }
      const rect = currentTarget.getBoundingClientRect();
      if (Math.abs(rect.top) <= 4) {
        cleanup();
      }
    };

    const resizeObserver = new ResizeObserver(() => {
      const nextHeight = mainEl.getBoundingClientRect().height;
      if (Math.abs(nextHeight - lastHeight) > 4) {
        lastHeight = nextHeight;
        document.querySelector(href)?.scrollIntoView({ behavior: 'smooth' });
      }
    });

    resizeObserver.observe(mainEl);
    window.addEventListener('scrollend', onScrollEnd, { passive: true });
    window.addEventListener('wheel', cleanup, { passive: true, once: true });
    window.addEventListener('touchstart', cleanup, { passive: true, once: true });
    cleanupNavScrollRef.current = cleanup;
  }, []);

  useEffect(() => {
    return () => cleanupNavScrollRef.current?.();
  }, []);

  useEffect(() => {
    const hash = window.location.hash;
    if (hash && navItems.some((item) => item.href === hash)) {
      navigateToHash(hash);
    }
    const onHashChange = () => {
      const nextHash = window.location.hash;
      if (nextHash && navItems.some((item) => item.href === nextHash)) {
        navigateToHash(nextHash);
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, [navigateToHash]);

  useEffect(() => {
    const onNavigateAnchor = (e: Event) => {
      const href = (e as CustomEvent<{ href?: string }>).detail?.href;
      if (!href) return;
      if (href === '#hero' || navItems.some((item) => item.href === href)) {
        setMobileOpen(false);
        navigateToHash(href);
      }
    };
    window.addEventListener(PORTFOLIO_EVENTS.navigateAnchor, onNavigateAnchor);
    return () => window.removeEventListener(PORTFOLIO_EVENTS.navigateAnchor, onNavigateAnchor);
  }, [navigateToHash]);

  const openCommandPalette = useCallback(() => {
    setMobileOpen(false);
    window.dispatchEvent(new CustomEvent(PORTFOLIO_EVENTS.openCommandPalette));
  }, []);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const ids = navItems.map((item) => item.href.slice(1));
    const updateActive = () => {
      const triggerY = window.innerHeight * 0.4;
      let current = '';
      for (const id of ids) {
        const el = document.getElementById(id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= triggerY && rect.bottom >= triggerY) {
          current = `#${id}`;
          break;
        }
      }
      setActiveSection(current);
    };

    updateActive();
    window.addEventListener('scroll', updateActive, { passive: true });
    window.addEventListener('resize', updateActive, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateActive);
      window.removeEventListener('resize', updateActive);
    };
  }, []);

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    setMobileOpen(false);
    navigateToHash(href);
  };

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-50 nav-enter transition-all duration-300 ${
          scrolled
            ? 'bg-[#0a0a0a]/80 backdrop-blur-xl border-b border-[#262626]'
            : 'bg-transparent'
        }`}
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <a
              href="#hero"
              onClick={(e) => {
                e.preventDefault();
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              aria-label={`nilanga.dev — ${personal.name}, back to top`}
              className="flex items-center gap-2 group shrink-0 whitespace-nowrap"
            >
              <div className="w-8 h-8 rounded border border-[#3b82f6]/40 bg-[#3b82f6]/10 flex items-center justify-center group-hover:border-[#3b82f6] group-hover:bg-[#3b82f6]/20 transition-all duration-200 shrink-0">
                <Terminal className="w-4 h-4 text-[#3b82f6]" />
              </div>
              <span className="font-mono text-sm text-white/80 group-hover:text-white transition-colors hidden sm:block whitespace-nowrap">
                nilanga.dev
              </span>
            </a>

            {/* Desktop nav */}
            <nav className="hidden md:flex items-center gap-1 shrink-0">
              {navItems.map((item) => {
                const isActive = activeSection === item.href;
                return (
                  <a
                    key={item.label}
                    href={item.href}
                    aria-current={isActive ? 'location' : undefined}
                    onClick={(e) => handleNavClick(e, item.href)}
                    className={`px-3 py-1.5 text-sm rounded-md transition-all duration-150 font-medium whitespace-nowrap shrink-0 ${
                      isActive
                        ? 'text-white bg-white/10'
                        : 'text-[#a1a1aa] hover:text-white hover:bg-white/5'
                    }`}
                  >
                    {item.label}
                  </a>
                );
              })}
              <button
                type="button"
                onClick={openCommandPalette}
                aria-label="Ctrl K — Open command palette"
                className="ml-2 inline-flex items-center gap-2 rounded-md border border-[#262626] bg-[#111111]/80 px-2.5 py-1.5 text-xs text-[#a1a1aa] hover:border-[#3b82f6]/50 hover:text-white transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3b82f6] whitespace-nowrap shrink-0"
              >
                <Search aria-hidden="true" className="w-3.5 h-3.5 shrink-0" />
                <span className="font-mono text-[10px] whitespace-nowrap">Ctrl K</span>
              </button>
              <ThemeToggle className="ml-1 h-8 w-8 shrink-0" />
              <a
                href={personal.links.resume}
                target="_blank"
                rel="noopener noreferrer"
                className="ml-1 px-3 py-1.5 text-sm font-medium text-[#3b82f6] border border-[#3b82f6]/40 rounded-md hover:bg-[#3b82f6]/10 hover:border-[#3b82f6] transition-all duration-150 whitespace-nowrap shrink-0"
              >
                Resume
              </a>
            </nav>

            {/* Mobile actions */}
            <div className="flex items-center gap-1 md:hidden">
              <ThemeToggle className="h-11 w-11 border-transparent bg-transparent rounded-lg hover:bg-white/5 hover:border-transparent" />
              <button
                type="button"
                onClick={openCommandPalette}
                className="flex h-11 w-11 items-center justify-center rounded-lg text-[#a1a1aa] hover:bg-white/5 hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3b82f6]"
                aria-label="Open command palette"
              >
                <Search className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() => setMobileOpen((v) => !v)}
                className="flex h-11 w-11 items-center justify-center rounded-lg text-[#a1a1aa] hover:bg-white/5 hover:text-white transition-colors"
                aria-label="Toggle menu"
                aria-expanded={mobileOpen}
              >
                {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed top-16 left-0 right-0 z-40 bg-[#111111] border-b border-[#262626] md:hidden nav-drawer-enter">
            <nav className="max-w-6xl mx-auto px-4 py-4 flex flex-col gap-1">
              {navItems.map((item) => {
                const isActive = activeSection === item.href;
                return (
                  <a
                    key={item.label}
                    href={item.href}
                    aria-current={isActive ? 'location' : undefined}
                    onClick={(e) => handleNavClick(e, item.href)}
                    className={`px-4 py-3 text-sm rounded-md transition-all duration-150 font-medium ${
                      isActive
                        ? 'text-white bg-white/10'
                        : 'text-[#a1a1aa] hover:text-white hover:bg-white/5'
                    }`}
                  >
                    {item.label}
                  </a>
                );
              })}
              <a
                href={personal.links.resume}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 px-4 py-3 text-sm font-medium text-[#3b82f6] border border-[#3b82f6]/40 rounded-md hover:bg-[#3b82f6]/10 text-center"
              >
                Download Resume
              </a>
            </nav>
        </div>
      )}
    </>
  );
}
