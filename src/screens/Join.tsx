import { useState } from 'react';
import type { Ctx } from '../App';
import { RULES } from '../config';
import { join, pad } from '../game';

export function Join({ ctx }: { ctx: Ctx }) {
  const { game, uid, act } = ctx;
  const [sel, setSel] = useState<number | null>(null);
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);

  const joined = Object.keys(game.players).length;
  const selTaken = sel !== null && !!game.players[String(sel)];
  const canJoin = sel !== null && !selTaken && name.trim().length > 0 && !busy;

  const submit = async () => {
    if (!canJoin || sel === null) return;
    setBusy(true);
    const ok = await act((g) => join(g, sel, name, uid));
    if (!ok) setSel(null);
    setBusy(false);
  };

  return (
    <div className="scroll">
      <div>
        <p className="eyebrow">Secret Santa · power-up cards</p>
        <h1 className="title">
          Christmas <em>Auction</em>
        </h1>
      </div>
      <p className="sub">
        Grab an elf tag, find out if you’re writing a <strong style={{ color: '#8fd9b0' }}>Nice</strong> or a{' '}
        <strong style={{ color: 'var(--ember)' }}>Naughty</strong> power-up, and write it. Nobody sees it until it’s printed, sealed and won at the auction.
      </p>

      <div className="panel">
        <div className="row">
          <span className="live">
            <span className="dot" />
            Live
          </span>
          <span style={{ fontSize: 15, fontWeight: 700 }}>
            {joined} of {RULES.ELVES} elves joined
          </span>
        </div>
        <div className="bar">
          <div style={{ width: `${Math.round((joined / RULES.ELVES) * 100)}%` }} />
        </div>
        <span className="small">
          {RULES.ELVES - joined} tags still free · Elf {pad(RULES.ADMIN_ELF)} is the organiser
        </span>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <h2 className="h2">Pick your elf tag</h2>
        <div className="tags">
          {Array.from({ length: RULES.ELVES }, (_, i) => {
            const elf = i + 1;
            const p = game.players[String(elf)];
            const isSel = sel === elf && !p;
            return (
              <button
                key={elf}
                className={`tag${p ? ' taken' : ''}${isSel ? ' sel' : ''}`}
                disabled={!!p}
                aria-pressed={isSel}
                aria-label={p ? `Elf ${pad(elf)}, taken by ${p.name}` : `Elf ${pad(elf)}, free`}
                onClick={() => setSel(isSel ? null : elf)}
              >
                <span className="num">{pad(elf)}</span>
                <span className="nm">{p ? p.name : isSel ? name || 'you' : elf === RULES.ADMIN_ELF ? 'organiser' : 'free'}</span>
              </button>
            );
          })}
        </div>
      </div>

      <label className="field">
        <span>Your name on the tag</span>
        <input
          className="input hand"
          value={name}
          maxLength={14}
          placeholder="e.g. Стефи"
          autoComplete="given-name"
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && submit()}
        />
      </label>

      {canJoin ? (
        <button className="btn btn-red" onClick={submit}>
          Join as Elf {pad(sel!)}
        </button>
      ) : (
        <button className="btn btn-dashed" disabled>
          {busy ? 'Joining…' : sel === null || selTaken ? 'Pick a free tag first' : 'Now write your name'}
        </button>
      )}
    </div>
  );
}
