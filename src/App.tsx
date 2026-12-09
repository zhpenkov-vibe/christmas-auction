import { useCallback, useEffect, useRef, useState } from 'react';
import { backend } from './backend';
import { RULES } from './config';
import { GameError, isAdmin, newGame, pad, playerByUid } from './game';
import type { Game } from './types';
import { Icon, Stripe } from './ui';
import { Join } from './screens/Join';
import { Draw } from './screens/Draw';
import { Write } from './screens/Write';
import { Done } from './screens/Done';
import { Admin } from './screens/Admin';

export interface Ctx {
  game: Game;
  uid: string;
  admin: boolean;
  /** Apply a rule function to the shared game. Errors become a toast. */
  act: (fn: (g: Game) => Game) => Promise<boolean>;
  toast: (msg: string, err?: boolean) => void;
}

type Tab = 'card' | 'admin';

export default function App() {
  const [uid, setUid] = useState<string | null>(null);
  const [game, setGame] = useState<Game | null | undefined>(undefined);
  const [fatal, setFatal] = useState<string | null>(null);
  const [tab, setTab] = useState<Tab>('admin');
  const [toastMsg, setToastMsg] = useState<{ text: string; err: boolean; key: number } | null>(null);

  useEffect(() => {
    backend.ready().then(setUid).catch((e: Error) => setFatal(`Could not sign in: ${e.message}`));
    return backend.subscribeGame(
      (g) => setGame(g),
      (e) => setFatal(`Could not load the game: ${e.message}`),
    );
  }, []);

  const toastTimer = useRef<number | undefined>(undefined);
  const toast = useCallback((text: string, err = false) => {
    window.clearTimeout(toastTimer.current);
    setToastMsg({ text, err, key: Date.now() });
    toastTimer.current = window.setTimeout(() => setToastMsg(null), 3000);
  }, []);

  const act = useCallback(
    async (fn: (g: Game) => Game) => {
      try {
        await backend.transactGame(fn);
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
  const ctx: Ctx | null = uid ? { game: g, uid, admin, act, toast } : null;

  let screen: React.ReactNode;
  let showTabs = false;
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
    screen = g.phase === 'open' ? <Join ctx={ctx} /> : <Closed />;
  } else if (!me.kind) {
    screen = <Draw ctx={ctx} me={me} />;
  } else if (!me.sealed) {
    screen = <Write ctx={ctx} me={me} />;
  } else if (admin) {
    showTabs = true;
    screen = tab === 'admin' ? <Admin ctx={ctx} /> : <Done ctx={ctx} me={me} />;
  } else {
    screen = <Done ctx={ctx} me={me} />;
  }

  return (
    <div className="app">
      <Stripe />
      {backend.mode === 'demo' && (
        <div className="demo-bar">
          <span>Demo mode · syncs between tabs in this browser</span>
          <a href={`?player=${Math.random().toString(36).slice(2, 7)}`} target="_blank" rel="noopener">
            + new elf tab
          </a>
        </div>
      )}
      {me && (me.kind || me.sealed) && (
        <div className="topbar">
          <span className="chip">
            <span className="hole" />
            <span className="num">{pad(me.elf)}</span>
            <span className="nm">{me.name}</span>
          </span>
          {admin && (
            <span className="admin-badge">
              <Icon name="crown" size={14} />
              ADMIN
            </span>
          )}
        </div>
      )}

      {screen}

      {showTabs && (
        <nav className="tabbar" aria-label="Main">
          <button className="tab" aria-current={tab === 'card' ? 'page' : undefined} onClick={() => setTab('card')}>
            <Icon name="mail" />
            My card
          </button>
          <button className="tab" aria-current={tab === 'admin' ? 'page' : undefined} onClick={() => setTab('admin')}>
            <Icon name="crown" />
            Admin
          </button>
        </nav>
      )}

      {toastMsg && (
        <div key={toastMsg.key} className={`toast${toastMsg.err ? ' err' : ''}`} role="status">
          {toastMsg.text}
        </div>
      )}
    </div>
  );
}

function Closed() {
  return (
    <div className="scroll center" style={{ justifyContent: 'center' }}>
      <p className="eyebrow">Christmas Auction</p>
      <p className="h1">Sign-up is closed</p>
      <p className="sub">All the power-ups are in. Ask Elf {pad(RULES.ADMIN_ELF)} if you think you should be in.</p>
    </div>
  );
}
