import { useState } from 'react';
import type { Ctx } from '../App';
import { backend } from '../backend';
import { GAME_ID, RULES } from '../config';
import { seal } from '../game';
import type { Player } from '../types';
import { Icon, KindIcon, PowerCard } from '../ui';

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

export function Write({ ctx, me }: { ctx: Ctx; me: Player }) {
  const kind = me.kind!;
  const nice = kind === 'nice';
  const [stage, setStage] = useState<'reveal' | 'form'>('reveal');
  const [title, setTitle] = useState('');
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const ready = title.trim().length > 0 && text.trim().length > 0 && !busy;

  const submit = async () => {
    if (!ready) return;
    if (ctx.game.phase !== 'open') {
      ctx.toast('Submissions are closed. Ask Elf 01 to reopen them.', true);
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

  if (stage === 'reveal') {
    return (
      <div className="scroll center">
        <span className="small" style={{ fontWeight: 700 }}>Step 2 of 3</span>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <h1 className="h1">{nice ? 'You got Nice!' : 'Ooh, Naughty!'}</h1>
          <p className="sub">Nobody will know you wrote it. Your card is printed and sealed without anyone reading it.</p>
        </div>
        <div className={`big-kind ${kind}`}>
          <span className="icon-wrap" style={{ color: nice ? 'var(--green)' : 'var(--ember)' }}>
            <KindIcon kind={kind} size={46} />
          </span>
          <span className="word">{nice ? 'NICE' : 'NAUGHTY'}</span>
          <span style={{ fontSize: 15, lineHeight: 1.45 }}>
            {nice ? 'Write a power-up that gives the winner an advantage.' : 'Write a power-up with a sneaky catch. Lump-of-coal energy, but fun.'}
          </span>
        </div>
        <button className="btn btn-gold" onClick={() => setStage('form')}>
          Write my power-up
        </button>
      </div>
    );
  }

  return (
    <div className="scroll">
      <div className="row">
        <span className={`pill ${nice ? 'pill-nice' : 'pill-naughty'}`}>{nice ? 'NICE' : 'NAUGHTY'} POWER-UP</span>
        <span className="small" style={{ fontWeight: 700 }}>Step 3 of 3</span>
      </div>
      <h1 className="h1" style={{ fontSize: 22 }}>Write your card</h1>

      <PowerCard
        kind={kind}
        num="??"
        title={title || 'Your card name'}
        text={text || 'What happens when someone uses it.'}
        dim={!title && !text}
        style={{ alignSelf: 'center', width: 210, minHeight: 270, rotate: '-2deg' }}
      />

      <label className="field">
        <span className="row">
          <span style={{ fontWeight: 700 }}>Card name</span>
          <span>
            {title.length}/{RULES.TITLE_MAX}
          </span>
        </span>
        <input className="input" value={title} maxLength={RULES.TITLE_MAX} placeholder="e.g. Grinch Grab" onChange={(e) => setTitle(e.target.value)} />
      </label>
      <label className="field">
        <span className="row">
          <span style={{ fontWeight: 700 }}>What happens when it’s used?</span>
          <span>
            {text.length}/{RULES.TEXT_MAX}
          </span>
        </span>
        <textarea className="input" value={text} maxLength={RULES.TEXT_MAX} rows={3} placeholder="e.g. Steal any gift that has already been opened." onChange={(e) => setText(e.target.value)} />
      </label>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <span className="small" style={{ fontWeight: 700 }}>Stuck? Borrow an idea</span>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {IDEAS[kind].map(([t, d]) => (
            <button key={t} className="idea" onClick={() => { setTitle(t); setText(d); }}>
              {t}
            </button>
          ))}
        </div>
      </div>

      <div className="panel" style={{ borderStyle: 'dashed', borderColor: 'rgba(244,183,64,.6)', gap: 6 }}>
        <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--gold)' }}>Guidelines</span>
        <span className="small" style={{ lineHeight: 1.45 }}>
          Keep it doable in the room: swaps, steals, sitting out a round, opening someone’s gift, gaining or losing coins. Keep it kind, and short enough to read out loud.
        </span>
      </div>

      {ready ? (
        <button className="btn btn-red" onClick={submit}>
          <Icon name="mail" size={20} />
          Seal the envelope
        </button>
      ) : (
        <button className="btn btn-dashed" disabled>
          {busy ? 'Sealing…' : 'Fill in both fields to seal it'}
        </button>
      )}
      <p className="small" style={{ textAlign: 'center' }}>Once sealed, it can’t be changed. It goes into the pool anonymously.</p>
    </div>
  );
}
