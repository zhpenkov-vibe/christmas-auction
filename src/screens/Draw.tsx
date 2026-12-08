import type { Ctx } from '../App';
import { RULES } from '../config';
import { draw, poolLeft } from '../game';
import type { Player } from '../types';
import { Icon, KindIcon } from '../ui';

function Dots({ total, left, color }: { total: number; left: number; color: string }) {
  return (
    <div style={{ display: 'flex', gap: 6 }}>
      {Array.from({ length: total }, (_, i) => (
        <span key={i} style={{ flex: '1 1 0', height: 10, borderRadius: 999, background: i < left ? color : 'rgba(42,30,20,.12)' }} />
      ))}
    </div>
  );
}

export function Draw({ ctx, me }: { ctx: Ctx; me: Player }) {
  const left = poolLeft(ctx.game);
  return (
    <div className="scroll center">
      <span className="small" style={{ fontWeight: 700 }}>Step 2 of 3</span>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        <h1 className="h1">Hi {me.name}! Nice or Naughty?</h1>
        <p className="sub">Draw a card to find out what kind of power-up you’ll write.</p>
      </div>

      <button className="deck-back" aria-label="Draw your card" onClick={() => ctx.act((g) => draw(g, me.elf))}>
        <span className="seal">
          <Icon name="gift" size={38} color="var(--gold)" stroke={1.8} />
          Tap to draw
        </span>
      </button>

      <div className="paper" style={{ alignSelf: 'stretch', textAlign: 'left' }}>
        <div className="row" style={{ fontSize: 14, fontWeight: 700 }}>
          <span style={{ color: 'var(--green)', display: 'flex', gap: 6, alignItems: 'center' }}>
            <KindIcon kind="nice" size={16} /> Nice left
          </span>
          <span>
            {left.nice} / {RULES.NICE}
          </span>
        </div>
        <Dots total={RULES.NICE} left={left.nice} color="var(--green)" />
        <div className="row" style={{ fontSize: 14, fontWeight: 700 }}>
          <span style={{ color: '#b3202f', display: 'flex', gap: 6, alignItems: 'center' }}>
            <KindIcon kind="naughty" size={16} /> Naughty left
          </span>
          <span>
            {left.naughty} / {RULES.NAUGHTY}
          </span>
        </div>
        <Dots total={RULES.NAUGHTY} left={left.naughty} color="var(--coal)" />
      </div>
    </div>
  );
}
