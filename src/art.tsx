import { Fragment, useMemo } from 'react';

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

/** A gingerbread house with icing, gumdrops and a candy-cane door post. */
function Gingerbread({ x, y, s = 1, door = '#e0344a' }: { x: number; y: number; s?: number; door?: string }) {
  const drips = 'M0 -58 q4 7 8 0 q4 7 8 0 q4 7 8 0 q4 7 8 0 q4 7 8 0 q4 7 8 0 q4 7 8 0 q4 7 8 0 q4 7 8 0 q4 7 8 0';
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x="0" y="-58" width="80" height="58" rx="5" fill="#b8733a" />
      <rect x="0" y="-58" width="80" height="58" rx="5" fill="url(#gb-shade)" />
      <path d="M-10 -54 L40 -100 L90 -54 Z" fill="#8a4f22" />
      <path d="M-12 -52 L40 -102 L92 -52" stroke="#fff6e5" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d="M14 -64 L40 -88 L66 -64" stroke="#fff6e5" strokeWidth="2.5" strokeDasharray="2 6" strokeLinecap="round" fill="none" />
      <path d={drips} stroke="#fff6e5" strokeWidth="3.5" strokeLinecap="round" fill="none" />
      <rect x="31" y="-32" width="18" height="32" rx="9" fill={door} />
      <circle cx="44" cy="-15" r="2" fill="#f7bd45" />
      <rect className="window" x="8" y="-44" width="15" height="13" rx="3" fill="#ffcf5c" stroke="#fff6e5" strokeWidth="2" />
      <rect className="window w2" x="57" y="-44" width="15" height="13" rx="3" fill="#ffcf5c" stroke="#fff6e5" strokeWidth="2" />
      <circle cx="10" cy="-62" r="4" fill="#e0344a" />
      <circle cx="25" cy="-76" r="4" fill="#1f8a55" />
      <circle cx="40" cy="-104" r="5" fill="#f7bd45" />
      <circle cx="55" cy="-76" r="4" fill="#e0344a" />
      <circle cx="70" cy="-62" r="4" fill="#1f8a55" />
      <path d="M94 0 V-30 a7 7 0 0 1 14 0" stroke="#fff6e5" strokeWidth="5" fill="none" strokeLinecap="round" />
      <path d="M94 0 V-30 a7 7 0 0 1 14 0" stroke="#e0344a" strokeWidth="5" strokeDasharray="5 5" fill="none" strokeLinecap="round" />
    </g>
  );
}

function Snowman({ x, y, s = 1, scarf = '#e0344a' }: { x: number; y: number; s?: number; scarf?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-14 -44 L-34 -58 M-30 -55 L-36 -52 M14 -44 L34 -60 M30 -57 L37 -60" stroke="#6b4129" strokeWidth="3" strokeLinecap="round" />
      <circle cx="0" cy="-18" r="20" fill="#f4f8f6" />
      <circle cx="0" cy="-48" r="15" fill="#f4f8f6" />
      <circle cx="0" cy="-73" r="11.5" fill="#f4f8f6" />
      <circle cx="6" cy="-14" r="20" fill="#c9dad3" opacity=".45" />
      <circle cx="0" cy="-52" r="2.2" fill="#2a1e14" />
      <circle cx="0" cy="-42" r="2.2" fill="#2a1e14" />
      <circle cx="-4" cy="-76" r="1.8" fill="#2a1e14" />
      <circle cx="4" cy="-76" r="1.8" fill="#2a1e14" />
      <path d="M0 -71 L-14 -68 L0 -67 Z" fill="#ff8a1f" />
      <path d="M-12 -63 Q 0 -57 12 -63 L 12 -59 Q 0 -53 -12 -59 Z" fill={scarf} />
      <path d="M7 -61 L 12 -46 L 6 -47 L 3 -60 Z" fill={scarf} />
      <rect x="-10" y="-96" width="20" height="14" rx="2" fill="#1c1c22" />
      <rect x="-15" y="-84" width="30" height="4" rx="2" fill="#1c1c22" />
      <rect x="-10" y="-88" width="20" height="3" fill={scarf} />
    </g>
  );
}

function Duck({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-6 0 L-10 2 M4 0 L0 2" stroke="#ff8a1f" strokeWidth="3" strokeLinecap="round" />
      <ellipse cx="0" cy="-12" rx="19" ry="12" fill="#ffd23f" />
      <path d="M-19 -14 Q -26 -20 -24 -8 Q -21 -6 -17 -9 Z" fill="#ffd23f" />
      <path d="M-8 -14 Q 2 -6 10 -14 Q 2 -10 -8 -14 Z" fill="#f2b417" />
      <circle cx="13" cy="-28" r="10" fill="#ffd23f" />
      <path d="M21 -28 Q 31 -27 30 -24 Q 26 -21 20 -24 Z" fill="#ff8a1f" />
      <circle cx="15" cy="-31" r="1.8" fill="#2a1e14" />
      <path d="M4 -22 Q 13 -15 22 -21 L 22 -18 Q 13 -12 4 -19 Z" fill="#1f8a55" />
      <path d="M5 -36 Q 10 -50 22 -46 Q 18 -40 21 -36 Z" fill="#e0344a" />
      <path d="M4 -36 Q 13 -40 22 -36" stroke="#fff6e5" strokeWidth="3.5" strokeLinecap="round" fill="none" />
      <circle cx="23" cy="-46" r="3" fill="#fff6e5" />
    </g>
  );
}

