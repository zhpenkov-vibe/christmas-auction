import { useEffect, useMemo, useRef, useState } from 'react';

/* Deterministic pseudo-random so layouts don't jump between renders. */
function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const BULB_COLORS = ['#ff4d5e', '#f4b740', '#5fd38d', '#fff6e5', '#ff8a5b'];

/** A string of twinkling lights across the top of the page: one bulb in each dip of the wire. */
export function Garland() {
  const bulbs = 18;
  return (
    <div className="garland" aria-hidden="true">
      <svg className="garland-wire" viewBox="0 0 100 10" preserveAspectRatio="none">
        <path d="M0 1 Q 2.78 10 5.56 1 T 11.1 1 T 16.7 1 T 22.2 1 T 27.8 1 T 33.3 1 T 38.9 1 T 44.4 1 T 50 1 T 55.6 1 T 61.1 1 T 66.7 1 T 72.2 1 T 77.8 1 T 83.3 1 T 88.9 1 T 94.4 1 T 100 1" />
      </svg>
      {Array.from({ length: bulbs }, (_, i) => (
        <span
          key={i}
          className="bulb"
          style={{
            left: `${((i + 0.5) / bulbs) * 100}%`,
            ['--c' as string]: BULB_COLORS[i % BULB_COLORS.length],
            ['--d' as string]: `${(i * 0.53) % 2.8}s`,
            ['--r' as string]: `${i % 2 ? 7 : -7}deg`,
          }}
        />
      ))}
    </div>
  );
}

/** Soft snowfall behind the content. */
export function Snow() {
  const flakes = useMemo(() => {
    const r = rng(1224);
    return Array.from({ length: 42 }, (_, i) => ({
      left: r() * 100,
      size: 3 + r() * 6,
      dur: 9 + r() * 12,
      delay: -r() * 20,
      drift: (r() - 0.5) * 120,
      star: i % 7 === 0,
      opacity: 0.35 + r() * 0.5,
    }));
  }, []);
  return (
    <div className="snow" aria-hidden="true">
      {flakes.map((f, i) =>
        f.star ? (
          <svg
            key={i}
            className="flake star"
            viewBox="0 0 24 24"
            style={{ left: `${f.left}%`, width: f.size * 2.4, height: f.size * 2.4, animationDuration: `${f.dur * 1.3}s`, animationDelay: `${f.delay}s`, ['--drift' as string]: `${f.drift}px`, opacity: f.opacity }}
          >
            <path d="M12 2v20M3.3 7l17.4 10M3.3 17L20.7 7M9 3.5l3 2.5 3-2.5M9 20.5l3-2.5 3 2.5" />
          </svg>
        ) : (
          <span
            key={i}
            className="flake"
            style={{ left: `${f.left}%`, width: f.size, height: f.size, animationDuration: `${f.dur}s`, animationDelay: `${f.delay}s`, ['--drift' as string]: `${f.drift}px`, opacity: f.opacity }}
          />
        ),
      )}
    </div>
  );
}

/** Our own little reindeer sleigh. It flies across the sky now and then; catch it for a surprise. */
function SleighArt() {
  const deer = (x: number) => (
    <g transform={`translate(${x} 0)`}>
      <ellipse cx="30" cy="30" rx="15" ry="7.5" />
      <path d="M17 27 L11 18" />
      <ellipse cx="9" cy="16.5" rx="5" ry="3.4" />
      <path d="M9 13 L6.5 5.5 M7.4 9 L3.5 6.5 M10.5 12.6 L13 5 M12.2 8.6 L16 6.4" fill="none" />
      <path d="M20 35 L13 43 M24 36 L21 45 M38 35 L44 42 M42 33 L48 39" fill="none" />
      <path d="M45 27 L49 24" fill="none" />
    </g>
  );
  return (
    <svg viewBox="0 0 186 56" width="186" height="56">
      <g fill="#f4b740" stroke="#f4b740" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
        {deer(0)}
        {deer(50)}
        <path d="M45 30 Q 78 36 116 33" fill="none" strokeWidth="1.4" />
        <path d="M114 22 h38 q12 0 14 -14 q4 0 4 4 q-2 22 -20 24 h-36 z" />
        <path d="M108 46 h58 q10 0 10 -10" fill="none" />
        <path d="M122 36 v10 M156 36 v10" fill="none" />
        <circle cx="128" cy="15" r="8" fill="#d7263d" stroke="#d7263d" />
      </g>
    </svg>
  );
}

export function Reindeer({ onCatch }: { onCatch: () => void }) {
  const [flight, setFlight] = useState<{ id: number; top: number; dur: number } | null>(null);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let n = 0;
    const schedule = (ms: number) => {
      timer.current = window.setTimeout(() => {
        n += 1;
        setFlight({ id: n, top: 64 + Math.random() * 120, dur: 9 + Math.random() * 5 });
        schedule(28000 + Math.random() * 32000);
      }, ms);
    };
    schedule(5000);
    return () => window.clearTimeout(timer.current);
  }, []);
  if (!flight) return null;
  return (
    <button
      key={flight.id}
      type="button"
      className="sleigh"
      aria-label="A reindeer sleigh flies by. Catch it!"
      style={{ top: flight.top, animationDuration: `${flight.dur}s` }}
      onAnimationEnd={() => setFlight(null)}
      onClick={() => {
        onCatch();
        setFlight(null);
      }}
    >
      <span className="sleigh-bob">
        <SleighArt />
      </span>
    </button>
  );
}

/** One-shot confetti burst. */
export function Burst({ count = 48 }: { count?: number }) {
  const bits = useMemo(() => {
    const r = rng(77);
    const colors = ['#d7263d', '#f4b740', '#fff6e5', '#5fd38d', '#ff8a5b'];
    return Array.from({ length: count }, () => ({
      x: (r() - 0.5) * 2,
      y: -0.4 - r() * 0.9,
      rot: r() * 720 - 360,
      w: 6 + r() * 6,
      h: 8 + r() * 10,
      c: colors[Math.floor(r() * colors.length)],
      delay: r() * 0.15,
    }));
  }, [count]);
  return (
    <div className="burst" aria-hidden="true">
      {bits.map((b, i) => (
        <i
          key={i}
          style={{
            width: b.w,
            height: b.h,
            background: b.c,
            animationDelay: `${b.delay}s`,
            ['--x' as string]: `${b.x * 220}px`,
            ['--y' as string]: `${b.y * 320}px`,
            ['--rot' as string]: `${b.rot}deg`,
          }}
        />
      ))}
    </div>
  );
}
