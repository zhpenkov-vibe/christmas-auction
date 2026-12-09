import { useRef, useState } from 'react';
import type { Ctx } from '../App';
import { EVENT_LABEL, RULES } from '../config';
import { join, pad } from '../game';
import { Bow, Title } from '../fx';
import { Stepper } from '../ui';

export function Join({ ctx }: { ctx: Ctx }) {
  const { game, uid, act } = ctx;
  const [sel, setSel] = useState<number | null>(null);
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  const nameRef = useRef<HTMLInputElement>(null);

  const free = RULES.ELVES - Object.keys(game.players).length;
  const selTaken = sel !== null && !!game.players[String(sel)];
  const canJoin = sel !== null && !selTaken && name.trim().length > 0 && !busy;

  const submit = async () => {
    if (!canJoin || sel === null) return;
    setBusy(true);
    const ok = await act((g) => join(g, sel, name, uid));
    if (!ok) {
      setSel(null);
      setBusy(false);
    }
  };

  return (
    <div className="join">
      <section className="join-hero">
        <p className="eyebrow">Secret Santa · {EVENT_LABEL}</p>
        <Title />
        <p className="lede">
          Write one secret power-up for our gift auction. <strong>Ten are nice, four are naughty</strong>, and every single one is anonymous.
        </p>
        <Stepper current="join" variant="hero" />
      </section>

      <section className="panel join-panel" aria-labelledby="join-h">
        <Bow />
        <div className="panel-head">
          <h2 id="join-h" className="h1">
            Grab your elf tag
          </h2>
          <span className="count-pill">{free === 0 ? 'All taken' : `${free} of ${RULES.ELVES} free`}</span>
        </div>

        <div className="tags" role="group" aria-label="Elf tags">
          {Array.from({ length: RULES.ELVES }, (_, i) => {
            const elf = i + 1;
            const p = game.players[String(elf)];
            const isSel = sel === elf && !p;
            return (
              <span key={elf} className="tag-wrap" style={{ ['--i' as string]: i }}>
                <button
                  className={`tag${p ? ' taken' : ''}${isSel ? ' sel' : ''}`}
                  disabled={!!p}
                  aria-pressed={isSel}
                  aria-label={p ? `Elf ${pad(elf)}, taken by ${p.name}` : `Elf ${pad(elf)}, free`}
                  onClick={() => {
                    setSel(isSel ? null : elf);
                    // The next thing to do is type a name, so go straight there.
                    if (!isSel && !name.trim()) window.setTimeout(() => nameRef.current?.focus(), 120);
                  }}
                >
                  <span className="tag-hole" aria-hidden="true" />
                  <span className="tag-num">{pad(elf)}</span>
                  <span className="tag-name">{p ? p.name : isSel ? name.trim() || 'you!' : 'free'}</span>
                </button>
              </span>
            );
          })}
        </div>

        <div className="join-form">
          <label className="field">
            <span className="field-label">Your name on the tag</span>
            <input
              ref={nameRef}
              className="input hand"
              value={name}
              maxLength={14}
              placeholder="e.g. Стефи"
              autoComplete="given-name"
              enterKeyHint="go"
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && submit()}
            />
          </label>
          <button className="btn btn-red" disabled={!canJoin} onClick={submit}>
            {busy ? 'Joining…' : canJoin ? `Join as Elf ${pad(sel!)}` : sel === null || selTaken ? 'Pick a free tag' : 'Add your name'}
            {canJoin && <span className="btn-arrow" aria-hidden="true">→</span>}
          </button>
        </div>
      </section>
    </div>
  );
}
