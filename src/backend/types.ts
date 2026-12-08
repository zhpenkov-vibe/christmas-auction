import type { Card, Game, NewCard } from '../types';

export interface Backend {
  mode: 'firebase' | 'demo';
  /** Resolves with this device's player id once signed in. */
  ready(): Promise<string>;
  subscribeGame(cb: (g: Game | null) => void, onError?: (e: Error) => void): () => void;
  /** Read-modify-write the game atomically. `fn` may throw GameError to reject the move. */
  transactGame<T = void>(fn: (g: Game) => { game: Game; result?: T }): Promise<T | undefined>;
  createCard(card: NewCard): Promise<string>;
  /** Cards owned by this player (won at the auction). */
  subscribeOwnedCards(uid: string, cb: (cards: Card[]) => void): () => void;
  /** Admin only: every card in the game. */
  listCards(): Promise<Card[]>;
  updateCard(id: string, patch: Partial<NewCard>): Promise<void>;
  /** Admin only: wipe the game and its cards. */
  resetAll(): Promise<void>;
}
