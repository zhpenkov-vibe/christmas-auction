import type { FirebaseOptions } from 'firebase/app';

/**
 * Paste your Firebase web app config here (Firebase console → Project settings → Your apps → Web app).
 * This config is not a secret: it is meant to ship in the browser. Access is guarded by firestore.rules.
 *
 * While it is null, the app runs in DEMO MODE: data lives in this browser only and syncs between tabs,
 * which is handy for trying the whole game alone.
 */
export const firebaseConfig: FirebaseOptions | null = null;

export const RULES = {
  /** Number of elf tags / players. */
  ELVES: 14,
  /** How many players write a Nice power-up and how many a Naughty one. */
  NICE: 10,
  NAUGHTY: 4,
  /** Everyone's starting wallet. 1 coin = €1 for charity. */
  START_COINS: 30,
  /** Seconds on the clock when the admin starts a lot. */
  LOT_START_SECONDS: 20,
  /** Every bid tops the clock back up to at least this many seconds. */
  BID_RESET_SECONDS: 10,
  /** The elf tag that runs the game. */
  ADMIN_ELF: 1,
} as const;

const params = new URLSearchParams(window.location.search);

/** `?game=test` runs a separate game, `?demo=1` forces demo mode even when Firebase is configured. */
export const GAME_ID = (params.get('game') || 'main').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 40) || 'main';
export const FORCE_DEMO = params.get('demo') === '1';
