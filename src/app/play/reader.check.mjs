// Run: node src/app/play/reader.check.mjs   Proves every level is solvable and its "fewest changes" is true.
import assert from "node:assert";
import { readFileSync } from "node:fs";
import { best, flip, read } from "./reader.ts";

const { weights, levels } = JSON.parse(readFileSync(new URL("./model.json", import.meta.url), "utf8"));
const wins = (cells, changed, target) => best(read(weights, flip(cells, changed))) === target;

for (const l of levels) {
  const cells = [...l.cells].map(Number), answer = JSON.parse(atob(l.sealed));
  assert.equal(cells.length, 100);
  if (l.digit !== null) assert.equal(best(read(weights, cells)), l.digit, "the AI must start out right");
  assert.equal(answer.length, l.best);
  assert.ok(wins(cells, answer, l.target), "the stored answer must work");
  assert.ok(!wins(cells, [], l.target));
  assert.ok(!answer.some((c) => l.locked.includes(c)), "the answer must not use locked squares");
  for (let a = 0; l.best > 1 && a < 100; a++) {
    assert.ok(!wins(cells, [a], l.target), "solvable in 1");
    for (let b = a + 1; l.best > 2 && b < 100; b++) assert.ok(!wins(cells, [a, b], l.target), "solvable in 2");
  }
}
console.log(`${levels.length} levels ok`);
