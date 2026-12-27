// Run: node src/app/play/liar.check.mjs   Tries every card with every allowed set of lies.
import assert from "node:assert";
import { LEVELS, judge, newRound } from "./liar.ts";

function* sets(n, k, from = 0) {
  if (k === 0) { yield []; return; }
  for (let i = from; i < n; i++) for (const rest of sets(n, k - 1, i + 1)) yield [i, ...rest];
}
for (let level = 0; level < LEVELS; level++) {
  let games = 0;
  for (let repeat = 0; repeat < 3; repeat++) {
    const round = newRound(level, Math.random);
    assert.ok(round.questions.every((q) => q.filter(Boolean).length === 8), "every question shows 8 cards");
    for (let card = 0; card < 16; card++) {
      for (let k = 0; k <= round.lies + 1; k++) {
        for (const lies of sets(round.questions.length, k)) {
          const verdict = judge(round, round.questions.map((q, i) => q[card] !== lies.includes(i)));
          assert.deepEqual(verdict, k > round.lies ? { cheated: true } : { card, lies });
          games++;
        }
      }
    }
  }
  console.log(`level ${level + 1}: ${games} games, never wrong`);
}
