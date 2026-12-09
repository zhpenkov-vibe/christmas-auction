export type Kind = 'nice' | 'naughty';
/** open: elves can join and write. closed: the admin stopped submissions (e.g. right before printing). */
export type Phase = 'open' | 'closed';
/** When a power-up may be played at the party. */
export type When = 'anytime' | 'after';

export interface Player {
  elf: number;
  name: string;
  uid: string;
  kind: Kind | null;
  sealed: boolean;
  joinedAt: number;
}

export interface Game {
  phase: Phase;
  /** Keyed by elf number as a string ("1".."14"). */
  players: Record<string, Player>;
  createdAt: number;
}

/** A power-up card. Only the admin can read these, and the app only ever shows them on paper. */
export interface Card {
  id: string;
  kind: Kind;
  title: string;
  text: string;
  /** Icon name chosen by the writer (see POWER_ICONS). */
  icon?: string;
  /** When it can be used; older cards may not have it. */
  when?: When;
  createdAt: number;
}

export type NewCard = Omit<Card, 'id'>;
