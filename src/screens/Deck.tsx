import { useState } from 'react';
import type { Ctx } from '../App';
import { backend } from '../backend';
import { RULES } from '../config';
import { logCardUsed, nameOf, pad } from '../game';
import type { Card, Player } from '../types';
import { GiftBox, PowerCard } from '../ui';
import { Feed } from './Feed';

export function Deck({ ctx, me }: { ctx: Ctx; me: Player }) {
  const { game, cards } = ctx;
  const [sel, setSel] = useState<Card | null>(null);
  const [busy, setBusy] = useState(false);
  const live = [...cards].filter((c) => !c.used).sort((a, b) => (a.lotN ?? 0) - (b.lotN ?? 0));
  const used = cards.filter((c) => c.used);
  const canUse = game.phase === 'powerups';
  const myTurn = game.turn === me.elf;

  const useCard = async () => {
    if (!sel || busy) return;
    setBusy(true);
    try {
      await backend.updateCard(sel.id, { used: true });
      await ctx.act((g) => logCardUsed(g, me.elf, sel.title, sel.kind));
      ctx.toast(`${sel.title} used! Everyone can see it.`);
      setSel(null);
    } catch (e) {
      ctx.toast(`Could not use it: ${(e as Error).message}`, true);
    }
    setBusy(false);
  };

  return (
    <div className="scroll">
      {canUse && (
        <div style={{ background: myTurn ? 'var(--gold)' : 'var(--red)', color: myTurn ? 'var(--ink)' : 'var(--cream)', borderRadius: 18, padding: '12px 14px', display: 'flex', alignItems: 'center', gap: 12 }}>
          <span className="dot" style={{ background: myTurn ? 'var(--ink)' : 'var(--cream)' }} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <strong style={{ fontSize: 15 }}>{myTurn ? 'Your turn! Use a card or pass.' : 'Power-up round is on'}</strong>
            <span style={{ fontSize: 13 }}>{myTurn ? `Elf ${pad(RULES.ADMIN_ELF)} moves on when you’re done.` : `Elf ${pad(game.turn)} · ${nameOf(game, game.turn)} is up.`}</span>
          </div>
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <h2 className="h2">My gift</h2>
        <div className="paper" style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
          <GiftBox mini />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <strong style={{ fontFamily: 'var(--display)', fontSize: 16 }}>{me.gift !== null ? `Gift #${me.gift}` : 'No gift yet'}</strong>
            <span className="muted" style={{ fontSize: 13 }}>
              {me.gift !== null ? (game.phase === 'powerups' || game.phase === 'done' ? 'Open it!' : `Open it when Elf ${pad(RULES.ADMIN_ELF)} says so.`) : 'Bid on a gift lot in the Auction tab.'}
            </span>
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div className="row">
          <h2 className="h2">My power-ups</h2>
          <span className="small">{live.length} left</span>
        </div>
        {live.length === 0 ? (
          <p className="small" style={{ padding: 18, borderRadius: 18, border: '2px dashed rgba(255,246,229,.25)', textAlign: 'center' }}>
            {used.length ? 'All used up. Nice work, elf.' : 'No cards yet. Win a power-up lot to get one.'}
          </p>
        ) : (
          <div className="pcards">
            {live.map((c) => (
              <PowerCard key={c.id} kind={c.kind} title={c.title} text={c.text} num={c.lotN ? pad(c.lotN) : undefined} foot={canUse ? 'Tap to use' : 'Use it after the auction'} onClick={() => setSel(c)} />
            ))}
          </div>
        )}
        {used.length > 0 && <p className="small">Used: {used.map((c) => c.title).join(', ')}</p>}
      </div>

      <Feed game={game} />

      {sel && (
        <div className="overlay bottom" onClick={() => setSel(null)}>
          <div className="sheet" role="dialog" aria-label={`Use ${sel.title}`} onClick={(e) => e.stopPropagation()}>
            <span className="grab" />
            <span className={`pill ${sel.kind === 'nice' ? 'pill-nice' : 'pill-naughty'}`} style={{ alignSelf: 'flex-start' }}>
              {sel.kind === 'nice' ? 'NICE' : 'NAUGHTY'}
            </span>
            <p className="h2" style={{ fontSize: 22 }}>Use {sel.title}?</p>
            <p style={{ fontSize: 15, lineHeight: 1.45 }}>{sel.text}</p>
            <p className="muted">
              {canUse
                ? 'Do it for real in the room. Once you tap Use, the card leaves your deck and everyone sees it in the feed. If it changes coins, tap your coins at the top to adjust them.'
                : 'Cards are used in the power-up round, after the auction and after the gifts are opened.'}
            </p>
            <button className="btn btn-red" disabled={!canUse || busy} onClick={useCard}>
              {busy ? 'Using…' : 'Use it now'}
            </button>
            <button className="btn btn-ghost" onClick={() => setSel(null)}>
              Not yet
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
