import { useCallback, useEffect, useState } from 'react';
import type { Ctx } from '../App';
import { backend } from '../backend';
import { RULES } from '../config';
import { kick, pad, playerList, printOrder, setPhase } from '../game';
import type { Card } from '../types';
import { Icon } from '../ui';
import { PrintSheet } from './PrintSheet';

export function Admin({ ctx }: { ctx: Ctx }) {
  const { game, act, toast } = ctx;
  const players = playerList(game);
  const sealed = players.filter((p) => p.sealed);
  const drawnNice = players.filter((p) => p.kind === 'nice').length;
  const drawnNaughty = players.filter((p) => p.kind === 'naughty').length;
  const [cardCount, setCardCount] = useState<number | null>(null);
  const [printing, setPrinting] = useState<Card[] | null>(null);
  const [busy, setBusy] = useState(false);

  // Only the number of cards is ever kept on screen, never their text.
  const refresh = useCallback(async () => {
    try {
      setCardCount((await backend.listCards()).length);
    } catch (e) {
      toast(`Could not count the cards: ${(e as Error).message}`, true);
    }
  }, [toast]);
  useEffect(() => {
    void refresh();
  }, [refresh, sealed.length]);

  const print = async () => {
    if (busy) return;
    setBusy(true);
    try {
      const cards = printOrder(await backend.listCards());
      if (!cards.length) {
        toast('No cards yet.', true);
        return;
      }
      const missing = players.filter((p) => !p.sealed);
      if (missing.length && !window.confirm(`${missing.length} elf(s) haven’t sealed a card yet (${missing.map((p) => p.name).join(', ')}). Print the ${cards.length} you have?`)) return;
      setPrinting(cards);
    } catch (e) {
      toast(`Could not load the cards: ${(e as Error).message}`, true);
    } finally {
      setBusy(false);
    }
  };

  const reset = async () => {
    if (!window.confirm('Reset EVERYTHING? All elves and all cards are deleted.')) return;
    if (window.prompt('Type RESET to confirm') !== 'RESET') return;
    await backend.resetAll();
    toast('Everything was reset.');
  };

  return (
    <div className="scroll">
      <div>
        <p className="eyebrow">Organiser · Elf {pad(RULES.ADMIN_ELF)}</p>
        <h1 className="h1">Power-up cards</h1>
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
            {sealed.length}
            <small>/{RULES.ELVES}</small>
          </span>
        </div>
      </div>
      <p className="small">
        Drawn so far: {drawnNice}/{RULES.NICE} Nice · {drawnNaughty}/{RULES.NAUGHTY} Naughty
      </p>

      <div className="panel" style={{ gap: 4 }}>
        <span className="live">
          <span className="dot" />
          Elves
        </span>
        {players.map((p) => (
          <div key={p.elf} className="elf-row" style={{ minHeight: 36 }}>
            <span className="n">{pad(p.elf)}</span>
            <span className="hand">{p.name}</span>
            <span className="st" style={{ color: p.sealed ? '#8fd9b0' : '#ffd27a' }}>{p.sealed ? 'sealed' : p.kind ? 'writing' : 'drawing'}</span>
            {p.elf !== RULES.ADMIN_ELF && !p.sealed && (
              <button className="kick" aria-label={`Remove ${p.name}`} onClick={() => window.confirm(`Remove ${p.name} from Elf ${pad(p.elf)}? Their tag becomes free again.`) && act((g) => kick(g, p.elf))}>
                remove
              </button>
            )}
          </div>
        ))}
        {!players.length && <span className="small">Nobody yet.</span>}
      </div>

      <div className="paper" style={{ gap: 12 }}>
        <div className="row">
          <h2 className="h2" style={{ fontSize: 18 }}>Print the cards</h2>
          <span className="pill pill-soft">{cardCount ?? '…'} in the pool</span>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }} aria-hidden="true">
          {Array.from({ length: cardCount ?? 0 }, (_, i) => (
            <span key={i} style={{ width: 36, height: 26, borderRadius: 5, padding: 3, background: 'var(--stripe)', display: 'flex' }}>
              <span style={{ flex: 1, borderRadius: 3, background: 'var(--cream)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <span style={{ width: 9, height: 9, borderRadius: 999, background: 'var(--red)' }} />
              </span>
            </span>
          ))}
        </div>
        <ul className="rules" style={{ color: 'var(--ink)' }}>
          <li>The cards are never shown here. They go straight to the printer, 4 per A4 page, in a shuffled order.</li>
          <li>The print preview does show them, small. Look away, or ask someone else to press Print.</li>
          <li>Cut along the dashed lines, fold each card and seal it. Write the card’s number (No. 01, No. 02…) on its envelope.</li>
        </ul>
        <button className="btn btn-red" disabled={busy || !cardCount} onClick={print}>
          <Icon name="mail" size={20} />
          {busy ? 'Getting the cards…' : `Print ${cardCount ?? ''} card${cardCount === 1 ? '' : 's'}`}
        </button>
        <span className="muted" style={{ fontSize: 13 }}>Best from a laptop. Turn on “Background graphics” in the print dialog for the striped borders.</span>
      </div>

      <div className="panel" style={{ gap: 10 }}>
        <div className="row">
          <span style={{ fontWeight: 700 }}>Submissions are {game.phase === 'open' ? 'open' : 'closed'}</span>
          <span className={`pill ${game.phase === 'open' ? 'pill-nice' : 'pill-naughty'}`}>{game.phase === 'open' ? 'OPEN' : 'CLOSED'}</span>
        </div>
        <span className="small">Close them before printing so no late card sneaks in.</span>
        <button className="btn btn-ghost" onClick={() => act((g) => setPhase(g, game.phase === 'open' ? 'closed' : 'open'))}>
          {game.phase === 'open' ? 'Close submissions' : 'Reopen submissions'}
        </button>
      </div>

      <div className="panel" style={{ borderColor: 'rgba(255,122,126,.35)' }}>
        <span className="live" style={{ color: '#ff9a9e' }}>Danger zone</span>
        <span className="small">Wipes every elf and card, for a rehearsal or a fresh start.</span>
        <button className="btn btn-ghost" style={{ borderColor: 'rgba(255,122,126,.5)', color: '#ffb3b6' }} onClick={reset}>
          Reset everything
        </button>
      </div>

      {printing && <PrintSheet cards={printing} onDone={() => setPrinting(null)} />}
    </div>
  );
}
