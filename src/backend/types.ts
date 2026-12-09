import type { Card, Game, NewCard } from '../types';

export interface Backend {
  mode: 'firebase' | 'demo';
  /** Resolves with this device's player id once signed in. */
  ready(): Promise<string>;
  subscribeGame(cb: (g: Game | null) => void, onError?: (e: Error) => void): () => void;
  /** Read-modify-write the game atomically. `fn` may throw GameError to reject the move. */
  transactGame(fn: (g: Game) => Game): Promise<void>;
  createCard(card: NewCard): Promise<string>;
  /** Admin only: every card in the game. */
  listCards(): Promise<Card[]>;
  /** Admin only: wipe the game and its cards. */
  resetAll(): Promise<void>;
}
