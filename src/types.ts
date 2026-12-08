export type Kind = 'nice' | 'naughty';
export type Phase = 'signup' | 'auction' | 'powerups' | 'done';
export type LotType = 'gift' | 'powerup';

export interface Player {
  elf: number;
  name: string;
  uid: string;
  kind: Kind | null;
  sealed: boolean;
  coins: number;
  /** Number of the gift this elf won, or null. */
  gift: number | null;
  joinedAt: number;
}

export interface Lot {
  type: LotType;
  /** Gift #n or Power-up #n. */
  n: number;
  /** Power-up lots point at a card document. */
  cardId: string | null;
  /** Set when the lot went back to the end of the queue after nobody bid. */
  requeued: boolean;
}

export interface Bid {
  elf: number;
  amount: number;
  at: number;
}

export interface LiveLot {
  index: number;
  price: number;
  leader: number | null;
  endsAt: number;
  bids: Bid[];
}

export type SaleOutcome = 'sold' | 'free' | 'requeued' | 'discarded';

export interface Sale {
  lotIndex: number;
  type: LotType;
  n: number;
  cardId: string | null;
  elf: number | null;
  price: number;
  outcome: SaleOutcome;
  at: number;
}

export type FeedTone = 'nice' | 'naughty' | 'coin' | 'sale' | 'info';

export interface FeedItem {
  id: string;
  at: number;
  elf: number | null;
  text: string;
  tone: FeedTone;
}

export interface Game {
  phase: Phase;
  /** Keyed by elf number as a string ("1".."14"). */
  players: Record<string, Player>;
  lots: Lot[];
  /** Index into `lots` of the next lot to auction. */
  cursor: number;
  live: LiveLot | null;
  sales: Sale[];
  feed: FeedItem[];
  /** Elf whose turn it is in the power-up round. */
  turn: number;
  createdAt: number;
}

export interface Card {
  id: string;
  kind: Kind;
  title: string;
  text: string;
  ownerUid: string | null;
  ownerElf: number | null;
  lotN: number | null;
  used: boolean;
  createdAt: number;
}

export type NewCard = Omit<Card, 'id'>;
