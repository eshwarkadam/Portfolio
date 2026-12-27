/** Game world, neural network and scoring for "Which one is you?". No DOM, so engine.check.mjs can run it in Node. */

export const SIZE = 480;
export const HZ = 60;
const MAX_SPEED = 3.6;
const SAMPLE_EVERY = 2; // ticks between training samples
const HIT_RADIUS = 19;
const PICK_RADIUS = 20;

export type Action = [number, number];
type Body = { x: number; y: number; vx: number; vy: number };
type Point = { x: number; y: number };

export function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const clampDisc = (x: number, y: number): Action => {
  const m = Math.hypot(x, y);
  return m > 1 ? [x / m, y / m] : [x, y];
};

/** Same seed + same actions = same game, so a replay is just a list of actions. */
export class Sim {
  me: Body = { x: SIZE / 2, y: SIZE / 2, vx: 0, vy: 0 };
  sparks: Point[];
  hunters: Body[];
  score = 0;
  hits = 0;
  safe = 60;
  private rand: () => number;

  constructor(seed: number) {
    this.rand = rng(seed);
    this.sparks = Array.from({ length: 4 }, () => this.spot());
    this.hunters = [[30, 30], [SIZE - 30, 30], [SIZE / 2, SIZE - 30]].map(([x, y]) => ({ x, y, vx: 0, vy: 0 }));
  }

  private spot(): Point {
    return { x: 40 + this.rand() * (SIZE - 80), y: 40 + this.rand() * (SIZE - 80) };
  }

  step(action: Action) {
    const [ax, ay] = clampDisc(action[0], action[1]);
    const me = this.me;
    me.vx += (ax * MAX_SPEED - me.vx) * 0.2;
    me.vy += (ay * MAX_SPEED - me.vy) * 0.2;
    me.x = Math.min(SIZE - 10, Math.max(10, me.x + me.vx));
    me.y = Math.min(SIZE - 10, Math.max(10, me.y + me.vy));

    this.hunters.forEach((h, i) => {
      // each hunter leads the player by a different amount, so they do not merge into one
      const tx = me.x + me.vx * i * 22 - h.x, ty = me.y + me.vy * i * 22 - h.y;
      const d = Math.hypot(tx, ty) || 1;
      const speed = 1.5 + i * 0.2;
      h.vx += ((tx / d) * speed - h.vx) * 0.04;
      h.vy += ((ty / d) * speed - h.vy) * 0.04;
      h.x += h.vx;
      h.y += h.vy;
      if (this.safe === 0 && Math.hypot(h.x - me.x, h.y - me.y) < HIT_RADIUS) {
        this.hits++;
        this.safe = 60;
        h.x = me.x < SIZE / 2 ? SIZE - 20 : 20;
        h.y = me.y < SIZE / 2 ? SIZE - 20 : 20;
        h.vx = h.vy = 0;
      }
    });
    if (this.safe > 0) this.safe--;

    this.sparks.forEach((s, i) => {
      if (Math.hypot(s.x - me.x, s.y - me.y) < PICK_RADIUS) {
        this.score++;
        this.sparks[i] = this.spot();
      }
    });
  }

  danger() {
    return Math.min(...this.hunters.map((h) => Math.hypot(h.x - this.me.x, h.y - this.me.y)));
  }

  /** What the network sees: position, velocity, the two nearest sparks and the two nearest hunters. */
  observe(): number[] {
    const { x, y, vx, vy } = this.me;
    const near = (list: Point[], range: number) =>
      list
        .map((p) => ({ dx: p.x - x, dy: p.y - y, d: Math.hypot(p.x - x, p.y - y) || 1 }))
        .sort((a, b) => a.d - b.d)
        .slice(0, 2)
        .flatMap(({ dx, dy, d }) => [dx / d, dy / d, Math.exp(-d / range)]);
    return [(x / SIZE) * 2 - 1, (y / SIZE) * 2 - 1, vx / MAX_SPEED, vy / MAX_SPEED, ...near(this.sparks, 120), ...near(this.hunters, 80)];
  }
}

export type Run = { seed: number; actions: Action[] };

const LAYERS = [16, 24, 24, 2];

/** Fully connected tanh network trained with Adam. */
export class Net {
  sizes = LAYERS;
  w: Float64Array[] = []; // per layer: (inputs + bias) weights for each output
  private m: Float64Array[] = [];
  private v: Float64Array[] = [];
  private t = 0;
  private rand: () => number;

  constructor(seed: number) {
    this.rand = rng(seed);
    for (let l = 1; l < LAYERS.length; l++) {
      const n = (LAYERS[l - 1] + 1) * LAYERS[l];
      const scale = 1 / Math.sqrt(LAYERS[l - 1]);
      this.w.push(Float64Array.from({ length: n }, () => (this.rand() * 2 - 1) * scale * 1.5));
      this.m.push(new Float64Array(n));
      this.v.push(new Float64Array(n));
    }
  }

  private forward(input: number[]): ArrayLike<number>[] {
    const acts: ArrayLike<number>[] = [input];
    this.w.forEach((w, l) => {
      const prev = acts[l], nin = LAYERS[l], out = new Float64Array(LAYERS[l + 1]);
      for (let o = 0; o < out.length; o++) {
        const row = o * (nin + 1);
        let sum = w[row + nin];
        for (let i = 0; i < nin; i++) sum += w[row + i] * prev[i];
        out[o] = Math.tanh(sum);
      }
      acts.push(out);
    });
    return acts;
  }

  predict(input: number[]): Action {
    const out = this.forward(input)[LAYERS.length - 1];
    return [out[0], out[1]];
  }

