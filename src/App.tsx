import { useCallback, useEffect, useRef, useState } from 'react';
import { backend } from './backend';
import { EVENT_LABEL } from './config';
import { GameError, isAdmin, newGame, playerByUid } from './game';
import type { Game } from './types';
import { Scene } from './art';
import { Burst, Garland, Reindeer, Snow, viewTransition } from './fx';
import { CardBack, Icon, Stepper, type StepKey } from './ui';

const HAS_VT = typeof document !== 'undefined' && 'startViewTransition' in document;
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

export type Phase = 'loading' | 'fatal' | 'closed' | 'join' | 'draw' | 'reveal' | 'write' | 'sealed' | 'admin';
type View = 'card' | 'admin';

/** Which phase a player is in, from the shared game plus their own local progress. */
function phaseOf(game: Game | null | undefined, uid: string | null, stage: Draft['stage'], view: View): Phase {
  if (game === undefined || !uid) return 'loading';
  const g = game ?? newGame();
  const me = playerByUid(g, uid);
  if (!me) return g.phase === 'open' ? 'join' : 'closed';
  if (!me.kind) return 'draw';
  if (!me.sealed) return stage === 'reveal' ? 'reveal' : 'write';
  return isAdmin(g, uid) && view === 'admin' ? 'admin' : 'sealed';
}

const STEP_OF: Record<Phase, StepKey> = {
  loading: 'join', fatal: 'join', closed: 'join', join: 'join', draw: 'draw', reveal: 'draw', write: 'write', sealed: 'sealed', admin: 'sealed',
};

const CATCH_LINES = ['Ho ho ho! You caught the sleigh.', 'Nice catch, elf!', 'The reindeer say hi.', 'Sleigh spotted. Santa owes you one.', 'Whoosh! Good reflexes.'];

export default function App() {
  const [uid, setUid] = useState<string | null>(null);
  const [game, setGame] = useState<Game | null | undefined>(undefined);
  const [fatal, setFatal] = useState<string | null>(null);
  const [view, setView] = useState<View>('card');
  const [draft, setDraft] = useState<Draft>({ stage: 'reveal', title: '', text: '' });
  const [toastMsg, setToastMsg] = useState<{ text: string; err: boolean; key: number } | null>(null);
  const [catchAt, setCatchAt] = useState<{ x: number; y: number; key: number } | null>(null);
  // Entrance animations play once on load. After that, view transitions alone move things between phases.
  const [settled, setSettled] = useState(false);
  useEffect(() => {
    if (!HAS_VT) return;
    const t = window.setTimeout(() => setSettled(true), 2200);
    return () => window.clearTimeout(t);
  }, []);

  // Refs let the live subscription know the current phase without resubscribing.
  const live = useRef({ uid, game, stage: draft.stage, view });
  live.current = { uid, game, stage: draft.stage, view };

  useEffect(() => {
    backend.ready().then(setUid).catch((e: Error) => setFatal(`Could not sign in: ${e.message}`));
    return backend.subscribeGame(
      (g) => {
        const { uid: u, game: prev, stage, view: v } = live.current;
        const before = phaseOf(prev, u, stage, v);
        const after = phaseOf(g, u, stage, v);
        // Only a change of phase gets the full transition; other live updates just render.
        if (before !== 'loading' && before !== after) viewTransition(() => setGame(g));
        else setGame(g);
      },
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
  const phase: Phase = fatal ? 'fatal' : phaseOf(game, uid, draft.stage, view);
  const ctx: Ctx | null = uid ? { game: g, uid, admin, act, toast } : null;

  // Every phase starts at the top (on phones the keyboard may have scrolled the page).
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [phase]);
  const go = (v: View) => viewTransition(() => setView(v));
  const setDraftVT = (d: Draft) => (d.stage !== draft.stage ? viewTransition(() => setDraft(d)) : setDraft(d));

  let screen: React.ReactNode = null;
  if (phase === 'fatal') {
    screen = (
      <div className="phase-center">
        <h2 className="h1">Oh no, the sleigh is stuck</h2>
        <p className="sub">{fatal}</p>
        <button className="btn btn-gold" onClick={() => window.location.reload()}>
          Try again
        </button>
      </div>
    );
  } else if (phase === 'loading' || !ctx) {
    screen = (
      <div className="phase-center">
        <CardBack className="loading-card" />
        <p className="sub">Warming up the sleigh…</p>
      </div>
    );
  } else if (phase === 'closed') {
    screen = (
      <div className="phase-center">
        <h2 className="h1">Sign-up is closed</h2>
        <p className="sub">All the power-ups are in. Ask the organiser if you think you should be in.</p>
      </div>
    );
  } else if (phase === 'join') {
    screen = <Join ctx={ctx} />;
  } else if (phase === 'draw' && me) {
    screen = <Draw ctx={ctx} me={me} />;
  } else if ((phase === 'reveal' || phase === 'write') && me) {
    screen = <Write ctx={ctx} me={me} draft={draft} setDraft={setDraftVT} />;
  } else if (phase === 'admin') {
    screen = <Admin ctx={ctx} />;
  } else if (phase === 'sealed' && me) {
    screen = <Done ctx={ctx} me={me} onDesk={admin ? () => go('admin') : undefined} />;
  }

  const withRail = !!me && phase !== 'join' && phase !== 'loading' && phase !== 'fatal';

  return (
    <div className={`app phase-${phase}${withRail ? ' has-rail' : ''}${settled ? ' settled' : ''}`}>
      <Scene />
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

      {withRail && me && (
        <aside className="rail">
          <span className="rail-backdrop" aria-hidden="true" />
          <div className="rail-brand">
            <span className="rail-word">
              Christmas <em>Auction</em>
            </span>
            <span className="rail-date">{EVENT_LABEL}</span>
          </div>
          <Stepper current={STEP_OF[phase]} variant="rail" />
          {admin && me.sealed && (
            <nav className="rail-nav" aria-label="Views">
              <button aria-current={view === 'card' ? 'page' : undefined} onClick={() => go('card')}>
                <Icon name="mail" size={18} />
                <span>My card</span>
              </button>
              <button aria-current={view === 'admin' ? 'page' : undefined} onClick={() => go('admin')}>
                <Icon name="crown" size={18} />
                <span>Organiser</span>
              </button>
            </nav>
          )}
        </aside>
      )}

      <main className="stage" key={phase}>
        {screen}
      </main>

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
