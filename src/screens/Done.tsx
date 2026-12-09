import { useState } from 'react';
import type { Ctx } from '../App';
import { EVENT_LABEL, GAME_ID, RULES } from '../config';
import { pad } from '../game';
import { Burst } from '../fx';
import type { NewCard, Player } from '../types';
import { ElfTags, Icon, PowerCard } from '../ui';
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
    if (sessionStorage.getItem(key) || localStorage.getItem(key)) return false;
    localStorage.setItem(key, '1');
  } catch {
    /* ignore */
  }
  return true;
}

export function Done({ ctx, me }: { ctx: Ctx; me: Player }) {
  const mine = readMyCard(ctx.uid);
  const [celebrate] = useState(() => firstTime(ctx.uid));
  const [peek, setPeek] = useState(false);

  return (
    <div className="screen center">
      {celebrate && <Burst />}
      <div className={`env${celebrate ? ' animate' : ''}`} aria-hidden="true">
        <div className="env-body">
          <div className="env-flap" />
          <div className="env-seal">
            <Icon name="star" size={26} stroke={2} />
          </div>
          <span className="env-no">Elf {pad(me.elf)}</span>
        </div>
      </div>

      <div className="screen-head">
        <h2 className="h1">Sealed, {me.name}!</h2>
        <p className="sub">
          Elf {pad(RULES.ADMIN_ELF)} prints every card and seals it in a numbered envelope, without reading it. See you on {EVENT_LABEL}.
        </p>
      </div>

      {mine && (
        <div className="peek">
          <button className="btn btn-ghost" onClick={() => setPeek((v) => !v)} aria-expanded={peek}>
            {peek ? 'Hide my card' : 'Peek at my card'}
          </button>
          {peek && (
            <div className="peek-card">
              <PowerCard kind={mine.kind} title={mine.title} text={mine.text} num="??" />
              <p className="fine">Only on this phone. Nobody else can see it.</p>
            </div>
          )}
        </div>
      )}

      <div className="mobile-only" style={{ alignSelf: 'stretch' }}>
        <ElfTags game={ctx.game} meElf={me.elf} />
      </div>
    </div>
  );
}