  /** One pass over the data in shuffled batches of 32. Returns the mean squared error. */
  epoch(xs: number[][], ys: Action[], lr = 0.003): number {
    const order = xs.map((_, i) => i);
    for (let i = order.length - 1; i > 0; i--) {
      const j = Math.floor(this.rand() * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }
    let loss = 0;
    for (let start = 0; start < order.length; start += 32) {
      const batch = order.slice(start, start + 32);
      const grads = this.w.map((w) => new Float64Array(w.length));
      for (const k of batch) {
        const acts = this.forward(xs[k]);
        const out = acts[acts.length - 1];
        let delta = Float64Array.from(out, (o, i) => {
          const err = o - ys[k][i];
          loss += err * err;
          return err * (1 - o * o);
        });
        for (let l = this.w.length - 1; l >= 0; l--) {
          const nin = LAYERS[l], prev = acts[l], w = this.w[l], g = grads[l], back = new Float64Array(nin);
          for (let o = 0; o < delta.length; o++) {
            const row = o * (nin + 1), d = delta[o];
            for (let i = 0; i < nin; i++) {
              g[row + i] += d * prev[i];
              back[i] += d * w[row + i];
            }
            g[row + nin] += d;
          }
          delta = back.map((b, i) => b * (1 - prev[i] * prev[i]));
        }
      }
      this.t++;
      const c1 = 1 - 0.9 ** this.t, c2 = 1 - 0.999 ** this.t;
      this.w.forEach((w, l) => {
        const g = grads[l], m = this.m[l], v = this.v[l];
        for (let i = 0; i < w.length; i++) {
          const gi = g[i] / batch.length + 1e-4 * w[i];
          m[i] = 0.9 * m[i] + 0.1 * gi;
          v[i] = 0.999 * v[i] + 0.001 * gi * gi;
          w[i] -= (lr * (m[i] / c1)) / (Math.sqrt(v[i] / c2) + 1e-8);
        }
      });
    }
    return loss / (order.length * 2);
  }
}

/** Replays a run and pairs what the player saw with what they did. */
export function dataset(run: Run) {
  const sim = new Sim(run.seed), xs: number[][] = [], ys: Action[] = [];
  run.actions.forEach((a, t) => {
    if (t % SAMPLE_EVERY === 0) {
      xs.push(sim.observe());
      ys.push(a);
    }
    sim.step(a);
  });
  return { xs, ys };
}

export type Habits = { sd: number; rho: number };

/** How shaky the player is around the network's prediction, and how long each wobble lasts. */
export function habits(net: Net, xs: number[][], ys: Action[]): Habits {
  let square = 0, lag = 0, prev: Action = [0, 0];
  xs.forEach((x, i) => {
    const p = net.predict(x);
    const e: Action = [ys[i][0] - p[0], ys[i][1] - p[1]];
    square += e[0] ** 2 + e[1] ** 2;
    lag += e[0] * prev[0] + e[1] * prev[1];
    prev = e;
  });
  return { sd: Math.sqrt(square / (2 * xs.length)), rho: square ? Math.min(0.95, Math.max(0, lag / square)) : 0 };
}

/** Lets the network play a level it has never seen, with the player's own amount of wobble. */
export function clonePlay(net: Net, habit: Habits, seed: number, ticks: number): Run {
  const sim = new Sim(seed), rand = rng(seed ^ 0x5bd1e995), actions: Action[] = [];
  // ponytail: 0.7 is tuned by eye; full noise makes the copy miss sparks a person would take
  const kick = habit.sd * 0.7 * Math.sqrt(1 - habit.rho ** 2);
  const gauss = () => Math.sqrt(-2 * Math.log(1 - rand())) * Math.cos(2 * Math.PI * rand());
  let nx = 0, ny = 0;
  for (let t = 0; t < ticks; t++) {
    if (t % SAMPLE_EVERY === 0) {
      nx = nx * habit.rho + gauss() * kick;
      ny = ny * habit.rho + gauss() * kick;
    }
    const p = net.predict(sim.observe());
    const a = clampDisc(p[0] + nx, p[1] + ny);
    actions.push(a);
    sim.step(a);
  }
  return { seed, actions };
}

/** Share of the player's unseen moves where the network points within 45 degrees. Random guessing gets 25%. */
export function agreement(net: Net, runs: Run[]): number | null {
  let same = 0, total = 0;
  for (const run of runs) {
    const { xs, ys } = dataset(run);
    xs.forEach((x, i) => {
      const p = net.predict(x), a = ys[i], ma = Math.hypot(...a), mp = Math.hypot(...p);
      if (ma < 0.3 || mp === 0) return;
      total++;
      if ((p[0] * a[0] + p[1] * a[1]) / (ma * mp) > Math.SQRT1_2) same++;
    });
  }
  return total ? same / total : null;
}

/** Averages over a set of runs, for the "you vs your copy" table. */
export function summary(runs: Run[]) {
  let sparks = 0, hits = 0, speed = 0, danger = 0, ticks = 0;
  for (const run of runs) {
    const sim = new Sim(run.seed);
    for (const a of run.actions) {
      sim.step(a);
      speed += Math.hypot(sim.me.vx, sim.me.vy);
      danger += sim.danger();
      ticks++;
    }
    sparks += sim.score;
    hits += sim.hits;
  }
  return { sparks, hits, speed: Math.round((speed / ticks / MAX_SPEED) * 100), danger: Math.round(danger / ticks) };
}

/** Share of ticks the player was actually steering. */
export const activity = (run: Run) => run.actions.filter((a) => Math.hypot(...a) > 0.1).length / run.actions.length;
