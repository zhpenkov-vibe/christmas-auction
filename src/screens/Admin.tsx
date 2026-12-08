import { useState } from 'react';
import type { Ctx } from '../App';
import { backend } from '../backend';
import { RULES } from '../config';
import {
  addTime,
  coins,
  currentLot,
  eligibleForGift,
  kick,
  lotName,
  nameOf,
  nextTurn,
  openAuction,
  pad,
  playerList,
  setPhase,
  startLot,
  totals,
  undoLastSale,
} from '../game';
import type { Phase } from '../types';

const PHASES: [Phase, string][] = [
  ['signup', 'Sign-up'],
  ['auction', 'Auction'],
  ['powerups', 'Cards'],
  ['done', 'Done'],
];

export function Admin({ ctx }: { ctx: Ctx }) {
  const { game, act, now, toast } = ctx;
  const [busy, setBusy] = useState(false);
  const players = playerList(game);
  const sealed = players.filter((p) => p.sealed);
  const run = async (f: () => Promise<unknown>) => {
    if (busy) return;
    setBusy(true);
    try {
      await f();
    } finally {
      setBusy(false);
    }
  };

  const goPhase = (p: Phase) =>
    run(async () => {
      if (p === game.phase) return;
      if (p === 'auction' && game.phase === 'signup') return doOpenAuction();
      if (!window.confirm(`Switch the whole game to “${PHASES.find((x) => x[0] === p)?.[1]}”?`)) return;
      await act((g) => setPhase(g, p));
    });

  const doOpenAuction = async () => {
    const missing = players.filter((p) => !p.sealed);
    const msg = missing.length
      ? `${missing.length} elf(s) haven’t sealed a card yet (${missing.map((p) => p.name).join(', ')}). Open the auction anyway?`
      : `Open the auction with ${players.length} gifts and ${sealed.length} power-ups?`;
    if (!window.confirm(msg)) return;
    try {
      const cards = await backend.listCards();
      await act((g) => openAuction(g, cards.map((c) => c.id)));
    } catch (e) {
      toast(`Could not read the cards: ${(e as Error).message}`, true);
    }
  };

  const undo = () =>
    run(async () => {
      if (!window.confirm('Undo the last result? Coins go back and the lot can be auctioned again.')) return;
      try {
        const res = await backend.transactGame((g) => {
          const r = undoLastSale(g);
          return { game: r.game, result: r.cardToRelease };
        });
        if (res) await backend.updateCard(res, { ownerUid: null, ownerElf: null, lotN: null });
      } catch (e) {
        toast((e as Error).message, true);
      }
    });

  const reset = () =>
    run(async () => {
      if (!window.confirm('Reset the WHOLE game? Everyone, every card and every bid is deleted.')) return;
      if (window.prompt('Type RESET to confirm') !== 'RESET') return;
      await backend.resetAll();
      toast('Game reset.');
    });

  const lot = currentLot(game);
  const live = game.live;
  const left = live ? Math.max(0, Math.ceil((live.endsAt - now) / 1000)) : 0;
  const t = totals(game);

  return (
    <div className="scroll">
      <div className="seg" role="group" aria-label="Game phase">
        {PHASES.map(([p, label]) => (
          <button key={p} aria-pressed={game.phase === p} onClick={() => goPhase(p)} disabled={busy}>
            {label}
          </button>
        ))}
      </div>

      {game.phase === 'signup' && (
        <>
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
                {sealed.length}
                <small>/{players.length}</small>
              </span>
            </div>
          </div>
          <div className="panel" style={{ gap: 4 }}>
            <span className="live">Players</span>
            {players.map((p) => (
              <div key={p.elf} className="elf-row" style={{ minHeight: 36 }}>
                <span className="n">{pad(p.elf)}</span>
                <span className="hand">{p.name}</span>
                <span className="st" style={{ color: p.sealed ? '#8fd9b0' : '#ffd27a' }}>{p.sealed ? 'sealed' : p.kind ? 'writing' : 'drawing'}</span>
                {p.elf !== RULES.ADMIN_ELF && (
                  <button className="kick" aria-label={`Remove ${p.name}`} onClick={() => window.confirm(`Remove ${p.name} from Elf ${pad(p.elf)}?`) && act((g) => kick(g, p.elf))}>
                    remove
                  </button>
                )}
              </div>
            ))}
          </div>
          <p className="small">Everyone opens the same link, picks a tag and writes a card. When you’re ready, open the auction. The lots are dealt then: gift, power-up, gift…</p>
          <button className="btn btn-red" disabled={busy || players.length < 2} onClick={() => run(doOpenAuction)}>
            Open the auction
          </button>
        </>
      )}

      {game.phase === 'auction' && (
        <>
          <div className="paper" style={{ borderRadius: 24, padding: 18 }}>
            <div className="row">
              <span className="muted" style={{ fontSize: 13, fontWeight: 700 }}>
                {lot ? `Lot ${(live ? live.index : game.cursor) + 1} of ${game.lots.length}` : 'All lots done'}
              </span>
              {lot && <span className={`pill ${lot.type === 'gift' ? 'pill-red' : 'pill-gold'}`}>{lot.type === 'gift' ? 'GIFT' : 'POWER-UP'}</span>}
            </div>
            <span style={{ fontFamily: 'var(--display)', fontWeight: 900, fontSize: 28, lineHeight: 1 }}>{lot ? lotName(lot) : 'Auction finished'}</span>
            {!live && lot && (
              <>
                <span className="muted" style={{ fontSize: 14 }}>
                  {lot.type === 'gift' ? `${eligibleForGift(game).length} elves without a gift can bid.` : 'Everyone can bid. The card stays secret until it’s won.'}
                  {lot.requeued ? ' (Second round for this lot.)' : ''}
                </span>
                <button className="btn btn-red" disabled={busy} onClick={() => run(() => act((g) => startLot(g)))}>
                  Start lot
                </button>
              </>
            )}
            {live && (
              <>
                <div className="row" style={{ background: 'var(--pine)', color: 'var(--cream)', borderRadius: 16, padding: '12px 14px' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                    <span className="live" style={{ color: 'var(--cream)' }}>
                      <span className="dot" />
                      Live
                    </span>
                    <span style={{ fontFamily: 'var(--display)', fontWeight: 900, fontSize: 26, color: 'var(--gold)' }}>{coins(live.price)}</span>
                    <span style={{ fontSize: 14, fontWeight: 700 }}>{live.leader === null ? 'No bids yet' : `Leading: ${nameOf(game, live.leader)}`}</span>
                  </div>
                  <span style={{ fontFamily: 'var(--display)', fontWeight: 900, fontSize: 34, color: left <= 3 ? '#ff7a7e' : 'var(--cream)' }}>{left}s</span>
                </div>
                <div className="btn-row">
                  <button className="btn btn-ghost" disabled={busy} onClick={() => run(() => act((g) => addTime(g, 10)))}>
                    +10 s
                  </button>
                  <button className="btn btn-dark" style={{ fontFamily: 'var(--body)', fontSize: 15, minHeight: 48 }} disabled={busy} onClick={() => run(ctx.closeLotNow)}>
                    Close now
                  </button>
                </div>
                <span className="muted" style={{ fontSize: 13 }}>Keep this screen open. Your phone closes the lot when the clock hits zero.</span>
              </>
            )}
            {!lot && (
              <button className="btn btn-gold" disabled={busy} onClick={() => goPhase('powerups')}>
                Start the power-up round
              </button>
            )}
          </div>

          <div className="row">
            <h2 className="h2" style={{ fontSize: 17 }}>Lots</h2>
            <span className="small">
              {game.sales.filter((s) => s.outcome === 'sold' || s.outcome === 'free').length} won · {t.spent} coins bid
            </span>
          </div>
          <ol className="list lots">
            {game.lots.map((l, i) => ({ l, i })).slice(Math.max(0, game.cursor - 2), Math.max(0, game.cursor - 2) + 8).map(({ l, i }) => {
              const sale = [...game.sales].reverse().find((s) => s.lotIndex === i);
              const isCur = i === (live ? live.index : game.cursor);
              const res = sale
                ? sale.outcome === 'sold'
                  ? `${nameOf(game, sale.elf)} · ${sale.price}`
                  : sale.outcome === 'free'
                    ? `${nameOf(game, sale.elf)} · free`
                    : sale.outcome === 'requeued'
                      ? 'no bids, again later'
                      : 'no bids'
                : isCur
                  ? live
                    ? 'live'
                    : 'up next'
                  : '';
              return (
                <li key={i} className={isCur ? 'cur' : undefined}>
                  <span className="ln">{pad(i + 1)}</span>
                  <span style={{ width: 8, height: 8, borderRadius: 999, background: l.type === 'gift' ? 'var(--red)' : 'var(--gold)', flex: 'none' }} />
                  <span className="lt">{lotName(l)}</span>
                  <span className="lr" style={{ color: isCur ? 'var(--gold)' : undefined }}>{res}</span>
                </li>
              );
            })}
          </ol>
          <button className="link-btn" style={{ alignSelf: 'center' }} disabled={busy || !!live || game.sales.length === 0} onClick={undo}>
            Undo last result
          </button>
        </>
      )}

      {game.phase === 'powerups' && (
        <>
          <p className="sub">Everyone opens their gift first. Then each elf takes a turn, in order, to use cards from My deck.</p>
          <div className="paper" style={{ borderRadius: 22 }}>
            <span className="muted" style={{ fontSize: 13 }}>Now playing</span>
            <span style={{ fontFamily: 'var(--display)', fontWeight: 900, fontSize: 26 }}>
              Elf {pad(game.turn)} · {nameOf(game, game.turn)}
            </span>
            <button className="btn btn-red" disabled={busy} onClick={() => run(() => act((g) => nextTurn(g)))}>
              Next elf
            </button>
          </div>
          <button className="btn btn-gold" disabled={busy} onClick={() => goPhase('done')}>
            Finish and show results
          </button>
        </>
      )}

      {game.phase === 'done' && (
        <div className="paper">
          <strong>The game is finished.</strong>
          <span className="muted" style={{ fontSize: 14 }}>Everyone sees the results in their first tab. {t.coinsGone} coins = €{t.coinsGone} for charity.</span>
        </div>
      )}

      <div className="panel" style={{ marginTop: 12, borderColor: 'rgba(255,122,126,.35)' }}>
        <span className="live" style={{ color: '#ff9a9e' }}>Danger zone</span>
        <span className="small">Wipes everything so you can rehearse and start fresh.</span>
        <button className="btn btn-ghost" style={{ borderColor: 'rgba(255,122,126,.5)', color: '#ffb3b6' }} disabled={busy} onClick={reset}>
          Reset the game
        </button>
      </div>
    </div>
  );
}
