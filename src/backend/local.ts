import { newGame } from '../game';
import type { Card, Game, NewCard } from '../types';
import type { Backend } from './types';

/**
 * Demo backend: everything lives in this browser's localStorage and syncs across tabs
 * with BroadcastChannel. Each tab is its own elf (id kept in sessionStorage),
 * so you can try the whole flow with one tab per elf from one laptop.
 */
export function createLocalBackend(gameId: string): Backend {
  const gameKey = `xa:${gameId}:game`;
  const cardsKey = `xa:${gameId}:cards`;
  const channel = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel(`xa:${gameId}`) : null;
  const listeners = new Set<() => void>();

  const forced = new URLSearchParams(window.location.search).get('player');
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

  return {
    mode: 'demo',
    ready: async () => uid!,
    subscribeGame(cb) {
      const fn = () => cb(readGame());
      listeners.add(fn);
      fn();
      return () => listeners.delete(fn);
    },
    async transactGame(fn) {
      localStorage.setItem(gameKey, JSON.stringify(fn(readGame() ?? newGame())));
      notify();
    },
    async createCard(card: NewCard) {
      const id = `c${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
      localStorage.setItem(cardsKey, JSON.stringify([...readCards(), { ...card, id }]));
      notify();
      return id;
    },
    async listCards() {
      return readCards();
    },
    async resetAll() {
      localStorage.removeItem(gameKey);
      localStorage.removeItem(cardsKey);
      notify();
    },
  };
}
