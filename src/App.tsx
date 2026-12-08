import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { backend } from './backend';
import { RULES } from './config';
import { GameError, adjustCoins, coins, closeLot, isAdmin, lotName, nameOf, newGame, pad, playerByUid } from './game';
import type { Card, Game, Sale } from './types';
import { Confetti, Envelope, Icon, PowerCard, Stripe, useNow } from './ui';
import { Join } from './screens/Join';
import { Draw } from './screens/Draw';
import { Write } from './screens/Write';
import { Lobby } from './screens/Lobby';
import { Auction } from './screens/Auction';
import { Deck } from './screens/Deck';
import { Admin } from './screens/Admin';
import { Results } from './screens/Results';

export type Tab = 'lobby' | 'auction' | 'deck' | 'admin';

export interface Ctx {
  game: Game;
  uid: string;
  admin: boolean;
  cards: Card[];
  now: number;
  /** Apply a rule function to the shared game. Errors become a toast. */
  act: (fn: (g: Game) => Game) => Promise<boolean>;
  toast: (msg: string, err?: boolean) => void;
  closeLotNow: () => Promise<void>;
  setTab: (t: Tab) => void;
}

export default function App() {
  const [uid, setUid] = useState<string | null>(null);
  const [game, setGame] = useState<Game | null | undefined>(undefined);
  const [fatal, setFatal] = useState<string | null>(null);
  const [cards, setCards] = useState<Card[]>([]);
  const [tab, setTab] = useState<Tab>('lobby');
  const [toastMsg, setToastMsg] = useState<{ text: string; err: boolean; key: number } | null>(null);
  const [coinSheet, setCoinSheet] = useState(false);
  const [soldShown, setSoldShown] = useState<Sale | null>(null);
  const [revealId, setRevealId] = useState<string | null>(null);
  const now = useNow(250);

  useEffect(() => {
    backend.ready().then(setUid).catch((e: Error) => setFatal(`Could not sign in: ${e.message}`));
    return backend.subscribeGame(
      (g) => setGame(g),
      (e) => setFatal(`Could not load the game: ${e.message}`),
    );
  }, []);

  useEffect(() => {
    if (!uid) return;
    return backend.subscribeOwnedCards(uid, setCards);
  }, [uid]);

  const toastTimer = useRef<number | undefined>(undefined);
  const toast = useCallback((text: string, err = false) => {
    window.clearTimeout(toastTimer.current);
    setToastMsg({ text, err, key: Date.now() });
    toastTimer.current = window.setTimeout(() => setToastMsg(null), 3000);
  }, []);

  const act = useCallback(
    async (fn: (g: Game) => Game) => {
      try {
        await backend.transactGame((g) => ({ game: fn(g) }));
        return true;
      } catch (e) {
        toast(e instanceof GameError ? e.message : `Something went wrong: ${(e as Error).message}`, true);
        return false;
      }
    },
    [toast],
  );

  const g = game ?? newGame();
  const me = playerByUid(g, uid);
  const admin = isAdmin(g, uid);

  const closing = useRef(false);
  const closeLotNow = useCallback(async () => {
    if (closing.current) return;
    closing.current = true;
    try {
      const winner = await backend.transactGame((cur) => {
        const r = closeLot(cur);
        return { game: r.game, result: r.cardWinner };
      });
      if (winner) await backend.updateCard(winner.cardId, { ownerUid: winner.uid, ownerElf: winner.elf, lotN: winner.lotN });
    } catch (e) {
      if (!(e instanceof GameError)) toast(`Could not close the lot: ${(e as Error).message}`, true);
    } finally {
      closing.current = false;
    }
  }, [toast]);

  // The admin's phone is the referee: it closes a lot when the clock runs out.
  useEffect(() => {
    if (admin && g.live && now > g.live.endsAt + 300) void closeLotNow();
  }, [admin, g.live, now, closeLotNow]);

  // When a lot goes live, pull people from the lobby to the auction.
  const wasLive = useRef(false);
  useEffect(() => {
    const isLive = !!g.live;
    if (isLive && !wasLive.current) setTab((t) => (t === 'lobby' ? 'auction' : t));
    wasLive.current = isLive;
  }, [g.live]);

  // Announce every result to everyone. A power-up you won opens as a sealed envelope.
  const seenSales = useRef<number | null>(null);
  useEffect(() => {
    if (game === undefined) return;
    const count = g.sales.length;
    if (seenSales.current === null) {
      seenSales.current = count;
      return;
    }
    if (count > seenSales.current) {
      const sale = g.sales[count - 1];
      if (sale.type === 'powerup' && sale.outcome === 'sold' && me && sale.elf === me.elf && sale.cardId) {
        setRevealId(sale.cardId);
        setSoldShown(null);
      } else if (sale.outcome === 'sold' || sale.outcome === 'free') {
        setSoldShown(sale);
        window.setTimeout(() => setSoldShown((s) => (s === sale ? null : s)), 4500);
      }
    }
    seenSales.current = count;
  }, [game, g.sales, me]);

  const ctx: Ctx | null = useMemo(
    () => (uid ? { game: g, uid, admin, cards, now, act, toast, closeLotNow, setTab } : null),
    [g, uid, admin, cards, now, act, toast, closeLotNow],
  );

  let screen: React.ReactNode;
  let withTabs = false;
  if (fatal) {
    screen = (
      <div className="loading">
        <p className="h2">Oh no, the sleigh is stuck</p>
        <p className="sub">{fatal}</p>
        <button className="btn btn-gold" onClick={() => window.location.reload()}>
          Try again
        </button>
      </div>
    );
  } else if (!ctx || game === undefined) {
    screen = (
      <div className="loading">
        <span className="deck-back" style={{ width: 120, height: 168, borderWidth: 6 }} aria-hidden="true" />
        <p className="sub">Warming up the sleigh…</p>
      </div>
    );
  } else if (!me) {
    screen = g.phase === 'signup' ? <Join ctx={ctx} /> : <Closed game={g} />;
  } else if (!me.kind) {
    screen = <Draw ctx={ctx} me={me} />;
  } else if (!me.sealed) {
    screen = <Write ctx={ctx} me={me} />;
  } else {
    withTabs = true;
    if (tab === 'auction') screen = <Auction ctx={ctx} me={me} />;
    else if (tab === 'deck') screen = <Deck ctx={ctx} me={me} />;
    else if (tab === 'admin' && admin) screen = <Admin ctx={ctx} />;
    else screen = g.phase === 'done' ? <Results ctx={ctx} me={me} /> : <Lobby ctx={ctx} me={me} />;
  }

  const revealCard = revealId ? cards.find((c) => c.id === revealId) ?? null : null;
  const unused = cards.filter((c) => !c.used).length;

  return (
    <div className="app">
      <Stripe />
      {backend.mode === 'demo' && (
        <div className="demo-bar">
          <span>Demo mode · syncs between tabs in this browser</span>
          <a href={`?player=${Math.random().toString(36).slice(2, 7)}`} target="_blank" rel="noopener">
            + new player tab
          </a>
        </div>
      )}
      {me && withTabs && (
        <div className="topbar">
          <span className="chip">
            <span className="hole" />
            <span className="num">{pad(me.elf)}</span>
            <span className="nm">{me.name}</span>
          </span>
          <span style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            {admin && (
              <span className="admin-badge">
                <Icon name="crown" size={14} />
                ADMIN
              </span>
            )}
            <button className="coins" onClick={() => setCoinSheet(true)} aria-label={`${me.coins} coins. Adjust coins`}>
              <Icon name="coin" size={18} />
              {me.coins}
              <Icon name="pencil" size={13} stroke={2.4} />
            </button>
          </span>
        </div>
      )}

      {screen}

      {withTabs && (
        <nav className="tabbar" aria-label="Main">
          <TabBtn tab="lobby" cur={tab} set={setTab} icon="home" label={g.phase === 'done' ? 'Results' : 'Lobby'} />
          <TabBtn tab="auction" cur={tab} set={setTab} icon="gavel" label="Auction" badge={!!g.live && tab !== 'auction'} />
          <TabBtn tab="deck" cur={tab} set={setTab} icon="cards" label="My deck" badge={unused > 0 && g.phase === 'powerups' && tab !== 'deck'} />
          {admin && <TabBtn tab="admin" cur={tab} set={setTab} icon="crown" label="Admin" />}
        </nav>
      )}

      {toastMsg && (
        <div key={toastMsg.key} className={`toast${toastMsg.err ? ' err' : ''}`} role="status">
          {toastMsg.text}
        </div>
      )}

      {soldShown && !revealId && (
        <div className="overlay" onClick={() => setSoldShown(null)}>
          <div className="modal">
            <span className="sold">{soldShown.outcome === 'free' ? 'FREE!' : 'SOLD!'}</span>
            <p className="h2" style={{ fontSize: 20 }}>
              {me && soldShown.elf === me.elf ? `${lotName(soldShown)} is yours!` : `${lotName(soldShown)} goes to ${nameOf(g, soldShown.elf)}`}
            </p>
            <p className="muted" style={{ fontSize: 15 }}>
              {soldShown.outcome === 'free'
                ? 'Last elf without a gift gets it for free.'
                : soldShown.type === 'powerup'
                  ? `For ${coins(soldShown.price)}. Only the winner sees what's inside.`
                  : `For ${coins(soldShown.price)}.`}
            </p>
            <button className="btn btn-dark" onClick={() => setSoldShown(null)}>
              OK
            </button>
          </div>
        </div>
      )}

      {revealId && <Reveal card={revealCard} onDone={() => { setRevealId(null); setTab('deck'); }} />}

      {coinSheet && me && <CoinSheet coins={me.coins} onClose={() => setCoinSheet(false)} onSave={async (d) => {
        const ok = await act((cur) => adjustCoins(cur, me.elf, d));
        if (ok) {
          setCoinSheet(false);
          toast(`Coins updated. Everyone sees it in the feed.`);
        }
      }} />}
    </div>
  );
}

