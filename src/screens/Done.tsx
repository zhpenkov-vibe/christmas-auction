import { useRef, useState, type PointerEvent } from 'react';
import type { Ctx } from '../App';
import { EVENT_LABEL, GAME_ID } from '../config';
import { pad } from '../game';
import { Burst, reducedMotion } from '../fx';
import type { Player } from '../types';
import { Icon } from '../ui';

/** Celebrate only the first time this device sees its sealed card. */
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
  const [celebrate] = useState(() => firstTime(ctx.uid));
  const env = useRef<HTMLDivElement>(null);

  // The envelope tilts toward the cursor, like a real card held up to the light.
  const follow = (e: PointerEvent<HTMLDivElement>) => {
    const el = env.current;
    if (!el || e.pointerType !== 'mouse' || reducedMotion()) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    el.style.setProperty('--rx', `${(0.5 - y) * 14}deg`);
    el.style.setProperty('--ry', `${(x - 0.5) * 18}deg`);
    el.style.setProperty('--mx', `${x * 100}%`);
    el.style.setProperty('--my', `${y * 100}%`);
    el.classList.add('lit');
  };
  const leave = () => env.current?.classList.remove('lit');

  return (
    <div className="phase-center sealed">
      {celebrate && <Burst />}
      <div
        ref={env}
        className={`env vt-card${celebrate ? ' animate' : ''}`}
        aria-hidden="true"
        onPointerMove={follow}
        onPointerLeave={leave}
      >
        <div className="env-body">
          <div className="env-flap" />
          <div className="env-seal">
            <Icon name="star" size={26} stroke={2} />
          </div>
          <span className="env-no">Elf {pad(me.elf)}</span>
        </div>
        <span className="env-shine" />
      </div>

      <div className="phase-head">
        <h2 className="display">Sealed, {me.name}!</h2>
        <p className="sub">Your power-up is in, and it’s anonymous. See you on {EVENT_LABEL}.</p>
      </div>

      {onDesk && (
        <button className="btn btn-gold cta" onClick={onDesk}>
          <Icon name="crown" size={18} />
          Organiser desk
        </button>
      )}
    </div>
  );
}
