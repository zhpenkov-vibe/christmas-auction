import { useEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { SleighArt } from './art';

export const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Run a state change as a view transition, so elements that share a
 * view-transition-name (the card, the step rail) glide between phases.
 * Falls back to a plain update where the API is missing.
 */
let transitioning = false;
export function viewTransition(update: () => void) {
  const d = document as Document & { startViewTransition?: (cb: () => void) => { finished: Promise<void> } };
  // Plain update when unsupported, when motion is reduced, when the tab is in the background
  // (it could not paint the transition), or while another transition is still running.
  if (!d.startViewTransition || reducedMotion() || document.visibilityState !== 'visible' || transitioning) {
    update();
    return;
  }
  transitioning = true;
  const t = d.startViewTransition(() => {
    flushSync(update);
    window.scrollTo({ top: 0 });
  });
  t.finished.finally(() => {
    transitioning = false;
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

const BULB_COLORS = ['#ff2b4a', '#ffc400', '#19e36d', '#2fa8ff', '#ff7a00', '#ff4fd8'];

/**
 * A string of lights across the top. One bulb in each dip of the wire; click one to switch it off and on.
 * Easter egg: switch them all off and the whole page dims; light one again and it wakes up.
 */
export function Garland() {
  const bulbs = 18;
  const [off, setOff] = useState<Set<number>>(() => new Set());
  const dark = off.size === bulbs;
  const toggle = (i: number) =>
    setOff((prev) => {
      const next = new Set(prev);
      if (next.has(i)) next.delete(i);
      else next.add(i);
      return next;
    });
  return (
    <>
      <div className={`lights-out${dark ? ' on' : ''}`} aria-hidden="true">
        <span className="lights-out-note">Shh… the elves are sleeping.</span>
      </div>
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
    </>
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

// The title letters light up in the same colours as the garland bulbs.
const TINTS_CREAM = ['#ff2b4a', '#ffc400', '#2fa8ff', '#19e36d'];
const TINTS_GOLD = ['#ff2b4a', '#ff7a00', '#19e36d', '#ff4fd8', '#2fa8ff'];

/** The headline, letter by letter: they drop in when the page opens, then glow softly in shifting tints. */
export function Title() {
  // Worked out once, so typing elsewhere on the page never restarts the letters.
  const letters = useMemo(() => {
    const r = rng(1712);
    let i = 0;
    const make = (w: string, em: boolean) =>
      [...w].map((ch) => {
        const n = i++;
        const tints = em ? TINTS_GOLD : TINTS_CREAM;
        return {
          ch,
          n,
          style: {
            ['--i' as string]: n,
            ['--tint' as string]: tints[Math.floor(r() * tints.length)],
            ['--dur' as string]: `${7 + r() * 7}s`,
            ['--delay' as string]: `${-r() * 14}s`,
          },
        };
      });
    return { christmas: make('Christmas', false), auction: make('Auction', true) };
  }, []);
  const word = (list: typeof letters.christmas, em: boolean) => (
    <span className={`word${em ? ' em' : ''}`} aria-hidden="true">
      {list.map(({ ch, n, style }) => (
        <span key={n} className="ltr" style={style}>
          {ch}
        </span>
      ))}
    </span>
  );
  return (
    <h1 className="title vt-title" aria-label="Christmas Auction">
      {word(letters.christmas, false)} {word(letters.auction, true)}
    </h1>
  );
}

/** A big red clay bow that sits on top of a panel. */
export function Bow() {
  return (
    <svg className="bow" viewBox="0 0 132 76" width="132" height="76" aria-hidden="true">
      <defs>
        <radialGradient id="bow-loop" cx="35%" cy="30%" r="80%">
          <stop offset="0" stopColor="#ff7d8e" />
          <stop offset=".45" stopColor="#e0344a" />
          <stop offset="1" stopColor="#9e1428" />
        </radialGradient>
        <radialGradient id="bow-knot" cx="35%" cy="30%" r="80%">
          <stop offset="0" stopColor="#ff8a99" />
          <stop offset=".5" stopColor="#d72a41" />
          <stop offset="1" stopColor="#8e1124" />
        </radialGradient>
        <linearGradient id="bow-tail" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#e0344a" />
          <stop offset="1" stopColor="#a8172d" />
        </linearGradient>
      </defs>
      <path d="M62 38 L44 72 L52 67 L57 75 L70 42 Z" fill="url(#bow-tail)" />
      <path d="M70 38 L88 72 L80 67 L75 75 L62 42 Z" fill="url(#bow-tail)" />
      <path d="M66 36 C 50 6, 10 0, 12 26 C 14 46, 46 46, 66 36 Z" fill="url(#bow-loop)" />
      <path d="M66 36 C 82 6, 122 0, 120 26 C 118 46, 86 46, 66 36 Z" fill="url(#bow-loop)" />
      <path d="M58 34 C 46 18, 28 16, 26 24" stroke="#7d0f20" strokeWidth="3" strokeLinecap="round" fill="none" opacity=".45" />
      <path d="M74 34 C 86 18, 104 16, 106 24" stroke="#7d0f20" strokeWidth="3" strokeLinecap="round" fill="none" opacity=".45" />
      <path d="M22 18 C 26 12, 36 11, 42 14" stroke="#ffc2ca" strokeWidth="3.5" strokeLinecap="round" fill="none" opacity=".8" />
      <path d="M110 18 C 106 12, 96 11, 90 14" stroke="#ffc2ca" strokeWidth="3.5" strokeLinecap="round" fill="none" opacity=".8" />
      <path d="M12 26 C 14 46, 46 46, 66 36 C 82 6 122 0 120 26 C 118 46 86 46 66 36" stroke="#f7bd45" strokeWidth="1.6" fill="none" opacity=".7" />
      <rect x="54" y="25" width="24" height="22" rx="10" fill="url(#bow-knot)" />
      <ellipse cx="62" cy="31" rx="5" ry="3" fill="#fff" opacity=".45" />
    </svg>
  );
}
