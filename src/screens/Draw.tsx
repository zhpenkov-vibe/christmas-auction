import { useState } from 'react';
import type { Ctx } from '../App';
import { RULES } from '../config';
import { draw, poolLeft } from '../game';
import type { Player } from '../types';
import { CardBack, Icon } from '../ui';
import { Tilt } from '../fx';

function Pips({ total, left, kind }: { total: number; left: number; kind: 'nice' | 'naughty' }) {
  return (
    <div className="pool-row">
      <span className={`pool-label ${kind}`}>
        {left} {kind === 'nice' ? 'Nice' : 'Naughty'} left
      </span>
      <span className="pips" aria-hidden="true">
        {Array.from({ length: total }, (_, i) => (
          <span key={i} className={`pip ${kind}${i < left ? '' : ' gone'}`} />
        ))}
      </span>
    </div>
  );
}

export function Draw({ ctx, me }: { ctx: Ctx; me: Player }) {
  const left = poolLeft(ctx.game);
  const [shuffling, setShuffling] = useState(false);

  const pick = async () => {
    if (shuffling) return;
    setShuffling(true);
    // A short shuffle so the draw feels like a draw.
    await new Promise((r) => setTimeout(r, window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 700));
    const ok = await ctx.act((g) => draw(g, me.elf));
    if (!ok) setShuffling(false);
  };

  return (
    <div className="screen center">
      <div className="screen-head">
        <h2 className="h1">Hi {me.name}! Nice or Naughty?</h2>
        <p className="sub">Tap the deck to draw your card.</p>
      </div>

      <Tilt max={14} radius={20} className="deck-tilt">
      <button className={`deck${shuffling ? ' shuffling' : ''}`} onClick={pick} aria-label="Draw your card" disabled={shuffling}>
        <CardBack style={{ position: 'absolute', inset: 0, rotate: '-7deg', translate: '-14px 6px' }} />
        <CardBack style={{ position: 'absolute', inset: 0, rotate: '6deg', translate: '12px 4px' }} />
        <CardBack style={{ position: 'absolute', inset: 0 }}>
          <Icon name="gift" size={34} stroke={1.8} />
          <span>{shuffling ? 'Shuffling…' : 'Tap to draw'}</span>
        </CardBack>
      </button>
      </Tilt>

      <div className="pool">
        <Pips total={RULES.NICE} left={left.nice} kind="nice" />
        <Pips total={RULES.NAUGHTY} left={left.naughty} kind="naughty" />
      </div>
    </div>
  );
}
