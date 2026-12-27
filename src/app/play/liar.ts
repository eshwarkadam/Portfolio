/**
 * "Lie to me": 16 cards, yes/no questions, and a fixed number of lies allowed.
 * The questions form an error-correcting code: any two cards get answers that differ in more than
 * twice as many places as there are lies, so the true card is always the closest match.
 */

export type Card = { rank: string; name: string };
/** For each question, whether each of the 16 cards is shown. */
export type Round = { lies: number; cards: Card[]; questions: boolean[][] };
/** `order` lists the cards from worst match to best. */
export type Verdict = { card: number; lies: number[]; order: number[] } | { cheated: true };

// Question numbers are 4-bit masks; a card is shown when it shares an odd number of bits with the mask.
const MASKS = [
  [8, 9, 10, 11, 12, 13, 14, 15], // 8 questions, any two cards differ in at least 4: survives 1 lie
  [4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15], // 12 questions, at least 6: survives 2
  [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15], // 15 questions, exactly 8: survives 3
];
export const LEVELS = MASKS.length;

type Rand = () => number;

function shuffle<T>(list: readonly T[], rand: Rand): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const odd = (n: number) => { let c = 0; for (; n; n &= n - 1) c ^= 1; return c === 1; };

export function newRound(level: number, rand: Rand): Round {
  const cards = ["spades", "hearts", "clubs", "diamonds"].flatMap((suit) => ["Ace", "King", "Queen", "Jack"].map((rank) => ({ rank: rank[0], name: `${rank} of ${suit}` })));
  const code = shuffle(cards.map((_, i) => i), rand); // which code word each card gets
  const questions = shuffle(MASKS[level], rand).map((mask) => {
    const swap = rand() < 0.5; // showing the other eight cards asks the same thing
    return code.map((word) => odd(word & mask) !== swap);
  });
  return { lies: level + 1, cards, questions };
}

/** Finds the card and exactly which answers were lies, or that there were too many of them. */
export function judge({ lies, cards, questions }: Round, answers: boolean[]): Verdict {
  const wrong = cards.map((_, c) => answers.flatMap((a, q) => (a === questions[q][c] ? [] : [q])));
  const card = wrong.reduce((best, w, c) => (w.length < wrong[best].length ? c : best), 0);
  return wrong[card].length > lies ? { cheated: true } : { card, lies: wrong[card], order: cards.map((_, c) => c).sort((a, b) => wrong[b].length - wrong[a].length) };
}
