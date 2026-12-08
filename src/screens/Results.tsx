import type { Ctx } from '../App';
import { pad, playerList, totals } from '../game';
import type { Player } from '../types';
import { Confetti } from '../ui';
import { Feed } from './Feed';

export function Results({ ctx, me }: { ctx: Ctx; me: Player }) {
  const { game } = ctx;
  const players = playerList(game);
  const t = totals(game);
  const sold = game.sales.filter((s) => s.outcome === 'sold');
  const top = [...sold].sort((a, b) => b.price - a.price)[0];
  const cardsWon = new Map<number, number>();
  sold.filter((s) => s.type === 'powerup' && s.elf !== null).forEach((s) => cardsWon.set(s.elf!, (cardsWon.get(s.elf!) ?? 0) + 1));
  const most = [...cardsWon.entries()].sort((a, b) => b[1] - a[1])[0];

  return (
    <div className="scroll" style={{ position: 'relative' }}>
      <Confetti />
      <div style={{ position: 'relative' }}>
        <p className="eyebrow">Christmas Auction</p>
        <h1 className="title" style={{ fontSize: 32 }}>That’s a wrap!</h1>
      </div>

      <div style={{ position: 'relative', background: 'var(--red)', borderRadius: 26, padding: 20, display: 'flex', flexDirection: 'column', gap: 4, boxShadow: '0 8px 0 var(--red-dark)' }}>
        <span style={{ fontSize: 14, fontWeight: 500 }}>Raised for charity</span>
        <span style={{ fontFamily: 'var(--display)', fontWeight: 900, fontSize: 52, lineHeight: 1 }}>€{t.coinsGone}</span>
        <span style={{ fontSize: 14 }}>
          {t.coinsGone} coins gone from {players.length} wallets · 1 coin = €1
        </span>
      </div>

      <div style={{ position: 'relative', display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 10 }}>
        <div className="paper" style={{ gap: 2 }}>
          <span className="muted" style={{ fontSize: 12 }}>Top bid</span>
          <span className="stat-num" style={{ fontSize: 22 }}>{top ? top.price : 0}</span>
          <span className="hand" style={{ fontSize: 18 }}>{top && top.elf !== null ? game.players[String(top.elf)]?.name : '—'}</span>
        </div>
        <div className="paper" style={{ gap: 2 }}>
          <span className="muted" style={{ fontSize: 12 }}>Most power-ups</span>
          <span className="stat-num" style={{ fontSize: 22 }}>{most ? most[1] : 0}</span>
          <span className="hand" style={{ fontSize: 18 }}>{most ? game.players[String(most[0])]?.name : '—'}</span>
        </div>
      </div>

      <div className="panel results-table" style={{ position: 'relative' }}>
        <div className="r h">
          <span>Elf</span>
          <span>Name</span>
          <span>Gift</span>
          <span style={{ textAlign: 'right' }}>Coins</span>
        </div>
        {players.map((p) => (
          <div key={p.elf} className="r">
            <span style={{ fontFamily: 'var(--display)', fontWeight: 700, fontSize: 11, color: 'var(--mint)' }}>{pad(p.elf)}</span>
            <span className="hand" style={{ fontSize: 21, lineHeight: 1, color: p.elf === me.elf ? 'var(--gold)' : undefined }}>{p.name}</span>
            <strong>{p.gift !== null ? `#${p.gift}` : '—'}</strong>
            <strong style={{ textAlign: 'right', color: 'var(--gold)' }}>{p.coins}</strong>
          </div>
        ))}
      </div>

      <div style={{ position: 'relative' }}>
        <Feed game={game} limit={6} />
      </div>
      <p className="hand" style={{ position: 'relative', textAlign: 'center', fontSize: 26, color: 'var(--gold)' }}>Весела Коледа, elves!</p>
    </div>
  );
}
