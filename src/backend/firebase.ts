import { initializeApp, type FirebaseOptions } from 'firebase/app';
import { getAuth, onAuthStateChanged, signInAnonymously } from 'firebase/auth';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  initializeFirestore,
  onSnapshot,
  query,
  runTransaction,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { newGame } from '../game';
import type { Card, Game, NewCard } from '../types';
import type { Backend } from './types';

/**
 * Live backend: one Firestore document per game (games/{gameId}) holds the public state,
 * and each power-up card is its own document (games/{gameId}/cards/{id}) that only its
 * winner (and the admin, who deals the lots) can read. Players sign in anonymously, so the
 * same phone stays the same elf.
 */
export function createFirebaseBackend(config: FirebaseOptions, gameId: string): Backend {
  const app = initializeApp(config);
  const auth = getAuth(app);
  const db = initializeFirestore(app, { ignoreUndefinedProperties: true });
  const gameRef = doc(db, 'games', gameId);
  const cardsCol = collection(db, 'games', gameId, 'cards');

  const uidPromise = new Promise<string>((resolve, reject) => {
    const stop = onAuthStateChanged(auth, (user) => {
      if (user) {
        stop();
        resolve(user.uid);
      }
    });
    signInAnonymously(auth).catch(reject);
  });

  return {
    mode: 'firebase',
    ready: () => uidPromise,
    subscribeGame(cb, onError) {
      return onSnapshot(
        gameRef,
        (snap) => cb(snap.exists() ? (snap.data() as Game) : null),
        (e) => onError?.(e),
      );
    },
    async transactGame(fn) {
      return runTransaction(db, async (tx) => {
        const snap = await tx.get(gameRef);
        const current = snap.exists() ? (snap.data() as Game) : newGame();
        const { game, result } = fn(current);
        tx.set(gameRef, game);
        return result;
      });
    },
    async createCard(card: NewCard) {
      const ref = await addDoc(cardsCol, card);
      return ref.id;
    },
    subscribeOwnedCards(owner, cb) {
      return onSnapshot(query(cardsCol, where('ownerUid', '==', owner)), (snap) =>
        cb(snap.docs.map((d) => ({ ...(d.data() as NewCard), id: d.id }))),
      );
    },
    async listCards() {
      const snap = await getDocs(cardsCol);
      return snap.docs.map((d) => ({ ...(d.data() as NewCard), id: d.id }) as Card);
    },
    async updateCard(id, patch) {
      await updateDoc(doc(cardsCol, id), patch);
    },
    async resetAll() {
      const snap = await getDocs(cardsCol);
      await Promise.all(snap.docs.map((d) => deleteDoc(d.ref)));
      await setDoc(gameRef, newGame());
    },
  };
}
