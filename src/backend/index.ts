import { FORCE_DEMO, GAME_ID, firebaseConfig } from '../config';
import { createFirebaseBackend } from './firebase';
import { createLocalBackend } from './local';
import type { Backend } from './types';

export const backend: Backend =
  firebaseConfig && !FORCE_DEMO ? createFirebaseBackend(firebaseConfig, GAME_ID) : createLocalBackend(GAME_ID);

export type { Backend };
