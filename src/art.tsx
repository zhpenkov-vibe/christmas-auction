import { useEffect, useMemo, useRef } from 'react';

/* ------------------------------------------------------------------
 * Hand-built illustrations: a paper-cut winter night and a sleigh.
 * Everything is plain SVG so it stays crisp and light.
 * ------------------------------------------------------------------ */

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

/** A pine: three tiers and a trunk, with optional snow on the tips. */
function Pine({ x, y, s, fill, snow }: { x: number; y: number; s: number; fill: string; snow?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M0 -80 L15 -55 H8 L22 -32 H11 L26 -8 H-26 L-11 -32 H-22 L-8 -55 H-15 Z" fill={fill} />
      <rect x="-3" y="-8" width="6" height="10" fill={fill} />
      {snow && <path d="M0 -80 L6 -69 L2 -70 L0 -66 L-2 -70 L-6 -69 Z M-9 -55 L-4 -50 L0 -53 L4 -50 L9 -55 Z M-15 -32 L-8 -27 L-2 -30 L4 -27 L11 -32 Z" fill={snow} />}
    </g>
  );
}

function House({ x, y, w, h, lit = true }: { x: number; y: number; w: number; h: number; lit?: boolean }) {
  const roof = h * 0.7;
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={0} y={-h} width={w} height={h} fill="#0a2c22" />
      <path d={`M${-6} ${-h} L${w / 2} ${-h - roof} L${w + 6} ${-h} Z`} fill="#0a2c22" />
      <path d={`M${-6} ${-h} L${w / 2} ${-h - roof} L${w + 6} ${-h} L${w + 2} ${-h + 4} L${w / 2} ${-h - roof + 6} L${-2} ${-h + 4} Z`} fill="#e6efea" />
      <rect x={w * 0.62} y={-h - roof * 0.75} width={w * 0.14} height={roof * 0.5} fill="#0a2c22" />
      {lit && (
        <>
          <rect className="window" x={w * 0.18} y={-h * 0.62} width={w * 0.22} height={h * 0.28} rx={1.5} fill="#f4b740" />
          <rect className="window w2" x={w * 0.6} y={-h * 0.62} width={w * 0.22} height={h * 0.28} rx={1.5} fill="#ffcf6b" />
        </>
      )}
    </g>
  );
}

/** The night: stars, moon, three paper-cut layers that drift with the pointer. */
export function Scene() {
  const ref = useRef<HTMLDivElement>(null);
  const stars = useMemo(() => {
    const r = rng(2412);
    return Array.from({ length: 70 }, () => ({ x: r() * 100, y: r() * 62, s: r() < 0.15 ? 3 : r() < 0.5 ? 2 : 1.4, d: r() * 4, o: 0.35 + r() * 0.6 }));
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches || !window.matchMedia('(pointer: fine)').matches) return;
    let raf = 0;
    const move = (e: PointerEvent) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        el.style.setProperty('--mx', String((e.clientX / window.innerWidth) * 2 - 1));
        el.style.setProperty('--my', String((e.clientY / window.innerHeight) * 2 - 1));
      });
    };
    window.addEventListener('pointermove', move);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', move);
    };
  }, []);

  return (
    <div className="scene" ref={ref} aria-hidden="true">
      <div className="sky">
        {stars.map((s, i) => (
          <i key={i} className="star" style={{ left: `${s.x}%`, top: `${s.y}%`, width: s.s, height: s.s, opacity: s.o, animationDelay: `${s.d}s` }} />
        ))}
      </div>
      <div className="moon">
        <span className="crater c1" />
        <span className="crater c2" />
        <span className="crater c3" />
      </div>

      <svg className="layer far" viewBox="0 0 1600 400" preserveAspectRatio="xMidYMax slice">
        <path d="M0 400 V262 L110 190 L200 236 L320 142 L440 228 L560 172 L690 252 L820 150 L960 244 L1080 178 L1200 234 L1330 136 L1460 222 L1600 168 V400 Z" fill="#103f33" />
        <path d="M320 142 L350 166 L334 162 L322 172 L306 160 L292 166 Z M820 150 L852 176 L836 170 L822 180 L808 168 L792 172 Z M1330 136 L1362 162 L1346 158 L1332 168 L1318 156 L1300 160 Z M110 190 L136 210 L122 206 L110 214 L98 205 L86 208 Z" fill="#2f6b5b" />
      </svg>

      <svg className="layer mid" viewBox="0 0 1600 400" preserveAspectRatio="xMidYMax slice">
        <path d="M0 400 V304 C 200 246 380 262 560 292 C 760 322 900 254 1100 262 C 1300 270 1450 302 1600 284 V400 Z" fill="#0b3428" />
        {[
          [70, 300, 0.9], [130, 292, 1.2], [190, 296, 0.8], [420, 296, 1], [470, 300, 1.3], [700, 312, 0.9], [760, 306, 1.1],
          [1380, 290, 1.2], [1440, 296, 0.9], [1520, 290, 1.25], [1560, 292, 0.8],
        ].map(([x, y, s], i) => (
          <Pine key={i} x={x} y={y} s={s} fill="#082a20" snow="#cfe0d8" />
        ))}
        <g className="village">
          <House x={960} y={266} w={34} h={26} />
          <House x={1006} y={262} w={44} h={32} />
          <House x={1062} y={264} w={30} h={22} lit={false} />
          <House x={1104} y={266} w={38} h={28} />
          <Pine x={1170} y={270} s={1.1} fill="#082a20" snow="#cfe0d8" />
          <g className="village-tree" transform="translate(940 268)">
            <Pine x={0} y={0} s={0.75} fill="#0d4a36" />
            <circle cx="0" cy="-62" r="3" fill="#f4b740" className="tree-star" />
            <circle cx="-6" cy="-30" r="1.6" fill="#ff4d5e" className="tree-ball" />
            <circle cx="7" cy="-22" r="1.6" fill="#f4b740" className="tree-ball b2" />
            <circle cx="-3" cy="-14" r="1.6" fill="#5fd38d" className="tree-ball b3" />
          </g>
        </g>
      </svg>

      <svg className="layer near" viewBox="0 0 1600 400" preserveAspectRatio="xMidYMax slice">
        <path d="M0 400 V346 C 240 304 420 334 640 354 C 880 376 1060 322 1300 332 C 1440 338 1540 352 1600 346 V400 Z" fill="#dfeae5" />
        <path d="M0 400 V372 C 260 350 520 378 800 384 C 1080 390 1300 362 1600 376 V400 Z" fill="#c4d6cf" />
        <Pine x={40} y={352} s={1.9} fill="#06241b" snow="#eef4f1" />
        <Pine x={110} y={346} s={1.4} fill="#06241b" snow="#eef4f1" />
        <Pine x={1500} y={346} s={1.7} fill="#06241b" snow="#eef4f1" />
        <Pine x={1566} y={352} s={2.1} fill="#06241b" snow="#eef4f1" />
      </svg>
    </div>
  );
}

