import { RULES } from './config';
import type { Bid, FeedItem, FeedTone, Game, Kind, Lot, Phase, Player, Sale } from './types';

/** Thrown for any move that breaks the rules; the message is shown to the player. */
export class GameError extends Error {}

const FEED_LIMIT = 60;

export function newGame(now = Date.now()): Game {
  return { phase: 'signup', players: {}, lots: [], cursor: 0, live: null, sales: [], feed: [], turn: RULES.ADMIN_ELF, createdAt: now };
}

export const coins = (n: number) => `${n} coin${n === 1 ? '' : 's'}`;
export const pad = (n: number) => (n < 10 ? '0' : '') + n;
export const lotName = (l: { type: string; n: number }) => (l.type === 'gift' ? `Gift #${l.n}` : `Power-up #${l.n}`);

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
export function nameOf(g: Game, elf: number | null): string {
  if (elf === null) return 'Nobody';
  return g.players[String(elf)]?.name ?? `Elf ${pad(elf)}`;
}

function clone(g: Game): Game {
  return JSON.parse(JSON.stringify(g)) as Game;
}
function feed(g: Game, text: string, tone: FeedTone, elf: number | null, now: number) {
  const item: FeedItem = { id: `${now}-${Math.random().toString(36).slice(2, 8)}`, at: now, elf, text, tone };
  g.feed = [item, ...g.feed].slice(0, FEED_LIMIT);
}
function mustPlayer(g: Game, elf: number): Player {
  const p = g.players[String(elf)];
  if (!p) throw new GameError('That elf is not in the game.');
  return p;
}
function mustPhase(g: Game, phase: Phase) {
  if (g.phase !== phase) throw new GameError('That is not possible right now.');
}

/* ---------- Sign-up ---------- */

export function join(src: Game, elf: number, rawName: string, uid: string, now = Date.now()): Game {
  const g = clone(src);
  mustPhase(g, 'signup');
  const name = rawName.trim().slice(0, 14);
  if (!name) throw new GameError('Write your name first.');
  if (!Number.isInteger(elf) || elf < 1 || elf > RULES.ELVES) throw new GameError('Pick an elf tag.');
  if (playerByUid(g, uid)) throw new GameError('You already have an elf tag.');
  if (g.players[String(elf)]) throw new GameError(`Elf ${pad(elf)} was just taken. Pick another tag.`);
  g.players[String(elf)] = { elf, name, uid, kind: null, sealed: false, coins: RULES.START_COINS, gift: null, joinedAt: now };
  feed(g, `joined as Elf ${pad(elf)}.`, 'info', elf, now);
  return g;
}

export function poolLeft(g: Game): { nice: number; naughty: number } {
  const ps = playerList(g);
  return {
    nice: Math.max(0, RULES.NICE - ps.filter((p) => p.kind === 'nice').length),
    naughty: Math.max(0, RULES.NAUGHTY - ps.filter((p) => p.kind === 'naughty').length),
  };
}

export function draw(src: Game, elf: number, rand = Math.random()): Game {
  const g = clone(src);
  const p = mustPlayer(g, elf);
  if (p.kind) return g;
  const left = poolLeft(g);
  const total = left.nice + left.naughty;
  // More players than slots (should not happen with 14 tags): fall back to Nice.
  const kind: Kind = total === 0 ? 'nice' : rand * total < left.nice ? 'nice' : 'naughty';
  p.kind = kind;
  return g;
}

export function seal(src: Game, elf: number, now = Date.now()): Game {
  const g = clone(src);
  const p = mustPlayer(g, elf);
  if (!p.kind) throw new GameError('Draw your card first.');
  if (!p.sealed) {
    p.sealed = true;
    feed(g, 'sealed a secret envelope.', 'info', elf, now);
  }
  return g;
}

export function kick(src: Game, elf: number, now = Date.now()): Game {
  const g = clone(src);
  mustPhase(g, 'signup');
  if (elf === RULES.ADMIN_ELF) throw new GameError('The admin cannot remove themselves.');
  const p = mustPlayer(g, elf);
  delete g.players[String(elf)];
  feed(g, `removed ${p.name} from Elf ${pad(elf)}.`, 'info', RULES.ADMIN_ELF, now);
  return g;
}

/* ---------- Auction ---------- */

