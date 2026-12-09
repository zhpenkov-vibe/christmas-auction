import { useCallback, useEffect, useRef, useState } from 'react';
import { backend } from './backend';
import { EVENT_LABEL } from './config';
import { GameError, isAdmin, newGame, pad, playerByUid } from './game';
import type { Game } from './types';
import { Aurora, Bow, Burst, Garland, Reindeer, Snow, Tilt, Title } from './fx';
import { Icon, PowerCard, Stepper, type StepKey } from './ui';
import { Join } from './screens/Join';
import { Draw } from './screens/Draw';
import { Write, type Draft } from './screens/Write';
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

const CATCH_LINES = ['Ho ho ho! You caught the sleigh.', 'Nice catch, elf!', 'The reindeer say hi.', 'Sleigh spotted. Santa owes you one.', 'Whoosh! Good reflexes.'];

export default function App() {
  const [uid, setUid] = useState<string | null>(null);
  const [game, setGame] = useState<Game | null | undefined>(undefined);
  const [fatal, setFatal] = useState<string | null>(null);
  const [view, setView] = useState<'card' | 'admin'>('admin');
  const [draft, setDraft] = useState<Draft>({ stage: 'reveal', title: '', text: '' });
  const [toastMsg, setToastMsg] = useState<{ text: string; err: boolean; key: number } | null>(null);
  const [catchAt, setCatchAt] = useState<{ x: number; y: number; key: number } | null>(null);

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
    toastTimer.current = window.setTimeout(() => setToastMsg(null), 3200);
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
  const loading = !fatal && (!ctx || game === undefined);

  const step: StepKey = !me ? 'join' : !me.kind ? 'draw' : !me.sealed ? (draft.stage === 'reveal' ? 'draw' : 'write') : 'sealed';

  let screen: React.ReactNode;
  if (fatal) {
    screen = (
      <div className="screen center">
        <h2 className="h1">Oh no, the sleigh is stuck</h2>
        <p className="sub">{fatal}</p>
        <button className="btn btn-gold" onClick={() => window.location.reload()}>
          Try again
        </button>
      </div>
    );
  } else if (loading || !ctx) {
    screen = (
      <div className="screen center" style={{ minHeight: 360, justifyContent: 'center' }}>
        <div className="card-back loading-card" aria-hidden="true">
          <span className="card-back-seal" />
        </div>
        <p className="sub">Warming up the sleigh…</p>
      </div>
    );
  } else if (!me) {
    screen = g.phase === 'open' ? <Join ctx={ctx} /> : <Closed />;
  } else if (!me.kind) {
    screen = <Draw ctx={ctx} me={me} />;
  } else if (!me.sealed) {
    screen = <Write ctx={ctx} me={me} draft={draft} setDraft={setDraft} />;
  } else if (admin && view === 'admin') {
    screen = <Admin ctx={ctx} />;
  } else {
    screen = <Done ctx={ctx} me={me} />;
  }

  const showPreview = step === 'write' && me?.kind;

  return (
    <div className="page">
      <Aurora />
      <Snow />
      <Garland />
      <Reindeer
        onCatch={(at) => {
          setCatchAt({ ...at, key: Date.now() });
          window.setTimeout(() => setCatchAt(null), 1900);
          toast(CATCH_LINES[Math.floor(Math.random() * CATCH_LINES.length)]);
        }}
      />
      {catchAt && <Burst key={catchAt.key} count={36} at={catchAt} />}

      <div className="shell">
        <header className="hero">
          <div className="hero-top">
            <span className="eyebrow">Secret Santa · {EVENT_LABEL}</span>
            {me && (
              <span className="chip" title={`Elf ${pad(me.elf)}`}>
                <span className="chip-hole" aria-hidden="true" />
                <span className="chip-num">{pad(me.elf)}</span>
                <span className="chip-name">{me.name}</span>
                {admin && (
                  <span className="chip-crown" aria-label="Organiser">
                    <Icon name="crown" size={14} stroke={2.4} />
                  </span>
                )}
              </span>
            )}
          </div>
          <Title />
          <p className="lede">Write one secret power-up for our gift auction. Every power-up is anonymous.</p>
          <div className={`hero-row${showPreview ? ' with-preview' : ''}`}>
            <Stepper current={step} />
            {showPreview && (
              <div className="hero-extra hero-preview">
                <span className="hero-preview-label">Live preview</span>
                <Tilt max={16}>
                  <PowerCard kind={me!.kind!} num="??" title={draft.title || 'Your card name'} text={draft.text || 'What happens when someone uses it.'} dim={!draft.title && !draft.text} />
                </Tilt>
              </div>
            )}
          </div>
        </header>

        <main className="stage">
          {me?.sealed && admin && (
            <div className="seg" role="tablist" aria-label="View">
              <button role="tab" aria-selected={view === 'card'} onClick={() => setView('card')}>
                <Icon name="mail" size={18} />
                My card
              </button>
              <button role="tab" aria-selected={view === 'admin'} onClick={() => setView('admin')}>
                <Icon name="crown" size={18} />
                Organiser
              </button>
            </div>
          )}
          <div className="stage-card" key={`${step}-${view}-${loading}`}>
            <Bow />
            {screen}
          </div>
        </main>
      </div>

      {backend.mode === 'demo' && (
        <div className="demo-pill">
          <span>Demo mode</span>
          <a href={`?player=${Math.random().toString(36).slice(2, 7)}`} target="_blank" rel="noopener">
            + elf tab
          </a>
        </div>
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
    <div className="screen center">
      <h2 className="h1">Sign-up is closed</h2>
      <p className="sub">All the power-ups are in. Ask the organiser if you think you should be in.</p>
    </div>
  );
}
