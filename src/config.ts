import type { FirebaseOptions } from 'firebase/app';

/**
 * Paste your Firebase web app config here (Firebase console → Project settings → Your apps → Web app).
 * This config is not a secret: it is meant to ship in the browser. Access is guarded by firestore.rules.
 *
 * While it is null, the app runs in DEMO MODE: data lives in this browser only and syncs between tabs,
 * which is handy for trying the whole flow alone.
 */
export const firebaseConfig: FirebaseOptions | null = null;

/** Shown in the header. */
export const EVENT_LABEL = '17 Dec · 13:00';

export const RULES = {
  /** Number of elf tags / players. */
  ELVES: 14,
  /** How many elves write a Nice power-up and how many a Naughty one. */
  NICE: 10,
  NAUGHTY: 4,
  /** The elf tag that runs the game and prints the cards. */
  ADMIN_ELF: 1,
  /** Max length of a card's name and of its action text. */
  TITLE_MAX: 24,
  TEXT_MAX: 120,
} as const;

const params = new URLSearchParams(window.location.search);

/** `?game=test` runs a separate game, `?demo=1` forces demo mode even when Firebase is configured. */
export const GAME_ID = (params.get('game') || 'xmas2026').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 40) || 'main';
export const FORCE_DEMO = params.get('demo') === '1';