function shuffle<T>(xs: T[], rand: () => number): T[] {
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Gift, power-up, gift, power-up… One gift per player, one power-up per sealed card. */
export function openAuction(src: Game, cardIds: string[], now = Date.now(), rand = Math.random): Game {
  const g = clone(src);
  mustPhase(g, 'signup');
  const gifts = playerList(g).length;
  if (gifts < 2) throw new GameError('You need at least 2 elves to start.');
  const cards = shuffle(cardIds, rand);
  const lots: Lot[] = [];
  const max = Math.max(gifts, cards.length);
  for (let i = 0; i < max; i++) {
    if (i < gifts) lots.push({ type: 'gift', n: i + 1, cardId: null, requeued: false });
    if (i < cards.length) lots.push({ type: 'powerup', n: i + 1, cardId: cards[i], requeued: false });
  }
  g.lots = lots;
  g.cursor = 0;
  g.live = null;
  g.sales = [];
  g.phase = 'auction';
  feed(g, `opened the auction: ${gifts} gifts and ${cards.length} power-ups.`, 'info', RULES.ADMIN_ELF, now);
  return g;
}

export function currentLot(g: Game): Lot | null {
  if (g.live) return g.lots[g.live.index] ?? null;
  return g.lots[g.cursor] ?? null;
}

export function eligibleForGift(g: Game): Player[] {
  return playerList(g).filter((p) => p.gift === null);
}

export function startLot(src: Game, now = Date.now()): Game {
  const g = clone(src);
  mustPhase(g, 'auction');
  if (g.live) throw new GameError('A lot is already live.');
  if (g.cursor >= g.lots.length) throw new GameError('No lots left.');
  g.live = { index: g.cursor, price: 0, leader: null, endsAt: now + RULES.LOT_START_SECONDS * 1000, bids: [] };
  return g;
}

export function bid(src: Game, elf: number, amount: number, now = Date.now()): Game {
  const g = clone(src);
  mustPhase(g, 'auction');
  const live = g.live;
  if (!live) throw new GameError('This lot is closed.');
  const lot = g.lots[live.index];
  const p = mustPlayer(g, elf);
  if (!Number.isInteger(amount) || amount < 1) throw new GameError('Bids are whole coins.');
  if (lot.type === 'gift' && p.gift !== null) throw new GameError('You already have a gift.');
  if (live.leader === elf) throw new GameError('You are already leading.');
  if (amount <= live.price) throw new GameError(`Someone already bid ${live.price}. Go higher!`);
  if (amount > p.coins) throw new GameError(`You only have ${p.coins} coins.`);
  const entry: Bid = { elf, amount, at: now };
  live.price = amount;
  live.leader = elf;
  live.bids = [entry, ...live.bids].slice(0, 20);
  live.endsAt = Math.max(live.endsAt, now + RULES.BID_RESET_SECONDS * 1000);
  return g;
}

export function addTime(src: Game, seconds: number, now = Date.now()): Game {
  const g = clone(src);
  if (!g.live) throw new GameError('No live lot.');
  g.live.endsAt = Math.max(g.live.endsAt, now) + seconds * 1000;
  return g;
}

export interface CloseResult {
  game: Game;
  sale: Sale;
  /** For a won power-up: who now owns the card. */
  cardWinner: { cardId: string; elf: number; uid: string; lotN: number } | null;
}

export function closeLot(src: Game, now = Date.now()): CloseResult {
  const g = clone(src);
  mustPhase(g, 'auction');
  const live = g.live;
  if (!live) throw new GameError('No live lot.');
  const lot = g.lots[live.index];
  const base = { lotIndex: live.index, type: lot.type, n: lot.n, cardId: lot.cardId, at: now };
  let sale: Sale;
  let cardWinner: CloseResult['cardWinner'] = null;

  if (live.leader !== null) {
    const p = mustPlayer(g, live.leader);
    p.coins = Math.max(0, p.coins - live.price);
    if (lot.type === 'gift') p.gift = lot.n;
    else if (lot.cardId) cardWinner = { cardId: lot.cardId, elf: p.elf, uid: p.uid, lotN: lot.n };
    sale = { ...base, elf: p.elf, price: live.price, outcome: 'sold' };
    feed(g, `won ${lotName(lot)} for ${coins(live.price)}.`, 'sale', p.elf, now);
  } else if (lot.type === 'gift') {
    const eligible = eligibleForGift(g);
    const broke = eligible.every((p) => p.coins === 0);
    if (eligible.length > 0 && (eligible.length === 1 || broke)) {
      // Last elf standing (or nobody can pay): the gift goes to them for free.
      const p = [...eligible].sort((a, b) => a.coins - b.coins || a.elf - b.elf)[0];
      p.gift = lot.n;
      sale = { ...base, elf: p.elf, price: 0, outcome: 'free' };
      feed(g, `got ${lotName(lot)} for free.`, 'sale', p.elf, now);
    } else {
      g.lots.push({ ...lot, requeued: true });
      sale = { ...base, elf: null, price: 0, outcome: 'requeued' };
      feed(g, `No bids on ${lotName(lot)}. It goes back to the end of the line.`, 'info', null, now);
    }
  } else if (!lot.requeued) {
    g.lots.push({ ...lot, requeued: true });
    sale = { ...base, elf: null, price: 0, outcome: 'requeued' };
    feed(g, `No bids on ${lotName(lot)}. It gets one more chance at the end.`, 'info', null, now);
  } else {
    sale = { ...base, elf: null, price: 0, outcome: 'discarded' };
    feed(g, `Nobody wanted ${lotName(lot)}. It stays sealed forever.`, 'info', null, now);
  }

  g.sales.push(sale);
  g.live = null;
  g.cursor = live.index + 1;
  return { game: g, sale, cardWinner };
}

export interface UndoResult {
  game: Game;
  /** Card whose owner must be cleared again. */
  cardToRelease: string | null;
}

export function undoLastSale(src: Game, now = Date.now()): UndoResult {
  const g = clone(src);
  mustPhase(g, 'auction');
  if (g.live) throw new GameError('Close the live lot first.');
  const sale = g.sales.pop();
  if (!sale) throw new GameError('Nothing to undo.');
  let cardToRelease: string | null = null;
  if (sale.elf !== null) {
    const p = g.players[String(sale.elf)];
    if (p) {
      p.coins += sale.price;
      if (sale.type === 'gift' && p.gift === sale.n) p.gift = null;
    }
    if (sale.type === 'powerup' && sale.cardId) cardToRelease = sale.cardId;
  }
  if (sale.outcome === 'requeued') g.lots.pop();
  g.cursor = sale.lotIndex;
  feed(g, `undid the result of ${lotName(sale)}.`, 'info', RULES.ADMIN_ELF, now);
  return { game: g, cardToRelease };
}

/* ---------- Power-up round & wrap-up ---------- */

export function setPhase(src: Game, phase: Phase, now = Date.now()): Game {
  const g = clone(src);
  if (g.live) throw new GameError('Close the live lot first.');
  if (phase === 'auction' && g.lots.length === 0) throw new GameError('Open the auction from sign-up first.');
  g.phase = phase;
  if (phase === 'powerups') {
    g.turn = playerList(g)[0]?.elf ?? RULES.ADMIN_ELF;
    feed(g, 'Gifts open! The power-up round has started.', 'info', null, now);
  }
  if (phase === 'done') feed(g, 'That’s a wrap. Merry Christmas!', 'info', null, now);
  return g;
}

export function nextTurn(src: Game): Game {
  const g = clone(src);
  const elves = playerList(g).map((p) => p.elf);
  if (!elves.length) return g;
  const i = elves.indexOf(g.turn);
  g.turn = elves[(i + 1) % elves.length];
  return g;
}

export function logCardUsed(src: Game, elf: number, title: string, kind: Kind, now = Date.now()): Game {
  const g = clone(src);
  mustPlayer(g, elf);
  feed(g, `used “${title}”.`, kind, elf, now);
  return g;
}

export function adjustCoins(src: Game, elf: number, delta: number, now = Date.now()): Game {
  const g = clone(src);
  const p = mustPlayer(g, elf);
  if (!Number.isInteger(delta) || delta === 0) throw new GameError('Nothing to change.');
  const before = p.coins;
  p.coins = Math.max(0, p.coins + delta);
  const diff = p.coins - before;
  feed(g, `${diff < 0 ? 'removed' : 'added'} ${Math.abs(diff)} coins (now ${p.coins}).`, 'coin', elf, now);
  return g;
}

export function totals(g: Game) {
  const spent = g.sales.reduce((a, s) => a + (s.outcome === 'sold' ? s.price : 0), 0);
  const removed = playerList(g).reduce((a, p) => a + Math.max(0, RULES.START_COINS - p.coins), 0);
  return { spent, coinsGone: removed };
}
