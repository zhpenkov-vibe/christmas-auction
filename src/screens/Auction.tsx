import { useState } from 'react';
import type { Ctx } from '../App';
import { RULES } from '../config';
import { bid, coins, currentLot, eligibleForGift, lotName, nameOf, pad } from '../game';
import type { Player } from '../types';
import { Envelope, GiftBox } from '../ui';

export function Auction({ ctx, me }: { ctx: Ctx; me: Player }) {
  const { game, now } = ctx;
  const [busy, setBusy] = useState(false);

  if (game.phase === 'signup') {
    return (
      <div className="scroll center" style={{ justifyContent: 'center' }}>
        <GiftBox bob />
        <h1 className="h1">The auction hasn’t started</h1>
        <p className="sub">When Elf {pad(RULES.ADMIN_ELF)} starts the first lot, it shows up here on everyone’s phone.</p>
      </div>
    );
  }

  if (game.phase !== 'auction') {
    return (
      <div className="scroll">
        <h1 className="h1">The auction is over</h1>
        <Results ctx={ctx} />
      </div>
    );
  }

  const live = game.live;
  const lot = currentLot(game);
  const lotNo = live ? live.index + 1 : game.cursor + 1;

  if (!live || !lot) {
    return (
      <div className="scroll center">
        <span className="live">
          <span className="dot" />
          {lot ? `Up next · lot ${lotNo} of ${game.lots.length}` : 'All lots done'}
        </span>
        {lot ? (lot.type === 'gift' ? <GiftBox n={lot.n} bob /> : <Envelope n={lot.n} />) : <GiftBox bob />}
        <h1 className="h1">{lot ? lotName(lot) : 'That was the last lot!'}</h1>
        <p className="sub">
          {lot ? `Waiting for Elf ${pad(RULES.ADMIN_ELF)} to start the bidding.` : `Elf ${pad(RULES.ADMIN_ELF)} will start the power-up round soon.`}
        </p>
        {lot?.type === 'gift' && me.gift !== null && <p className="small">You already have Gift #{me.gift}, so you’ll sit this one out.</p>}
        <div style={{ alignSelf: 'stretch', textAlign: 'left' }}>
          <Results ctx={ctx} />
        </div>
      </div>
    );
  }

  const isGift = lot.type === 'gift';
  const left = Math.max(0, Math.ceil((live.endsAt - now) / 1000));
  const ringMax = Math.max(RULES.LOT_START_SECONDS, RULES.BID_RESET_SECONDS);
  const ringDeg = Math.min(360, Math.round((left / ringMax) * 360));
  const hot = left <= 3;
  const leading = live.leader === me.elf;
  const blocked = isGift && me.gift !== null;
  const eligible = isGift ? eligibleForGift(game).length : null;

  const place = async (amount: number) => {
    if (busy) return;
    setBusy(true);
    await ctx.act((g) => bid(g, me.elf, amount));
    setBusy(false);
  };

  return (
    <div className="scroll" style={{ gap: 14 }}>
      <div className="lot-head">
        <span className="live">
          <span className="dot" />
          Live · lot {lotNo} of {game.lots.length}
        </span>
        <span className={`pill ${isGift ? 'pill-red' : 'pill-gold'}`}>{isGift ? 'GIFT' : 'POWER-UP'}</span>
      </div>

      <div style={{ display: 'flex', justifyContent: 'center', padding: '4px 0' }}>{isGift ? <GiftBox n={lot.n} bob /> : <Envelope n={lot.n} />}</div>
      <h1 className="h1" style={{ textAlign: 'center', fontSize: 22 }}>{lotName(lot)}</h1>

      <div className="panel price-box" style={{ flexDirection: 'row' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <span className="small">{live.leader === null ? 'No bids yet' : 'Current bid'}</span>
          <span className="price">{live.price}</span>
          <span style={{ fontSize: 15, fontWeight: 700, color: leading ? '#8fd9b0' : 'var(--cream)' }}>
            {leading ? 'You’re leading!' : live.leader === null ? 'Be the first!' : `Leading: ${nameOf(game, live.leader)}`}
          </span>
        </div>
        <div
          className="ring"
          role="timer"
          aria-label={`${left} seconds left`}
          style={{ background: `conic-gradient(${hot ? '#ff7a7e' : 'var(--gold)'} ${ringDeg}deg, rgba(255,246,229,.14) 0deg)` }}
        >
          <span>
            <b style={{ color: hot ? '#ff7a7e' : 'var(--gold)' }}>{left}</b>
            <span className="small" style={{ fontSize: 11 }}>sec</span>
          </span>
        </div>
      </div>

      {blocked ? (
        <div className="paper" style={{ fontSize: 14, lineHeight: 1.4, display: 'block' }}>
          <strong>You already have Gift #{me.gift}.</strong> Gift lots are off for you. Power-ups are still open!
        </div>
      ) : isGift ? (
        <p className="small" style={{ textAlign: 'center' }}>{eligible} elves without a gift can bid on this one.</p>
      ) : (
        <div className="paper" style={{ fontSize: 14, lineHeight: 1.4, display: 'block' }}>
          <strong>Nice or naughty?</strong> Nobody knows. You only see the card if you win it.
        </div>
      )}

      <div className="bids">
        {[1, 3, 5].map((inc) => {
          const target = live.price + inc;
          const off = busy || blocked || leading || target > me.coins;
          return (
            <button key={inc} className={`bidbtn${inc === 5 ? ' hot' : ''}`} disabled={off} aria-label={`Bid ${coins(target)}`} onClick={() => place(target)}>
              <b>+{inc}</b>
              <span>bid {target}</span>
            </button>
          );
        })}
      </div>
      {!blocked && !leading && live.price + 1 > me.coins && <p className="small" style={{ textAlign: 'center' }}>Not enough coins to raise. You have {me.coins}.</p>}

      {live.bids.length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <span className="small" style={{ fontWeight: 700 }}>Latest bids</span>
          <ul className="list">
            {live.bids.slice(0, 4).map((b, i) => (
              <li key={`${b.at}-${b.elf}`} className={i === 0 ? 'first' : undefined}>
                <span className="hand">{b.elf === me.elf ? 'You' : nameOf(game, b.elf)}</span>
                <strong style={{ fontSize: 14 }}>{coins(b.amount)}</strong>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

function Results({ ctx }: { ctx: Ctx }) {
  const { game } = ctx;
  const sold = [...game.sales].reverse().filter((s) => s.outcome === 'sold' || s.outcome === 'free');
  if (!sold.length) return null;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      <span className="small" style={{ fontWeight: 700 }}>Results so far</span>
      <ul className="list">
        {sold.slice(0, 12).map((s) => (
          <li key={`${s.lotIndex}-${s.at}`}>
            <strong style={{ fontSize: 14 }}>{lotName(s)}</strong>
            <span>
              <span className="hand">{nameOf(game, s.elf)}</span> · {s.outcome === 'free' ? 'free' : `${s.price}`}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