function TabBtn({ tab, cur, set, icon, label, badge }: { tab: Tab; cur: Tab; set: (t: Tab) => void; icon: 'home' | 'gavel' | 'cards' | 'crown'; label: string; badge?: boolean }) {
  return (
    <button className="tab" aria-current={cur === tab ? 'page' : undefined} onClick={() => set(tab)}>
      {badge && <span className="badge" aria-label="new" />}
      <Icon name={icon} />
      {label}
    </button>
  );
}

function Closed({ game }: { game: Game }) {
  return (
    <div className="scroll center" style={{ justifyContent: 'center' }}>
      <p className="eyebrow">Christmas Auction</p>
      <p className="h1">Sign-up is closed</p>
      <p className="sub">
        This game already has {Object.keys(game.players).length} elves and the auction has started. Ask Elf {pad(RULES.ADMIN_ELF)} if you think you should be in.
      </p>
    </div>
  );
}

function Reveal({ card, onDone }: { card: Card | null; onDone: () => void }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="overlay" style={{ flexDirection: 'column', gap: 20 }}>
      <Confetti />
      <p className="eyebrow" style={{ position: 'relative' }}>{card?.lotN ? `Power-up #${card.lotN}` : 'Power-up'}</p>
      <p className="h1" style={{ position: 'relative', textAlign: 'center' }}>{open && card ? `You got ${card.title}!` : 'It’s yours!'}</p>
      {!open || !card ? (
        <Envelope label={card ? 'Tap to break the seal' : 'Opening…'} onClick={card ? () => setOpen(true) : undefined} />
      ) : (
        <PowerCard kind={card.kind} title={card.title} text={card.text} num={card.lotN ? pad(card.lotN) : undefined} foot="Use it in the power-up round" style={{ width: 240, minHeight: 320, animation: 'pop .6s cubic-bezier(.2,.9,.3,1.3) both', position: 'relative' }} />
      )}
      {open && card && (
        <button className="btn btn-gold" style={{ position: 'relative' }} onClick={onDone}>
          Add to my deck
        </button>
      )}
      <p className="small" style={{ position: 'relative' }}>Only you can see this card.</p>
    </div>
  );
}

