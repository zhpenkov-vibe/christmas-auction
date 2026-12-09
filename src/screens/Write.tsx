import { useState } from 'react';
import type { Ctx } from '../App';
import { backend } from '../backend';
import { GAME_ID, RULES } from '../config';
import { seal } from '../game';
import { Tilt } from '../fx';
import type { Player } from '../types';
import { CardBack, Icon, KindIcon, PowerCard } from '../ui';

export interface Draft {
  stage: 'reveal' | 'form';
  title: string;
  text: string;
}

const IDEAS = {
  nice: [
    ['Grinch Grab', 'Steal any gift that has already been opened.'],
    ['Snowball Freeze', 'Freeze one elf. They can’t bid on the next gift.'],
    ['Snow Globe Shake', 'Pick two elves. They swap gifts.'],
  ],
  naughty: [
    ['Lump of Coal', 'Sit out the next auction round.'],
    ['Carol Call', 'Sing a Christmas song before you open your gift.'],
    ['Taxman Elf', 'Give 5 coins to the charity pot.'],
  ],
} as const;

/** The author keeps a copy of their own card on their phone only, so they can look back at it. */
export const myCardKey = (uid: string) => `xa:${GAME_ID}:mycard:${uid}`;

/** Phase 3 (reveal) and phase 4 (write). The same card object travels between them. */
export function Write({ ctx, me, draft, setDraft }: { ctx: Ctx; me: Player; draft: Draft; setDraft: (d: Draft) => void }) {
  const kind = me.kind!;
  const nice = kind === 'nice';
  const [busy, setBusy] = useState(false);
  const { title, text } = draft;
  const ready = title.trim().length > 0 && text.trim().length > 0 && !busy;
  const set = (patch: Partial<Draft>) => setDraft({ ...draft, ...patch });

  const submit = async () => {
    if (!ready) return;
    if (ctx.game.phase !== 'open') {
      ctx.toast('Submissions are closed.', true);
      return;
    }
    setBusy(true);
    try {
      const card = { kind, title: title.trim(), text: text.trim(), createdAt: Date.now() };
      await backend.createCard(card);
      try {
        localStorage.setItem(myCardKey(ctx.uid), JSON.stringify(card));
      } catch {
        /* private mode: the copy is only a nicety */
      }
      const ok = await ctx.act((g) => seal(g, me.elf));
      if (!ok) setBusy(false);
    } catch (e) {
      ctx.toast(`Could not seal it: ${(e as Error).message}`, true);
      setBusy(false);
    }
  };

  if (draft.stage === 'reveal') {
    return (
      <div className={`phase-center reveal ${kind}`}>
        <div className="reveal-stage">
          <span className="rays" aria-hidden="true" />
          <span className="halo" aria-hidden="true" />
          <Tilt max={14} radius={22}>
            <div className="flip vt-card" aria-hidden="true">
              <div className="flip-inner">
                <CardBack className="flip-back" />
                <div className={`kind-face ${kind}`}>
                  <span className="kind-face-icon">
                    <KindIcon kind={kind} size={50} />
                  </span>
                  <span className="kind-face-word">{nice ? 'Nice' : 'Naughty'}</span>
                  <span className="kind-face-foot">{nice ? 'Bring joy' : 'Bring chaos'}</span>
                </div>
              </div>
            </div>
          </Tilt>
        </div>
        <div className="phase-head">
          <h2 className="display">{nice ? 'You drew Nice!' : 'Ooh, you drew Naughty!'}</h2>
          <p className="sub">{nice ? 'Write a power-up that gives the winner an edge.' : 'Write a power-up with a sneaky catch. Lump-of-coal energy, but fun.'}</p>
        </div>
        <button className="btn btn-gold cta" onClick={() => set({ stage: 'form' })}>
          Write my power-up
          <span className="btn-arrow" aria-hidden="true">→</span>
        </button>
      </div>
    );
  }

  return (
    <div className="write">
      <div className="write-card">
        <Tilt max={16} radius={24}>
          <PowerCard kind={kind} num="??" title={title || 'Your card name'} text={text || 'What happens when someone uses it.'} dim={!title && !text} className="vt-card big" />
        </Tilt>
        <p className="write-card-note">
          <Icon name="eye" size={16} />
          Only you see this. Nobody will know it’s yours.
        </p>
      </div>

      <section className="panel write-form" aria-labelledby="write-h">
        <div className="panel-head stacked">
          <span className={`pill ${nice ? 'pill-nice' : 'pill-naughty'}`}>{nice ? 'Nice' : 'Naughty'} power-up</span>
          <h2 id="write-h" className="h1">
            Write your card
          </h2>
        </div>

        <label className="field">
          <span className="field-label">
            Card name
            <span className={`count${title.length > RULES.TITLE_MAX - 5 ? ' warn' : ''}`}>
              {title.length}/{RULES.TITLE_MAX}
            </span>
          </span>
          <input className="input" value={title} maxLength={RULES.TITLE_MAX} placeholder={nice ? 'e.g. Grinch Grab' : 'e.g. Lump of Coal'} onChange={(e) => set({ title: e.target.value })} />
        </label>
        <label className="field">
          <span className="field-label">
            What happens when it’s used?
            <span className={`count${text.length > RULES.TEXT_MAX - 15 ? ' warn' : ''}`}>
              {text.length}/{RULES.TEXT_MAX}
            </span>
          </span>
          <textarea className="input" value={text} maxLength={RULES.TEXT_MAX} rows={3} placeholder="Keep it doable in the room: swap, steal, skip a round, open a gift…" onChange={(e) => set({ text: e.target.value })} />
        </label>

        <div className="ideas">
          <span className="field-label">Need a spark?</span>
          <div className="ideas-row">
            {IDEAS[kind].map(([t, d]) => (
              <button key={t} className="idea" onClick={() => set({ title: t, text: d })}>
                {t}
              </button>
            ))}
          </div>
        </div>

        <button className="btn btn-red" disabled={!ready} onClick={submit}>
          <Icon name="lock" size={20} />
          {busy ? 'Sealing…' : 'Seal the envelope'}
        </button>
        <p className="fine">Once sealed it can’t be changed. It joins the pool anonymously.</p>
      </section>
    </div>
  );
}