function Donkey({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-26 -22 Q -36 -18 -34 -6" stroke="#6f6a6f" strokeWidth="3" fill="none" strokeLinecap="round" />
      <circle cx="-34" cy="-5" r="3" fill="#4a454a" />
      <rect x="-22" y="-20" width="7" height="20" rx="3" fill="#7b767b" />
      <rect x="-10" y="-20" width="7" height="20" rx="3" fill="#8a858a" />
      <rect x="10" y="-20" width="7" height="20" rx="3" fill="#7b767b" />
      <rect x="20" y="-20" width="7" height="20" rx="3" fill="#8a858a" />
      <ellipse cx="2" cy="-30" rx="30" ry="15" fill="#9a959a" />
      <ellipse cx="2" cy="-24" rx="22" ry="7" fill="#c4c0c4" />
      <path d="M-12 -44 H 14 Q 18 -30 14 -20 H -12 Q -16 -30 -12 -44 Z" fill="#e0344a" />
      <path d="M-12 -21 H 14" stroke="#f7bd45" strokeWidth="2.5" />
      <circle cx="-6" cy="-19" r="2" fill="#f7bd45" />
      <circle cx="2" cy="-19" r="2" fill="#f7bd45" />
      <circle cx="10" cy="-19" r="2" fill="#f7bd45" />
      <path d="M22 -38 Q 30 -50 34 -58 L 44 -52 Q 38 -44 32 -32 Z" fill="#9a959a" />
      <path d="M24 -40 Q 30 -50 34 -57" stroke="#4a454a" strokeWidth="3" fill="none" />
      <ellipse cx="44" cy="-56" rx="12" ry="8" fill="#9a959a" transform="rotate(20 44 -56)" />
      <ellipse cx="52" cy="-51" rx="6.5" ry="5.5" fill="#d8d4d8" />
      <circle cx="54" cy="-52" r="1.2" fill="#2a1e14" />
      <circle cx="42" cy="-59" r="1.7" fill="#2a1e14" />
      <path d="M36 -63 Q 30 -80 34 -84 Q 40 -78 40 -63 Z" fill="#8a858a" />
      <path d="M40 -64 Q 40 -82 45 -84 Q 48 -76 44 -63 Z" fill="#9a959a" />
      <path d="M37.5 -66 Q 34 -76 35 -80" stroke="#e8b9c0" strokeWidth="2" strokeLinecap="round" fill="none" />
    </g>
  );
}