function CoinSheet({ coins, onClose, onSave }: { coins: number; onClose: () => void; onSave: (delta: number) => void }) {
  const [delta, setDelta] = useState(0);
  const next = Math.max(0, coins + delta);
  return (
    <div className="overlay bottom" onClick={onClose}>
      <div className="sheet" role="dialog" aria-label="Adjust coins" onClick={(e) => e.stopPropagation()}>
        <span className="grab" />
        <p className="h2" style={{ fontSize: 22 }}>Adjust my coins</p>
        <p className="muted">For power-ups like “lose 10 coins”. Everyone sees the change in the feed.</p>
        <div className="row" style={{ justifyContent: 'center', gap: 14 }}>
          <span className="stat-num" style={{ fontSize: 22, color: 'var(--muted)' }}>{coins}</span>
          <Icon name="arrow" color="var(--muted)" />
          <span className="stat-num" style={{ fontSize: 44, color: delta < 0 ? '#b3202f' : delta > 0 ? 'var(--green)' : 'var(--ink)' }}>{next}</span>
        </div>
        <div className="steps4">
          {[-10, -1, 1, 10].map((d) => (
            <button key={d} style={{ background: d < 0 ? 'var(--coal)' : 'var(--green)' }} onClick={() => setDelta((x) => x + d)}>
              {d > 0 ? `+${d}` : `−${Math.abs(d)}`}
            </button>
          ))}
        </div>
        <button className="btn btn-dark" disabled={next === coins} onClick={() => onSave(next - coins)}>
          Save
        </button>
        <button className="btn btn-ghost" onClick={onClose}>
          Cancel
        </button>
      </div>
    </div>
  );
}
