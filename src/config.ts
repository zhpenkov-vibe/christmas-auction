import type { FirebaseOptions } from 'firebase/app';

const env = import.meta.env;

/**
 * Firebase web app config, read at build time from VITE_FIREBASE_* variables
 * (GitHub Actions secrets for the live site, `.env.local` on your machine). Nothing is kept in the repo.
 * Access to the data is guarded by firestore.rules.
 *
 * Without these values the app runs in DEMO MODE: data lives in this browser only and syncs between tabs,
 * which is handy for trying the whole flow alone.
 */
export const firebaseConfig: FirebaseOptions | null = env.VITE_FIREBASE_API_KEY
  ? {
      apiKey: env.VITE_FIREBASE_API_KEY,
      authDomain: env.VITE_FIREBASE_AUTH_DOMAIN,
      projectId: env.VITE_FIREBASE_PROJECT_ID,
      storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET,
      messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID,
      appId: env.VITE_FIREBASE_APP_ID,
    }
  : null;

/** Shown in the header. */
export const EVENT_LABEL = '17 Dec · 13:00';

export const RULES = {
  /** Number of elf tags / players. */
  ELVES: 15,
  /** How many elves write a Nice power-up and how many a Naughty one (adds up to ELVES). */
  NICE: 10,
  NAUGHTY: 5,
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
