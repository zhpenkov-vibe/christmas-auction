import { useState } from 'react';
import type { Ctx } from '../App';
import { backend } from '../backend';
import { GAME_ID, RULES } from '../config';
import { seal } from '../game';
import type { Player } from '../types';
import { CardBack, Icon, KindIcon, PowerCard } from '../ui';
import { Tilt } from '../fx';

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
      await ctx.act((g) => seal(g, me.elf));
    } catch (e) {
      ctx.toast(`Could not seal it: ${(e as Error).message}`, true);
    }
    setBusy(false);
  };

  if (draft.stage === 'reveal') {
    return (
      <div className="screen center">
        <div className={`reveal ${kind}`}>
          <span className="rays" aria-hidden="true" />
          <Tilt max={16} radius={20}>
            <div className="flip" aria-hidden="true">
              <div className="flip-inner">
                <CardBack style={{ position: 'absolute', inset: 0 }} />
                <div className={`kind-face ${kind}`}>
                  <span className="kind-face-icon">
                    <KindIcon kind={kind} size={46} />
                  </span>
                  <span className="kind-face-word">{nice ? 'Nice' : 'Naughty'}</span>
                </div>
              </div>
            </div>
          </Tilt>
        </div>
        <div className="screen-head">
          <h2 className="h1">{nice ? 'You got Nice!' : 'Ooh, Naughty!'}</h2>
          <p className="sub">{nice ? 'Write a power-up that gives the winner an edge.' : 'Write a power-up with a sneaky catch. Lump-of-coal energy, but fun.'}</p>
        </div>
        <button className="btn btn-gold" onClick={() => set({ stage: 'form' })}>
          Write my power-up
        </button>
      </div>
    );
  }

  return (
    <div className="screen">
      <div className="screen-head">
        <span className={`pill ${nice ? 'pill-nice' : 'pill-naughty'}`}>{nice ? 'Nice' : 'Naughty'} power-up</span>
        <h2 className="h1">Write your card</h2>
      </div>

      <PowerCard kind={kind} num="??" title={title || 'Your card name'} text={text || 'What happens when someone uses it.'} dim={!title && !text} className="inline-preview" />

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
    </div>
  );
}
