import { newGame } from '../game';
import type { Card, Game, NewCard } from '../types';
import type { Backend } from './types';

/**
 * Demo backend: everything lives in this browser's localStorage and syncs across tabs
 * with BroadcastChannel. Each tab is its own player (id kept in sessionStorage),
 * so you can play all 14 elves from one laptop.
 */
export function createLocalBackend(gameId: string): Backend {
  const gameKey = `xa:${gameId}:game`;
  const cardsKey = `xa:${gameId}:cards`;
  const channel = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel(`xa:${gameId}`) : null;
  const listeners = new Set<() => void>();

  const params = new URLSearchParams(window.location.search);
  const forced = params.get('player');
  let uid = forced ? `demo-${forced}` : sessionStorage.getItem('xa-demo-uid');
  if (!uid) {
    uid = `demo-${Math.random().toString(36).slice(2, 10)}`;
    sessionStorage.setItem('xa-demo-uid', uid);
  }

  const readGame = (): Game | null => {
    const raw = localStorage.getItem(gameKey);
    return raw ? (JSON.parse(raw) as Game) : null;
  };
  const readCards = (): Card[] => {
    const raw = localStorage.getItem(cardsKey);
    return raw ? (JSON.parse(raw) as Card[]) : [];
  };
  const notify = () => {
    listeners.forEach((l) => l());
    channel?.postMessage('change');
  };
  const onRemote = () => listeners.forEach((l) => l());
  channel?.addEventListener('message', onRemote);
  window.addEventListener('storage', (e) => {
    if (e.key === gameKey || e.key === cardsKey) onRemote();
  });

  const subscribe = (fn: () => void) => {
    listeners.add(fn);
    fn();
    return () => listeners.delete(fn);
  };

  return {
    mode: 'demo',
    ready: async () => uid!,
    subscribeGame(cb) {
      return subscribe(() => cb(readGame()));
    },
    async transactGame(fn) {
      const current = readGame() ?? newGame();
      const { game, result } = fn(current);
      localStorage.setItem(gameKey, JSON.stringify(game));
      notify();
      return result;
    },
    async createCard(card: NewCard) {
      const id = `c${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
      localStorage.setItem(cardsKey, JSON.stringify([...readCards(), { ...card, id }]));
      notify();
      return id;
    },
    subscribeOwnedCards(owner, cb) {
      return subscribe(() => cb(readCards().filter((c) => c.ownerUid === owner)));
    },
    async listCards() {
      return readCards();
    },
    async updateCard(id, patch) {
      localStorage.setItem(cardsKey, JSON.stringify(readCards().map((c) => (c.id === id ? { ...c, ...patch } : c))));
      notify();
    },
    async resetAll() {
      localStorage.removeItem(gameKey);
      localStorage.removeItem(cardsKey);
      notify();
    },
  };
}
