import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { flushSync } from 'react-dom';
import { SleighArt } from './art';

export const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Run a state change as a view transition, so elements that share a
 * view-transition-name (the card, the step rail) glide between phases.
 * Falls back to a plain update where the API is missing.
 */
export function viewTransition(update: () => void) {
  const d = document as Document & { startViewTransition?: (cb: () => void) => unknown };
  if (!d.startViewTransition || reducedMotion()) {
    update();
    return;
  }
  d.startViewTransition(() => {
    flushSync(update);
    window.scrollTo({ top: 0 });
  });
}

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

/** A string of lights across the top. One bulb in each dip of the wire; click one to switch it off and on. */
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

/** Soft snowfall in two depths: small and slow far away; bigger, blurred and quicker up close. */
export function Snow() {
  const flakes = useMemo(() => {
    const r = rng(1224);
    return Array.from({ length: 46 }, (_, i) => {
      const near = i % 5 === 0;
      return {
        left: r() * 100,
        size: near ? 7 + r() * 5 : 2 + r() * 3.5,
        dur: near ? 7 + r() * 5 : 12 + r() * 14,
        delay: -r() * 24,
        drift: (r() - 0.5) * (near ? 180 : 90),
        opacity: near ? 0.5 + r() * 0.3 : 0.4 + r() * 0.45,
        near,
      };
    });
  }, []);
  return (
    <div className="snow" aria-hidden="true">
      {flakes.map((f, i) => (
        <span
          key={i}
          className={`flake${f.near ? ' near' : ''}`}
          style={{ left: `${f.left}%`, width: f.size, height: f.size, animationDuration: `${f.dur}s`, animationDelay: `${f.delay}s`, ['--drift' as string]: `${f.drift}px`, opacity: f.opacity }}
        />
      ))}
    </div>
  );
}

/** The sleigh flies across the sky now and then; catch it for a surprise. */
export function Reindeer({ onCatch }: { onCatch: (at: { x: number; y: number }) => void }) {
  const [flight, setFlight] = useState<{ id: number; top: number; dur: number } | null>(null);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => {
    if (reducedMotion()) return;
    let n = 0;
    const schedule = (ms: number) => {
      timer.current = window.setTimeout(() => {
        n += 1;
        setFlight({ id: n, top: 70 + Math.random() * 110, dur: 10 + Math.random() * 4 });
        schedule(26000 + Math.random() * 30000);
      }, ms);
    };
    schedule(4500);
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
      onAnimationEnd={(e) => e.target === e.currentTarget && setFlight(null)}
      onClick={(e) => {
        onCatch({ x: e.clientX, y: e.clientY });
        setFlight(null);
      }}
    >
      <span className="sleigh-bob">
        <SleighArt />
      </span>
      <span className="sleigh-trail" aria-hidden="true">
        {Array.from({ length: 7 }, (_, i) => (
          <i key={i} style={{ animationDelay: `${i * 0.12}s`, left: 300 + i * 22, top: 70 + ((i * 7) % 14) }} />
        ))}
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

/** Tilts its content toward the pointer with a soft glare, on devices with a real mouse. */
export function Tilt({ children, max = 12, radius = 22, className = '' }: { children: ReactNode; max?: number; radius?: number; className?: string }) {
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
    <h1 className="title vt-title" aria-label="Christmas Auction">
      {word('Christmas', false)} {word('Auction', true)}
    </h1>
  );
}

/** A gift bow that sits on top of a panel. */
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