/* ---------------- The sleigh ---------------- */

function Deer({ x, y, lead = false }: { x: number; y: number; lead?: boolean }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {/* far legs, darker */}
      <path d="M27 53 L19 67 M48 52 L58 69" stroke="#4e2f1d" strokeWidth="4.2" strokeLinecap="round" />
      {/* body */}
      <path d="M20 42 C 20 32 34 30 46 32 C 58 33 62 40 60 47 C 58 55 44 57 32 55 C 24 54 20 49 20 42 Z" fill="#8d5a3b" />
      <path d="M28 51 C 36 55 48 55 56 50" stroke="#c4925f" strokeWidth="4" strokeLinecap="round" fill="none" />
      {/* near legs */}
      <path d="M24 50 L12 61 L7 59 M54 49 L68 58 L72 55" stroke="#6b4129" strokeWidth="4.4" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      {/* tail */}
      <ellipse cx="61" cy="38" rx="4.5" ry="2.8" fill="#f4ecdd" transform="rotate(-25 61 38)" />
      {/* neck + head */}
      <path d="M22 40 C 18 33 16 27 16 22 L 25 18 C 27 27 30 33 33 37 Z" fill="#8d5a3b" />
      <ellipse cx="14" cy="21" rx="9.5" ry="6.4" fill="#8d5a3b" transform="rotate(-14 14 21)" />
      <ellipse cx="6.2" cy="24" rx="5.4" ry="4.2" fill="#c4925f" />
      <circle cx="2.4" cy="23.2" r="2.2" fill="#2e1b10" />
      <circle cx="13.2" cy="18.6" r="1.4" fill="#1b0f08" />
      <circle cx="13.7" cy="18.1" r=".45" fill="#fff" />
      <path d="M20 16 L27 11.5 L25.5 19 Z" fill="#6b4129" />
      {/* antlers */}
      <path d="M16.5 14 C 15 8 12 4 8 1.5 M13.8 8.2 L8.2 7.2 M11.6 4.4 L13 -0.6 M20.5 13.5 C 23 7 27 3.5 32 2 M24.6 7.4 L22.6 1.4 M28.2 4.2 L33 6.6" stroke="#efe0c2" strokeWidth="2.3" strokeLinecap="round" fill="none" />
      {lead && <path d="M22 31 C 18 36 12 40 6 40 L 9 44 C 15 43 20 40 24 35 Z" fill="#157a4a" />}
      {/* collar + bell */}
      <path d="M21 33.5 C 25 39.5 30 39.5 34 36" stroke="#c8202f" strokeWidth="4.2" strokeLinecap="round" fill="none" />
      <circle cx="27.5" cy="40.2" r="2.9" fill="#f4b740" stroke="#a9741a" strokeWidth=".8" />
    </g>
  );
}

