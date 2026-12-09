import { useState } from 'react';
import type { Ctx } from '../App';
import { EVENT_LABEL, GAME_ID } from '../config';
import { pad } from '../game';
import { Burst, Tilt } from '../fx';
import type { NewCard, Player } from '../types';
import { Icon, PowerCard } from '../ui';
import { myCardKey } from './Write';

function readMyCard(uid: string): NewCard | null {
  try {
    const raw = localStorage.getItem(myCardKey(uid));
    return raw ? (JSON.parse(raw) as NewCard) : null;
  } catch {
    return null;
  }
}

/** Celebrate only the first time this phone sees its sealed card. */
function firstTime(uid: string) {
  const key = `xa:${GAME_ID}:celebrated:${uid}`;
  try {
    if (localStorage.getItem(key)) return false;
    localStorage.setItem(key, '1');
  } catch {
    /* ignore */
  }
  return true;
}

/** Phase 5: the card has become a sealed envelope. */
export function Done({ ctx, me, onDesk }: { ctx: Ctx; me: Player; onDesk?: () => void }) {
  const mine = readMyCard(ctx.uid);
  const [celebrate] = useState(() => firstTime(ctx.uid));
  const [peek, setPeek] = useState(false);

  return (
    <div className="phase-center sealed">
      {celebrate && <Burst />}
      <Tilt max={14} radius={18}>
        <div className={`env vt-card${celebrate ? ' animate' : ''}`} aria-hidden="true">
          <div className="env-body">
            <div className="env-flap" />
            <div className="env-seal">
              <Icon name="star" size={26} stroke={2} />
            </div>
            <span className="env-no">Elf {pad(me.elf)}</span>
          </div>
        </div>
      </Tilt>

      <div className="phase-head">
        <span className="kicker">Step 4 · Sealed</span>
        <h2 className="display">Sealed, {me.name}!</h2>
        <p className="sub">Your power-up is in, and it’s anonymous: nobody will know you wrote it. See you on {EVENT_LABEL}.</p>
      </div>

      <div className="sealed-actions">
        {mine && (
          <button className="btn btn-ghost" onClick={() => setPeek((v) => !v)} aria-expanded={peek}>
            <Icon name="eye" size={18} />
            {peek ? 'Hide my card' : 'Peek at my card'}
          </button>
        )}
        {onDesk && (
          <button className="btn btn-gold" onClick={onDesk}>
            <Icon name="crown" size={18} />
            Organiser desk
          </button>
        )}
      </div>

      {peek && mine && (
        <div className="peek-card">
          <PowerCard kind={mine.kind} title={mine.title} text={mine.text} num="??" />
          <p className="fine">Only on this phone. Nobody else can see it.</p>
        </div>
      )}
    </div>
  );
}
