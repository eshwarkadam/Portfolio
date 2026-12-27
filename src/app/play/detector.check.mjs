// Run: node src/app/lie/detector.check.mjs   Simulated players only; real accuracy needs real people.
import assert from "node:assert";
import { CARDS, JOKER, deal, judge, schedule } from "./detector.ts";

let a = 1;
const rand = () => { a = (a * 16807) % 2147483647; return a / 2147483647; };
const gauss = () => Math.sqrt(-2 * Math.log(1 - rand())) * Math.cos(2 * Math.PI * rand());

const trials = schedule(rand);
assert.equal(trials.length, 7 * (CARDS + 1));
assert.ok(trials.every((t, i) => !i || t.card !== trials[i - 1].card));
assert.equal(new Set(deal(rand).map((c) => c.rank)).size, CARDS);

function accuracy(extra, noise) {
  let hits = 0;
  for (let n = 0; n < 1500; n++) {
    const secret = Math.floor(rand() * CARDS);
    let last = null;
    const answers = schedule(rand).map((t, i) => {
      const ms = 520 - i + gauss() * noise + rand() ** 4 * 250 + (t.card === secret ? extra : 0) + (last === JOKER ? 80 : 0) + (t.card === JOKER ? 60 : 0);
      last = t.card;
      return { ...t, ms, correct: rand() > 0.03 };
    });
    if (judge(answers).guess === secret) hits++;
  }
  return hits / 1500;
}
const none = accuracy(0, 80);
assert.ok(Math.abs(none - 1 / CARDS) < 0.04, `with no hesitation it must be pure chance, got ${none}`);
const results = [30, 50, 80].map((ms) => [ms, accuracy(ms, 80)]);
assert.ok(results[1][1] > 0.4, `too weak: ${results}`);
console.log("no hesitation", none.toFixed(2), ...results.map(([ms, p]) => `| ${ms} ms slower: ${p.toFixed(2)}`));
