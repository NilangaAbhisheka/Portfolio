'use client';

import { useEffect, useRef } from 'react';

/**
 * Progressively enhances `[data-reveal]` descendants inside the returned section ref.
 * Content is visible by default (no-JS / SSR safe) and only hidden with `.reveal-pending`
 * after `IntersectionObserver` initializes, then revealed once on intersection.
 */
export function useRevealOnScroll<T extends HTMLElement = HTMLElement>(
  depsKey: unknown = 0,
) {
  const containerRef = useRef<T>(null);

  useEffect(() => {
    const root = containerRef.current;
    if (!root) return;

    const targets = Array.from(
      root.querySelectorAll<HTMLElement>('[data-reveal]:not([data-revealed])'),
    );
    if (targets.length === 0) return;

    if (
      typeof IntersectionObserver === 'undefined' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      for (const el of targets) {
        el.dataset.revealed = 'true';
        el.classList.remove('reveal-pending');
      }
      return;
    }

    const pending = new Set<HTMLElement>();
    const revealElement = (el: HTMLElement) => {
      el.dataset.revealed = 'true';
      el.classList.remove('reveal-pending');
      pending.delete(el);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            revealElement(entry.target as HTMLElement);
            observer.unobserve(entry.target);
          }
        }
      },
      { rootMargin: '0px 0px -40px 0px', threshold: 0.01 },
    );

    let rafId = 0;
    const immediateReveal: HTMLElement[] = [];

    for (const el of targets) {
      const rect = el.getBoundingClientRect();
      el.classList.add('reveal-pending');
      pending.add(el);

      if (rect.top < window.innerHeight - 40 && rect.bottom > 0) {
        immediateReveal.push(el);
      } else {
        observer.observe(el);
      }
    }

    if (immediateReveal.length > 0) {
      rafId = window.requestAnimationFrame(() => {
        for (const el of immediateReveal) {
          revealElement(el);
        }
      });
    }

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      observer.disconnect();
      for (const el of pending) {
        el.classList.remove('reveal-pending');
      }
      pending.clear();
    };
  }, [depsKey]);

  return containerRef;
}