function Present({ x, y, w, h, box, ribbon, s = 1, tilt = 0 }: { x: number; y: number; w: number; h: number; box: string; ribbon: string; s?: number; tilt?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${tilt}) scale(${s})`}>
      <rect x={-w / 2} y={-h} width={w} height={h} rx="3" fill={box} />
      <rect x={-w / 2} y={-h} width={w} height={h * 0.3} rx="3" fill="#fff" opacity=".12" />
      <rect x={-3} y={-h} width="6" height={h} fill={ribbon} />
      <rect x={-w / 2} y={-h * 0.6} width={w} height="5" fill={ribbon} />
      <path d={`M0 ${-h} C -10 ${-h - 12} -16 ${-h - 2} 0 ${-h}`} fill={ribbon} />
      <path d={`M0 ${-h} C 10 ${-h - 12} 16 ${-h - 2} 0 ${-h}`} fill={ribbon} />
    </g>
  );
}

function BigTree({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <Pine x={0} y={0} s={1} fill="#145c41" snow="#e6f0ea" />
      <path d="M-14 -50 Q 0 -44 14 -52 M-20 -28 Q 0 -20 20 -30" stroke="#f7bd45" strokeWidth="1.6" fill="none" />
      <circle cx="0" cy="-84" r="4.5" fill="#f7bd45" className="tree-star" />
      <circle cx="-8" cy="-46" r="2.4" fill="#ff2b4a" className="tree-ball" />
      <circle cx="9" cy="-40" r="2.4" fill="#2fa8ff" className="tree-ball b2" />
      <circle cx="-12" cy="-22" r="2.4" fill="#ffc400" className="tree-ball b3" />
      <circle cx="13" cy="-18" r="2.4" fill="#ff2b4a" className="tree-ball b2" />
      <circle cx="2" cy="-30" r="2.4" fill="#19e36d" className="tree-ball" />
    </g>
  );
}

/* Each layer is a 1600×400 tile whose left and right edges match, so it can loop forever. */
function FarTile() {
  return (
    <svg viewBox="0 0 1600 400" className="tile" aria-hidden="true">
      <path d="M0 250 L120 176 L230 236 L360 120 L470 214 L600 150 L720 232 L860 104 L990 220 L1100 158 L1230 236 L1360 132 L1490 214 L1600 250 V400 H0 Z" fill="#11463a" />
      <path d="M360 120 L392 150 L376 146 L362 158 L346 145 L330 150 Z M860 104 L896 136 L878 131 L862 144 L846 130 L826 136 Z M1360 132 L1392 160 L1376 156 L1362 166 L1348 155 L1330 160 Z M600 150 L624 170 L612 168 L600 176 L590 167 L578 170 Z" fill="#cfe0d8" opacity=".85" />
      <path d="M0 300 C 160 270 300 292 460 286 C 640 280 760 300 920 292 C 1100 284 1260 268 1440 288 C 1520 296 1570 300 1600 300 V400 H0 Z" fill="#0f3d31" />
    </svg>
  );
}

function MidTile() {
  return (
    <svg viewBox="0 0 1600 400" className="tile" aria-hidden="true">
      <defs>
        <linearGradient id="gb-shade" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity=".12" />
          <stop offset="1" stopColor="#000" stopOpacity=".18" />
        </linearGradient>
      </defs>
      <path d="M0 300 C 200 252 380 262 560 288 C 760 318 900 258 1100 262 C 1300 266 1460 300 1600 300 V400 H0 Z" fill="#0b3428" />
      {[
        [60, 300, 0.95], [120, 294, 1.25], [470, 292, 1.05], [520, 296, 1.3], [1380, 286, 1.2], [1450, 292, 0.95], [1540, 298, 1.15],
      ].map(([x, y, s], i) => (
        <Pine key={i} x={x} y={y} s={s} fill="#082a20" snow="#cfe0d8" />
      ))}
      <Gingerbread x={220} y={286} s={0.95} />
      <BigTree x={340} y={286} s={1.05} />
      <Donkey x={650} y={300} s={0.95} />
      <Gingerbread x={930} y={266} s={1.1} door="#1f8a55" />
      <Gingerbread x={1060} y={262} s={0.8} />
      <Snowman x={1240} y={270} s={0.8} scarf="#1f8a55" />
    </svg>
  );
}

function NearTile() {
  return (
    <svg viewBox="0 0 1600 400" className="tile" aria-hidden="true">
      <path d="M0 330 C 240 296 420 322 640 340 C 880 360 1060 310 1300 318 C 1440 322 1540 330 1600 330 V400 H0 Z" fill="#e3ede8" />
      <path d="M0 370 C 260 348 520 376 800 382 C 1080 388 1300 360 1600 370 V400 H0 Z" fill="#c7d8d1" />
      <Pine x={40} y={338} s={1.9} fill="#06241b" snow="#eef4f1" />
      <Snowman x={250} y={326} s={1.15} />
      <Present x={420} y={334} w={34} h={26} box="#e0344a" ribbon="#f7bd45" s={1.1} tilt={-4} />
      <Present x={452} y={336} w={26} h={34} box="#1f8a55" ribbon="#e0344a" s={1.1} tilt={3} />
      <Present x={436} y={306} w={22} h={18} box="#f7bd45" ribbon="#1f8a55" s={1.1} tilt={-2} />
      <Duck x={760} y={344} s={1.2} />
      <Duck x={806} y={348} s={0.8} />
      <Pine x={1010} y={330} s={1.5} fill="#06241b" snow="#eef4f1" />
      <Present x={1120} y={318} w={30} h={24} box="#2fa8ff" ribbon="#fff6e5" s={1.05} tilt={5} />
      <Snowman x={1330} y={318} s={0.95} scarf="#f7bd45" />
      <Pine x={1520} y={330} s={2} fill="#06241b" snow="#eef4f1" />
    </svg>
  );
}

function Layer({ name, children }: { name: 'far' | 'mid' | 'near'; children: React.ReactNode }) {
  // Six copies side by side (enough for very wide screens); the track slides by one tile and loops, seamlessly.
  return (
    <div className={`layer ${name}`}>
      <div className="track">
        {[0, 1, 2, 3, 4, 5].map((k) => (
          <Fragment key={k}>{children}</Fragment>
        ))}
      </div>
    </div>
  );
}

/** The night: stars, a moon, and three painted layers that pan slowly past, forever. */
export function Scene() {
  const stars = useMemo(() => {
    const r = rng(2412);
    return Array.from({ length: 70 }, () => ({ x: r() * 100, y: r() * 58, s: r() < 0.15 ? 3 : r() < 0.5 ? 2 : 1.4, d: r() * 4, o: 0.35 + r() * 0.6 }));
  }, []);
  return (
    <div className="scene" aria-hidden="true">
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
      <Layer name="far">
        <FarTile />
      </Layer>
      <Layer name="mid">
        <MidTile />
      </Layer>
      <Layer name="near">
        <NearTile />
      </Layer>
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
