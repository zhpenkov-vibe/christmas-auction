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

/** A string of twinkling lights across the top. One bulb in each dip of the wire; click one to switch it off and on. */
export function Garland() {
  const bulbs = 18;
  const [off, setOff] = useState<Set<number>>(() => new Set());
  const toggle = (i: number) =>
    setOff((prev) => {
      const next = new Set(prev);
      if (next.has(i)) next.delete(i);
      else next.add(i);
      return next;
    });
  return (
    <div className="garland" aria-hidden="true">
      <svg className="garland-wire" viewBox="0 0 100 10" preserveAspectRatio="none">
        <path d="M0 1 Q 2.78 10 5.56 1 T 11.1 1 T 16.7 1 T 22.2 1 T 27.8 1 T 33.3 1 T 38.9 1 T 44.4 1 T 50 1 T 55.6 1 T 61.1 1 T 66.7 1 T 72.2 1 T 77.8 1 T 83.3 1 T 88.9 1 T 94.4 1 T 100 1" />
      </svg>
      {Array.from({ length: bulbs }, (_, i) => (
        <span
          key={i}
          className={`bulb${off.has(i) ? ' off' : ''}`}
          onClick={() => toggle(i)}
          style={{
            left: `${((i + 0.5) / bulbs) * 100}%`,
            ['--c' as string]: BULB_COLORS[i % BULB_COLORS.length],
            ['--d' as string]: `${(i * 0.53) % 2.8}s`,
            ['--r' as string]: `${i % 2 ? 7 : -7}deg`,
            ['--i' as string]: i,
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

export function Reindeer({ onCatch }: { onCatch: (at: { x: number; y: number }) => void }) {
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
      onClick={(e) => {
        onCatch({ x: e.clientX, y: e.clientY });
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
export function Burst({ count = 48, at }: { count?: number; at?: { x: number; y: number } }) {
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
    <div className={`burst${at ? ' fixed' : ''}`} aria-hidden="true" style={at ? { left: at.x, top: at.y } : undefined}>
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

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Tilts its content toward the pointer with a soft glare, on devices with a real mouse. */
export function Tilt({ children, max = 12, radius = 22, className = '' }: { children: React.ReactNode; max?: number; radius?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || reducedMotion() || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    let raf = 0;
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width;
      const py = (e.clientY - r.top) / r.height;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        el.style.setProperty('--rx', `${(0.5 - py) * max}deg`);
        el.style.setProperty('--ry', `${(px - 0.5) * max}deg`);
        el.style.setProperty('--gx', `${px * 100}%`);
        el.style.setProperty('--gy', `${py * 100}%`);
        el.classList.add('tilting');
      });
    };
    const leave = () => {
      cancelAnimationFrame(raf);
      el.style.setProperty('--rx', '0deg');
      el.style.setProperty('--ry', '0deg');
      el.classList.remove('tilting');
    };
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerleave', leave);
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerleave', leave);
    };
  }, [max]);
  return (
    <div ref={ref} className={`tilt ${className}`} style={{ ['--radius' as string]: `${radius}px` }}>
      {children}
      <span className="glare" aria-hidden="true" />
    </div>
  );
}

/** The headline, letter by letter: they drop in like ornaments and hop when you hover them. */
export function Title() {
  let i = 0;
  const word = (w: string, em: boolean) => (
    <span className={`word${em ? ' em' : ''}`} aria-hidden="true">
      {[...w].map((ch) => {
        const n = i++;
        return (
          <span key={n} className="ltr" style={{ ['--i' as string]: n }}>
            {ch}
          </span>
        );
      })}
    </span>
  );
  return (
    <h1 className="title" aria-label="Christmas Auction">
      {word('Christmas', false)} {word('Auction', true)}
    </h1>
  );
}

/** Slow, soft northern-lights glow behind everything. */
export function Aurora() {
  return (
    <div className="aurora" aria-hidden="true">
      <i />
      <i />
      <i />
    </div>
  );
}

/** A gift bow that sits on top of the main panel. */
export function Bow() {
  return (
    <svg className="bow" viewBox="0 0 96 52" width="96" height="52" aria-hidden="true">
      <g fill="#f4b740" stroke="#a9741a" strokeWidth="2" strokeLinejoin="round">
        <path d="M46 26 L33 50 L39 46 L42 52 L50 28 Z" />
        <path d="M50 26 L63 50 L57 46 L54 52 L46 28 Z" />
        <path d="M48 26 C 34 4, 6 2, 9 19 C 12 33, 36 31, 48 26 Z" />
        <path d="M48 26 C 62 4, 90 2, 87 19 C 84 33, 60 31, 48 26 Z" />
        <path d="M22 16 C 28 15, 36 19, 42 24" fill="none" stroke="#ffe3a1" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M74 16 C 68 15, 60 19, 54 24" fill="none" stroke="#ffe3a1" strokeWidth="2.2" strokeLinecap="round" />
        <rect x="41" y="19" width="14" height="14" rx="5" />
      </g>
    </svg>
  );
}
