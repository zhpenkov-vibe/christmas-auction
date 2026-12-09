import { RULES } from './config';
import type { Card, Game, Kind, Phase, Player } from './types';

/** Thrown for any move that breaks the rules; the message is shown to the player. */
export class GameError extends Error {}

export function newGame(now = Date.now()): Game {
  return { phase: 'open', players: {}, createdAt: now };
}

export const pad = (n: number) => (n < 10 ? '0' : '') + n;

export function playerList(g: Game): Player[] {
  return Object.values(g.players).sort((a, b) => a.elf - b.elf);
}
export function playerByUid(g: Game, uid: string | null): Player | null {
  if (!uid) return null;
  return playerList(g).find((p) => p.uid === uid) ?? null;
}
export function isAdmin(g: Game, uid: string | null): boolean {
  return !!uid && g.players[String(RULES.ADMIN_ELF)]?.uid === uid;
}

function clone(g: Game): Game {
  return JSON.parse(JSON.stringify(g)) as Game;
}
function mustPlayer(g: Game, elf: number): Player {
  const p = g.players[String(elf)];
  if (!p) throw new GameError('That elf is not in the game.');
  return p;
}

export function join(src: Game, elf: number, rawName: string, uid: string, now = Date.now()): Game {
  const g = clone(src);
  if (g.phase !== 'open') throw new GameError('Sign-up is closed.');
  const name = rawName.trim().slice(0, 14);
  if (!name) throw new GameError('Write your name first.');
  if (!Number.isInteger(elf) || elf < 1 || elf > RULES.ELVES) throw new GameError('Pick an elf tag.');
  if (playerByUid(g, uid)) throw new GameError('You already have an elf tag.');
  if (g.players[String(elf)]) throw new GameError(`Elf ${pad(elf)} was just taken. Pick another tag.`);
  g.players[String(elf)] = { elf, name, uid, kind: null, sealed: false, joinedAt: now };
  return g;
}

export function poolLeft(g: Game): { nice: number; naughty: number } {
  const ps = playerList(g);
  return {
    nice: Math.max(0, RULES.NICE - ps.filter((p) => p.kind === 'nice').length),
    naughty: Math.max(0, RULES.NAUGHTY - ps.filter((p) => p.kind === 'naughty').length),
  };
}

/** Draw from what's left of the 10 Nice / 4 Naughty pool, so the split always comes out exact. */
export function draw(src: Game, elf: number, rand = Math.random()): Game {
  const g = clone(src);
  const p = mustPlayer(g, elf);
  if (p.kind) return g;
  const left = poolLeft(g);
  const total = left.nice + left.naughty;
  const kind: Kind = total === 0 ? 'nice' : rand * total < left.nice ? 'nice' : 'naughty';
  p.kind = kind;
  return g;
}

export function seal(src: Game, elf: number): Game {
  const g = clone(src);
  if (g.phase !== 'open') throw new GameError(`Submissions are closed. Ask Elf ${pad(RULES.ADMIN_ELF)} to reopen them.`);
  const p = mustPlayer(g, elf);
  if (!p.kind) throw new GameError('Draw your card first.');
  p.sealed = true;
  return g;
}

export function kick(src: Game, elf: number): Game {
  const g = clone(src);
  if (elf === RULES.ADMIN_ELF) throw new GameError('The admin cannot remove themselves.');
  mustPlayer(g, elf);
  delete g.players[String(elf)];
  return g;
}

export function setPhase(src: Game, phase: Phase): Game {
  const g = clone(src);
  g.phase = phase;
  return g;
}

/**
 * Stable, author-blind order for printing: cards are sorted by a hash of their random id,
 * so a printed number says nothing about who wrote it, and printing again gives the same numbers.
 */
export function printOrder(cards: Card[]): Card[] {
  const h = (s: string) => {
    let x = 2166136261;
    for (let i = 0; i < s.length; i++) x = Math.imul(x ^ s.charCodeAt(i), 16777619);
    return x >>> 0;
  };
  return [...cards].sort((a, b) => h(a.id) - h(b.id) || a.id.localeCompare(b.id));
}