export function SleighArt() {
  return (
    <svg viewBox="0 -8 330 112" width="300" height="102" className="sleigh-art">
      {/* reins */}
      <path d="M33 40 C 60 46 80 44 103 40 C 130 46 150 50 176 52" stroke="#f4b740" strokeWidth="1.4" fill="none" />
      <path d="M33 40 C 60 50 82 50 103 40" stroke="#c99428" strokeWidth="1" fill="none" opacity=".8" />
      <Deer x={0} y={0} lead />
      <Deer x={76} y={4} />

      {/* sleigh runner */}
      <path d="M168 92 H 286 Q 304 92 306 80 Q 307 72 299 72" stroke="#f4b740" strokeWidth="4" strokeLinecap="round" fill="none" />
      <path d="M168 92 Q 157 92 157 84 Q 157 77 165 78" stroke="#f4b740" strokeWidth="4" strokeLinecap="round" fill="none" />
      <path d="M186 80 V 92 M268 80 V 92" stroke="#f4b740" strokeWidth="3.4" strokeLinecap="round" />

      {/* sack with gifts, behind Santa */}
      <path d="M262 54 C 262 30 274 20 288 21 C 302 22 308 34 304 56 Z" fill="#a8743f" />
      <path d="M270 32 C 278 28 292 27 300 33" stroke="#7e5228" strokeWidth="2" fill="none" />
      <g transform="rotate(10 280 16)">
        <rect x="272" y="6" width="15" height="14" rx="2" fill="#157a4a" />
        <path d="M279.5 6 V 20 M272 13 H 287" stroke="#f4b740" strokeWidth="2.2" />
      </g>
      <g transform="rotate(-8 296 14)">
        <rect x="289" y="7" width="12" height="12" rx="2" fill="#f4b740" />
        <path d="M295 7 V 19 M289 13 H 301" stroke="#c8202f" strokeWidth="2" />
      </g>

      {/* Santa */}
      <path d="M228 56 C 228 34 236 26 246 26 C 258 26 264 36 264 56 Z" fill="#d7263d" />
      <path d="M229 46 H 263" stroke="#2a1e14" strokeWidth="4.5" />
      <rect x="241" y="42.5" width="9" height="7" rx="1.5" fill="none" stroke="#f4b740" strokeWidth="2" />
      <path d="M232 39 C 222 33 218 26 217 18" stroke="#d7263d" strokeWidth="6.5" strokeLinecap="round" fill="none" />
      <circle cx="217" cy="16" r="4.2" fill="#157a4a" />
      <circle cx="246" cy="20" r="8.5" fill="#f2c6a0" />
      <circle cx="241.5" cy="22.5" r="2" fill="#f19c95" opacity=".7" />
      <circle cx="243" cy="18.6" r="1.1" fill="#2a1e14" />
      <path d="M237 21 C 236 33 241 38 247 38 C 254 38 257 32 255 21 C 251 26 248 27 246 26.5 C 243 27 240 26 237 21 Z" fill="#ffffff" />
      <path d="M240 24 C 243 22 245 22.5 246.5 24.5 C 248 22.5 250 22.5 253 24" stroke="#ffffff" strokeWidth="3.4" strokeLinecap="round" fill="none" />
      <path d="M237 15 C 240 4 252 2 262 8 C 266 10 268 14 268 17 C 264 14 260 13 256 13.5 C 250 10 243 11 237 15 Z" fill="#d7263d" />
      <path d="M235.5 13.5 C 242 8.5 251 8.5 257 12.5 L 256 17.5 C 250 13.5 243 13.5 236.5 18 Z" fill="#ffffff" />
      <circle cx="268.5" cy="17.5" r="3.8" fill="#ffffff" />

      {/* sleigh body */}
      <path d="M176 52 H 264 C 280 52 288 44 292 30 C 300 30 304 38 300 50 C 294 72 282 84 262 84 H 190 C 176 84 170 74 172 60 Z" fill="#c8202f" />
      <path d="M176 52 H 264 C 280 52 288 44 292 30" stroke="#f4b740" strokeWidth="2.6" fill="none" strokeLinecap="round" />
      <path d="M196 70 C 200 62 212 62 214 70 C 216 76 206 78 205 72" stroke="#f4b740" strokeWidth="2.2" fill="none" strokeLinecap="round" />
      <path d="M232 70 C 236 62 248 62 250 70 C 252 76 242 78 241 72" stroke="#f4b740" strokeWidth="2.2" fill="none" strokeLinecap="round" />
      <path d="M180 80 H 262" stroke="#8e1424" strokeWidth="2" opacity=".6" />
    </svg>
  );
}
