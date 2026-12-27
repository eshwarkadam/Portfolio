/** "Lie to me": a reaction-time Concealed Information Test. No DOM, so detector.check.mjs can run it in Node. */

export type Card = { rank: string; suit: string; red: boolean };
export type Trial = { card: number; block: number }; // card -1 is the Joker
export type Answer = Trial & { ms: number; correct: boolean };

export const JOKER = -1;
export const CARDS = 6;
const BLOCKS = 7; // block 0 is a warm-up and is not scored
const SPREAD = 0.55; // how much slower a hidden card tends to be, in standard deviations

type Rand = () => number;

function shuffle<T>(list: T[], rand: Rand): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Six cards with different ranks, so none of them blend together. */
export function deal(rand: Rand): Card[] {
  // \uFE0E keeps phones from drawing the suits as emoji
  const suits = [["♠\uFE0E", false], ["♥\uFE0E", true], ["♦\uFE0E", true], ["♣\uFE0E", false]] as const;
  return shuffle(["A", "K", "Q", "J", "10", "9", "7", "5", "4", "2"], rand).slice(0, CARDS).map((rank, i) => {
    const [suit, red] = suits[(i + Math.floor(rand() * 4)) % 4];
    return { rank, suit, red };
  });
}

/** Every block shows each card once and the Joker once, never the same thing twice in a row. */
export function schedule(rand: Rand): Trial[] {
  const all: Trial[] = [];
  for (let block = 0; block < BLOCKS; block++) {
    let order: number[];
    do order = shuffle([JOKER, ...Array.from({ length: CARDS }, (_, i) => i)], rand);
    while (all.length && all[all.length - 1].card === order[0]);
    all.push(...order.map((card) => ({ card, block })));
  }
  return all;
}

const mean = (a: number[]) => a.reduce((s, v) => s + v, 0) / (a.length || 1);

/** Finds the card the player hesitated on. */
export function judge(answers: Answer[]) {
  const usable = answers.filter((a, i) => {
    const before = answers[i - 1];
    // people slow down right after a Joker or a mistake, which says nothing about this card
    return a.block > 0 && a.card !== JOKER && a.ms > 150 && !(before && (before.card === JOKER || !before.correct));
  });
  // compare within a block, so getting faster or tired over the test cancels out
  const logs = usable.map((a) => Math.log(Math.min(a.ms, 2000)));
  const byBlock = new Map<number, number[]>();
  usable.forEach((a, i) => byBlock.set(a.block, [...(byBlock.get(a.block) ?? []), logs[i]]));
  const off = usable.map((a, i) => logs[i] - mean(byBlock.get(a.block)!));
  const sd = Math.sqrt(mean(off.map((v) => v * v))) || 1;

  const evidence = Array.from({ length: CARDS }, (_, card) => {
    let total = 0;
    usable.forEach((a, i) => {
      if (a.card !== card) return;
      const z = Math.max(-2, Math.min(2, off[i] / sd));
      total += SPREAD * z - SPREAD ** 2 / 2;
    });
    // saying "yes" to a card by accident is a strong slip
    return total + answers.filter((a) => a.block > 0 && a.card === card && !a.correct).length * 0.8;
  });
  const top = Math.max(...evidence), weights = evidence.map((e) => Math.exp(e - top)), sum = weights.reduce((a, b) => a + b, 0);
  const all = mean(usable.map((a) => a.ms));
  return {
    guess: evidence.indexOf(top),
    sure: weights.map((w) => w / sum),
    delay: Array.from({ length: CARDS }, (_, c) => Math.round(mean(usable.filter((a) => a.card === c).map((a) => a.ms)) - all)),
  };
}
