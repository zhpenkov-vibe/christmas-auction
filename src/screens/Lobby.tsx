import type { Ctx } from '../App';
import { RULES } from '../config';
import { pad, playerList } from '../game';
import type { Player } from '../types';
import { Envelope } from '../ui';
import { Feed } from './Feed';

export function Lobby({ ctx, me }: { ctx: Ctx; me: Player }) {
  const { game } = ctx;
  const players = playerList(game);
  const sealed = players.filter((p) => p.sealed).length;
  const headline =
    game.phase === 'signup' ? 'You’re in!' : game.phase === 'auction' ? 'The auction is on!' : 'Power-up round';
  const sub =
    game.phase === 'signup'
      ? `Your power-up is sealed. Wait for Elf ${pad(RULES.ADMIN_ELF)} to start the auction.`
      : game.phase === 'auction'
        ? 'Head to the Auction tab to bid.'
        : 'Open your gifts, then use your cards in elf order from My deck.';

  return (
    <div className="scroll">
      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <div style={{ transform: 'scale(.5)', margin: '-37px -52px', flex: 'none' }}>
          <Envelope />
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <h1 className="h1" style={{ fontSize: 22 }}>{headline}</h1>
          <p className="sub">{sub}</p>
        </div>
      </div>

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
            {sealed}
            <small>/{players.length}</small>
          </span>
        </div>
      </div>

      <div className="panel">
        <span className="live">
          <span className="dot" />
          Live · who’s ready
        </span>
        <div className="elves">
          {players.map((p) => {
            const st = game.phase === 'signup' ? (p.sealed ? 'sealed' : p.kind ? 'writing…' : 'drawing…') : `${p.coins} coins`;
            const color = game.phase !== 'signup' ? 'var(--gold)' : p.sealed ? '#8fd9b0' : '#ffd27a';
            return (
              <div key={p.elf} className="elf-row">
                <span className="n">{pad(p.elf)}</span>
                <span className="hand" style={{ color: p.elf === me.elf ? 'var(--gold)' : undefined }}>{p.name}</span>
                <span className="st" style={{ color }}>{st}</span>
              </div>
            );
          })}
        </div>
      </div>

      {game.phase !== 'signup' && <Feed game={game} />}

      <div className="paper">
        <h2 className="h2" style={{ fontSize: 16 }}>House rules</h2>
        <ul className="rules">
          <li>
            Everyone starts with <strong>{RULES.START_COINS} coins</strong>. 1 coin = €1 for charity.
          </li>
          <li>
            Lots alternate: <strong>gift, then power-up</strong>.
          </li>
          <li>Win one gift and you sit out the other gift lots.</li>
          <li>
            Every bid tops the timer up to <strong>{RULES.BID_RESET_SECONDS} seconds</strong>.
          </li>
          <li>Power-ups stay secret until you win one.</li>
          <li>After the auction: open gifts, then use cards in elf order.</li>
        </ul>
      </div>
    </div>
  );
}
