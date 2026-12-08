import { nameOf } from '../game';
import type { Game } from '../types';

export function Feed({ game, limit = 8 }: { game: Game; limit?: number }) {
  const items = game.feed.slice(0, limit);
  if (!items.length) return null;
  return (
    <div className="panel">
      <span className="live">Live feed</span>
      <ul className="feed">
        {items.map((f) => (
          <li key={f.id}>
            <span className={`fd ${f.tone}`} />
            <span>
              {f.elf !== null && <strong>{nameOf(game, f.elf)} </strong>}
              {f.text}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
