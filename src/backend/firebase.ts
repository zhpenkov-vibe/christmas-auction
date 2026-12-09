import { initializeApp, type FirebaseOptions } from 'firebase/app';
import { getAuth, onAuthStateChanged, signInAnonymously } from 'firebase/auth';
import { addDoc, collection, deleteDoc, doc, getDocs, initializeFirestore, onSnapshot, runTransaction, setDoc } from 'firebase/firestore';
import { newGame } from '../game';
import type { Game, NewCard } from '../types';
import type { Backend } from './types';

/**
 * Live backend. games/{gameId} holds who joined and who drew what; each card is its own
 * document in games/{gameId}/cards that nobody but the admin can read (firestore.rules).
 * Elves sign in anonymously, so the same phone stays the same elf.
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
      // The rules only let signed-in elves read, so listen once sign-in is done.
      let stop: (() => void) | null = null;
      let cancelled = false;
      uidPromise.then(
        () => {
          if (cancelled) return;
          stop = onSnapshot(
            gameRef,
            (snap) => cb(snap.exists() ? (snap.data() as Game) : null),
            (e) => onError?.(e),
          );
        },
        (e: Error) => onError?.(e),
      );
      return () => {
        cancelled = true;
        stop?.();
      };
    },
    async transactGame(fn) {
      await uidPromise;
      await runTransaction(db, async (tx) => {
        const snap = await tx.get(gameRef);
        tx.set(gameRef, fn(snap.exists() ? (snap.data() as Game) : newGame()));
      });
    },
    async createCard(card: NewCard) {
      await uidPromise;
      return (await addDoc(cardsCol, card)).id;
    },
    async listCards() {
      await uidPromise;
      const snap = await getDocs(cardsCol);
      return snap.docs.map((d) => ({ ...(d.data() as NewCard), id: d.id }));
    },
    async resetAll() {
      await uidPromise;
      const snap = await getDocs(cardsCol);
      await Promise.all(snap.docs.map((d) => deleteDoc(d.ref)));
      await setDoc(gameRef, newGame());
    },
  };
}
