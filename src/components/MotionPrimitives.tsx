'use client';

import React, { useEffect, useRef, useState } from 'react';

interface RevealProps {
  children: React.ReactNode;
  className?: string;
  delayMs?: number;
}

/**
 * Lightweight, GPU-composited scroll reveal.
 * Respects prefers-reduced-motion and never blocks initial visibility on SSR.
 */
export function Reveal({ children, className = '', delayMs = 0 }: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      const raf = requestAnimationFrame(() => setVisible(true));
      return () => cancelAnimationFrame(raf);
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{
        transitionDelay: visible ? `${delayMs}ms` : '0ms',
      }}
      className={`transition-[opacity,transform] duration-700 ease-out will-change-[opacity,transform] ${
        visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
      } ${className}`}
    >
      {children}
    </div>
  );
}

interface CountUpStatProps {
  value: number;
  suffix?: string;
  className?: string;
}

/**
 * One-time animated statistic counter using tabular numerals.
 * Immediately displays the final figure if prefers-reduced-motion is enabled.
 */
export function CountUpStat({
  value,
  suffix = '',
  className = '',
}: CountUpStatProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const [display, setDisplay] = useState<number>(value);
  const hasAnimated = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || hasAnimated.current) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      hasAnimated.current = true;
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !hasAnimated.current) {
          hasAnimated.current = true;
          const duration = 1100;
          const start = performance.now();
          const tick = (now: number) => {
            const t = Math.min(1, (now - start) / duration);
            const eased = 1 - Math.pow(1 - t, 3);
            setDisplay(Math.round(eased * value));
            if (t < 1) {
              requestAnimationFrame(tick);
            }
          };
          setDisplay(0);
          requestAnimationFrame(tick);
          observer.disconnect();
        }
      },
      { threshold: 0.35 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [value]);

  return (
    <span ref={ref} className={`tabular-stat ${className}`}>
      {display.toLocaleString()}
      {suffix}
    </span>
  );
}

/**
 * Subtle football pitch geometry watermark (touchlines, half-way line & center circle).
 */
export function PitchLinesBackdrop({
  className = '',
  opacity = 0.08,
}: {
  className?: string;
  opacity?: number;
}) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 1200 600"
      fill="none"
      preserveAspectRatio="xMidYMid slice"
      style={{ opacity }}
      className={`pointer-events-none select-none absolute inset-0 w-full h-full ${className}`}
    >
      <rect x="40" y="30" width="1120" height="540" stroke="currentColor" strokeWidth="1.5" />
      <line x1="600" y1="30" x2="600" y2="570" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="600" cy="300" r="95" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="600" cy="300" r="4" fill="currentColor" />
      <rect x="40" y="150" width="170" height="300" stroke="currentColor" strokeWidth="1.5" />
      <rect x="990" y="150" width="170" height="300" stroke="currentColor" strokeWidth="1.5" />
      <path d="M 210 230 A 75 75 0 0 1 210 370" stroke="currentColor" strokeWidth="1.5" />
      <path d="M 990 230 A 75 75 0 0 0 990 370" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}
