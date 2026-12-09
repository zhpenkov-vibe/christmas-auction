import type { Ctx } from '../App';
import { RULES } from '../config';
import { pad, playerList } from '../game';
import type { NewCard, Player } from '../types';
import { Envelope, PowerCard } from '../ui';
import { myCardKey } from './Write';

function readMyCard(uid: string): NewCard | null {
  try {
    const raw = localStorage.getItem(myCardKey(uid));
    return raw ? (JSON.parse(raw) as NewCard) : null;
  } catch {
    return null;
  }
}

export function Done({ ctx, me }: { ctx: Ctx; me: Player }) {
  const { game } = ctx;
  const players = playerList(game);
  const sealed = players.filter((p) => p.sealed).length;
  const mine = readMyCard(ctx.uid);

  return (
    <div className="scroll">
      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <div style={{ transform: 'scale(.5)', margin: '-37px -52px', flex: 'none' }}>
          <Envelope />
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <h1 className="h1" style={{ fontSize: 22 }}>You’re done, {me.name}!</h1>
          <p className="sub">Your power-up is sealed. Elf {pad(RULES.ADMIN_ELF)} prints all the cards and seals them in envelopes without reading them.</p>
        </div>
      </div>

      <div className="grid2">
        <div className="paper" style={{ gap: 2 }}>
          <span className="muted" style={{ fontSize: 13 }}>Elves joined</span>
          <span className="stat-num">
            {players.length}
            <small>/{RULES.ELVES}</small>
          </span>
        </div>
        <div className="paper" style={{ gap: 2 }}>
          <span className="muted" style={{ fontSize: 13 }}>Cards sealed</span>
          <span className="stat-num">
            {sealed}
            <small>/{RULES.ELVES}</small>
          </span>
        </div>
      </div>

      <div className="panel">
        <span className="live">
          <span className="dot" />
          Live · who’s done
        </span>
        <div className="elves">
          {players.map((p) => (
            <div key={p.elf} className="elf-row">
              <span className="n">{pad(p.elf)}</span>
              <span className="hand" style={{ color: p.elf === me.elf ? 'var(--gold)' : undefined }}>{p.name}</span>
              <span className="st" style={{ color: p.sealed ? '#8fd9b0' : '#ffd27a' }}>{p.sealed ? 'sealed' : 'writing…'}</span>
            </div>
          ))}
        </div>
      </div>

      {mine && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, alignItems: 'center' }}>
          <span className="small" style={{ fontWeight: 700, alignSelf: 'flex-start' }}>Your card · only on this phone</span>
          <PowerCard kind={mine.kind} title={mine.title} text={mine.text} num="??" style={{ width: 210, minHeight: 270, rotate: '-2deg' }} />
        </div>
      )}

      <div className="paper">
        <h2 className="h2" style={{ fontSize: 16 }}>What happens next</h2>
        <ul className="rules">
          <li>{RULES.NICE} Nice and {RULES.NAUGHTY} Naughty power-ups go into numbered, sealed envelopes.</li>
          <li>At the party we auction the gifts and the envelopes, in person.</li>
          <li>You only find out what a power-up does when you win its envelope.</li>
        </ul>
      </div>
    </div>
  );
}
