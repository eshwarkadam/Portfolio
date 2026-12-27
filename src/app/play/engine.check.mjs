// Run: node src/app/play/engine.check.mjs
import assert from "node:assert";
import { Net, Sim, agreement, clonePlay, dataset, habits, rng, summary } from "./engine.ts";

// A scripted "person": goes for the nearest spark, swerves from hunters, reacts late and wobbles.
function person(seed, ticks, fear) {
  const sim = new Sim(seed), r = rng(seed + 1), actions = [];
  let held = [0, 0], wx = 0, wy = 0;
  for (let t = 0; t < ticks; t++) {
    if (t % 6 === 0) {
      const o = sim.observe();
      wx = wx * 0.8 + (r() - 0.5) * 0.4;
      wy = wy * 0.8 + (r() - 0.5) * 0.4;
      held = [o[4] - fear * o[10] * o[12] + wx, o[5] - fear * o[11] * o[12] + wy];
      const m = Math.max(1, Math.hypot(...held));
      held = [held[0] / m, held[1] / m];
    }
    actions.push(held);
    sim.step(held);
  }
  return { seed, actions };
}

for (const fear of [1.2, 4]) {
  const run = person(11, 1800, fear);
  const a = new Sim(11), b = new Sim(11);
  run.actions.forEach((x) => { a.step(x); b.step(x); });
  assert.deepEqual([a.me, a.score, a.hits], [b.me, b.score, b.hits], "replays must be identical");

  const { xs, ys } = dataset(run), net = new Net(3), t0 = performance.now();
  const first = net.epoch(xs, ys);
  let last = first;
  for (let i = 1; i < 150; i++) last = net.epoch(xs, ys);
  const ms = performance.now() - t0;
  assert.ok(last < first / 2, `loss should halve: ${first} -> ${last}`);

  const seeds = [101, 202, 303], held = seeds.map((s) => person(s, 480, fear));
  const copy = seeds.map((s) => clonePlay(net, habits(net, xs, ys), s, 480));
  const agree = agreement(net, held);
  assert.ok(agree > 0.6, `unseen agreement too low: ${agree}`);
  assert.ok(summary(copy).sparks > 0, "copy should collect sparks");
  console.log({ fear, first, last, ms: Math.round(ms), agree, habit: habits(net, xs, ys), person: summary(held), copy: summary(copy) });
}
