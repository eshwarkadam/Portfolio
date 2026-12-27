"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { LuArrowRight, LuRotateCcw } from "react-icons/lu";
import { HZ, Net, SIZE, Sim, activity, agreement, clonePlay, dataset, habits, summary, type Action, type Run } from "./engine";

const LEARN_SECONDS = 30;
const TEST_SECONDS = 8;
const LEVELS = [LEARN_SECONDS, TEST_SECONDS, TEST_SECONDS, TEST_SECONDS];
const EPOCHS = 150;
const TRAIN_BUDGET_MS = 8000; // slow phones stop here

type Pair = { sides: [Run, Run]; me: 0 | 1 };
type Trained = { pairs: Pair[]; agree: number | null; you: ReturnType<typeof summary>; copy: ReturnType<typeof summary> };
type Phase =
  | { name: "intro" }
  | { name: "play"; seeds: number[] }
  | { name: "still" }
  | { name: "train"; runs: Run[] }
  | { name: "guess"; trained: Trained }
  | { name: "done"; trained: Trained; right: number };

const primary = "inline-flex items-center justify-center gap-2 rounded-lg bg-[#0f766e] px-5 py-3 font-medium text-white transition hover:bg-[#115e59] disabled:opacity-50";
const secondary = "inline-flex items-center justify-center gap-2 rounded-lg border border-black/15 bg-white px-5 py-3 font-medium transition hover:border-black/40";
const arena = "block aspect-square w-full rounded-xl bg-[#0b1020]";

function drawWorld(canvas: HTMLCanvasElement, sim: Sim, trail: { x: number; y: number }[]) {
  const c = canvas.getContext("2d");
  if (!c) return;
  const k = canvas.width / SIZE;
  c.setTransform(k, 0, 0, k, 0, 0);
  c.clearRect(0, 0, SIZE, SIZE);
  const dot = (x: number, y: number, r: number, color: string) => {
    c.fillStyle = color;
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    c.fill();
  };
  c.lineCap = "round";
  c.lineWidth = 4;
  for (let i = 1; i < trail.length; i++) {
    c.strokeStyle = `rgba(94,234,212,${(i / trail.length) * 0.45})`;
    c.beginPath();
    c.moveTo(trail[i - 1].x, trail[i - 1].y);
    c.lineTo(trail[i].x, trail[i].y);
    c.stroke();
  }
  sim.sparks.forEach((s) => dot(s.x, s.y, 6, "#fbbf24"));
  // hunters are squares, so colour is not the only difference
  c.fillStyle = "#fb7185";
  sim.hunters.forEach((h) => c.fillRect(h.x - 9, h.y - 9, 18, 18));
  dot(sim.me.x, sim.me.y, 10, sim.safe > 0 && sim.safe % 16 < 8 ? "rgba(94,234,212,0.4)" : "#5eead4");
}

/** Runs `tick` at a fixed 60 steps a second and `draw` once a frame. Returns the stop function. */
function loop(tick: () => void, draw: () => void) {
  let raf = 0, last = performance.now(), owed = 0;
  const frame = (now: number) => {
    owed = Math.min(owed + (now - last) / (1000 / HZ), 5); // a hidden tab pauses instead of skipping ahead
    last = now;
    for (; owed >= 1; owed--) tick();
    draw();
    raf = requestAnimationFrame(frame);
  };
  raf = requestAnimationFrame(frame);
  return () => cancelAnimationFrame(raf);
}

const KEYS: Record<string, Action> = {
  ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1],
  ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0],
};

function Play({ seeds, onDone }: { seeds: number[]; onDone: (runs: Run[]) => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [level, setLevel] = useState(0);
  const [left, setLeft] = useState(LEVELS[0]);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    canvas.scrollIntoView({ block: "center" });
    const runs: Run[] = [];
    const held = new Set<string>();
    let sim = new Sim(seeds[0]), actions: Action[] = [], trail: { x: number; y: number }[] = [];
    let wait = HZ, target: { x: number; y: number } | null = null, finished = false;

    const move = (e: PointerEvent) => {
      const b = canvas.getBoundingClientRect();
      // on touch the target sits above the finger, so the finger does not cover it
      target = { x: ((e.clientX - b.left) / b.width) * SIZE, y: ((e.clientY - b.top) / b.height) * SIZE - (e.pointerType === "touch" ? 45 : 0) };
    };
    const down = (e: KeyboardEvent) => {
      if (!KEYS[e.code]) return;
      e.preventDefault();
      held.add(e.code);
      target = null;
    };
    const up = (e: KeyboardEvent) => held.delete(e.code);
    const blur = () => held.clear();
    canvas.addEventListener("pointerdown", move);
    addEventListener("pointermove", move);
    addEventListener("keydown", down);
    addEventListener("keyup", up);
    addEventListener("blur", blur);

    const steer = (): Action => {
      if (held.size) {
        const [x, y] = [...held].reduce((s, k) => [s[0] + KEYS[k][0], s[1] + KEYS[k][1]], [0, 0]);
        const m = Math.hypot(x, y) || 1;
        return [x / m, y / m];
      }
      if (!target) return [0, 0];
      const x = (target.x - sim.me.x) / 50, y = (target.y - sim.me.y) / 50, m = Math.max(1, Math.hypot(x, y));
      return [x / m, y / m];
    };

    const stop = loop(
      () => {
        if (finished) return;
        if (wait > 0) { wait--; return; }
        const a = steer();
        actions.push(a);
        sim.step(a);
        trail.push({ x: sim.me.x, y: sim.me.y });
        if (trail.length > 40) trail.shift();
        const total = LEVELS[runs.length] * HZ;
        if (actions.length % HZ === 0) setLeft((total - actions.length) / HZ);
        if (actions.length < total) return;
        runs.push({ seed: seeds[runs.length], actions });
        if (runs.length === LEVELS.length) { finished = true; onDone(runs); return; }
        sim = new Sim(seeds[runs.length]);
        actions = [];
        trail = [];
        wait = HZ;
        setLevel(runs.length);
        setLeft(LEVELS[runs.length]);
      },
      () => drawWorld(canvas, sim, trail),
    );
    return () => {
      stop();
      canvas.removeEventListener("pointerdown", move);
      removeEventListener("pointermove", move);
      removeEventListener("keydown", down);
      removeEventListener("keyup", up);
      removeEventListener("blur", blur);
    };
  }, [seeds, onDone]);

  return (
    <div className="mx-auto max-w-[min(34rem,70svh)]">
      <div className="mb-3 flex items-baseline justify-between gap-4">
        <p className="font-medium" aria-live="polite">{level === 0 ? "The network is watching" : `Test level ${level} of 3: it can't see this one`}</p>
        <p className="shrink-0 tabular-nums text-[#4a4f5e]">{left}s</p>
      </div>
      <canvas ref={ref} width={960} height={960} className={`${arena} cursor-crosshair touch-none`} role="img" aria-label="Game area. Collect the yellow sparks and avoid the red squares." />
      <p className="mt-3 text-sm text-[#4a4f5e]">Collect yellow sparks, avoid red squares. Move with your mouse, finger or arrow keys.</p>
    </div>
  );
}

/** Draws the real weights: green pushes a neuron up, red pushes it down. */
function drawNet(canvas: HTMLCanvasElement, net: Net) {
  const c = canvas.getContext("2d");
  if (!c) return;
  const { width: W, height: H } = canvas;
  c.clearRect(0, 0, W, H);
  const at = (l: number, i: number) => ({ x: 40 + (l * (W - 80)) / (net.sizes.length - 1), y: (H * (i + 1)) / (net.sizes[l] + 1) });
  net.w.forEach((w, l) => {
    const nin = net.sizes[l];
    for (let o = 0; o < net.sizes[l + 1]; o++) {
      for (let i = 0; i < nin; i++) {
        const v = w[o * (nin + 1) + i], a = Math.min(0.85, Math.abs(v) * 0.5);
        if (a < 0.06) continue;
        const p = at(l, i), q = at(l + 1, o);
        c.strokeStyle = v > 0 ? `rgba(94,234,212,${a})` : `rgba(251,113,133,${a})`;
        c.lineWidth = 1.5;
        c.beginPath();
        c.moveTo(p.x, p.y);
        c.lineTo(q.x, q.y);
        c.stroke();
      }
    }
  });
  c.fillStyle = "#fff";
  net.sizes.forEach((n, l) => {
    for (let i = 0; i < n; i++) {
      const p = at(l, i);
      c.beginPath();
      c.arc(p.x, p.y, 5, 0, Math.PI * 2);
      c.fill();
    }
  });
}

function Train({ runs, onDone }: { runs: Run[]; onDone: (t: Trained) => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [progress, setProgress] = useState({ epoch: 0, error: 0 });

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    canvas.scrollIntoView({ block: "center" });
    const [learn, ...tests] = runs;
    const { xs, ys } = dataset(learn);
    const net = new Net(learn.seed);
    const started = performance.now();
    let raf = 0, epoch = 0;

    const frame = () => {
      const error = net.epoch(xs, ys);
      epoch++;
      drawNet(canvas, net);
      if (epoch % 5 === 0) setProgress({ epoch, error });
      if (epoch < EPOCHS && performance.now() - started < TRAIN_BUDGET_MS) {
        raf = requestAnimationFrame(frame);
        return;
      }
      const habit = habits(net, xs, ys);
      const copies = tests.map((t) => clonePlay(net, habit, t.seed, t.actions.length));
      const pairs = tests.map((t, i): Pair => (Math.random() < 0.5 ? { sides: [t, copies[i]], me: 0 } : { sides: [copies[i], t], me: 1 }));
      onDone({ pairs, agree: agreement(net, tests), you: summary(tests), copy: summary(copies) });
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [runs, onDone]);

  return (
    <div className="mx-auto max-w-3xl">
      <h2 className="text-2xl font-semibold tracking-tight md:text-3xl">Learning to be you</h2>
      <p className="mt-2 text-[#4a4f5e]">These are the network&apos;s real weights, changing as it studies your first 30 seconds.</p>
      <canvas ref={ref} width={1400} height={800} className="mt-6 block w-full rounded-xl bg-[#0b1020]" role="img" aria-label="Neural network connections changing during training" />
      <p className="mt-3 text-sm tabular-nums text-[#4a4f5e]">Pass {progress.epoch} of {EPOCHS}, error {progress.error.toFixed(3)}</p>
    </div>
  );
}

function Replays({ pair }: { pair: Pair }) {
  const left = useRef<HTMLCanvasElement>(null), right = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvases = [left.current, right.current];
    const fresh = () => pair.sides.map((run) => ({ run, sim: new Sim(run.seed), trail: [] as { x: number; y: number }[] }));
    let views = fresh(), t = 0;
    return loop(
      () => {
        const ticks = pair.sides[0].actions.length;
        if (t < ticks) {
          views.forEach((v) => {
            v.sim.step(v.run.actions[t]);
            v.trail.push({ x: v.sim.me.x, y: v.sim.me.y });
            if (v.trail.length > 40) v.trail.shift();
          });
        }
        if (++t > ticks + HZ) { views = fresh(); t = 0; }
      },
      () => views.forEach((v, i) => { const c = canvases[i]; if (c) drawWorld(c, v.sim, v.trail); }),
    );
  }, [pair]);
  return (
    <>
      <canvas ref={left} width={960} height={960} className={`${arena} row-start-1`} role="img" aria-label="Replay A" />
      <canvas ref={right} width={960} height={960} className={`${arena} row-start-1`} role="img" aria-label="Replay B" />
    </>
  );
}

function Guess({ trained, onDone }: { trained: Trained; onDone: (right: number) => void }) {
  const [round, setRound] = useState(0);
  const [pick, setPick] = useState<number | null>(null);
  const [right, setRight] = useState(0);
  const pair = trained.pairs[round];
  const correct = pick === pair.me;

  return (
    <div className="mx-auto max-w-[min(56rem,120svh)]">
      <div className="flex items-baseline justify-between gap-4">
        <h2 className="text-2xl font-semibold tracking-tight md:text-3xl">Which one is you?</h2>
        <p className="shrink-0 text-[#4a4f5e]">{round + 1} of {trained.pairs.length}</p>
      </div>
      <p className="mt-2 text-[#4a4f5e]">Same level, same start. One is your real replay. The other is the network playing as you.</p>
      <div className="mt-6 grid grid-cols-2 gap-3 md:gap-6">
        <Replays pair={pair} />
        {[0, 1].map((i) =>
          pick === null ? (
            <button key={i} className={secondary} onClick={() => { setPick(i); if (i === pair.me) setRight(right + 1); }}>
              {i ? "B" : "A"} is me
            </button>
          ) : (
            <p key={i} className={`rounded-lg px-3 py-3 text-center font-medium ${i === pair.me ? "bg-[#0f766e] text-white" : "bg-black/5"}`}>{i === pair.me ? "You" : "The network"}</p>
          ),
        )}
      </div>
      <div className="mt-6 flex min-h-12 flex-wrap items-center justify-between gap-4">
        <p className="font-medium" aria-live="polite">{pick === null ? "" : correct ? "Correct. That was you." : "It fooled you."}</p>
        {pick !== null && (
          <button className={primary} onClick={() => { if (round + 1 === trained.pairs.length) onDone(right); else { setRound(round + 1); setPick(null); } }}>
            {round + 1 === trained.pairs.length ? "See your result" : "Next pair"} <LuArrowRight />
          </button>
        )}
      </div>
    </div>
  );
}

function Done({ trained, right, again }: { trained: Trained; right: number; again: () => void }) {
  const { you, copy, agree } = trained;
  const rows: [string, string | number, string | number][] = [
    ["Sparks collected", you.sparks, copy.sparks],
    ["Times caught", you.hits, copy.hits],
    ["Average speed", `${you.speed}%`, `${copy.speed}%`],
    ["Distance kept from danger", you.danger, copy.danger],
  ];
  return (
    <div className="mx-auto max-w-2xl">
      <h2 className="text-3xl font-semibold tracking-tight md:text-4xl">
        {right === 3 ? "You know yourself." : right === 2 ? "It fooled you once." : right === 1 ? "It fooled you twice." : "It fooled you every time."}
      </h2>
      <p className="mt-3 text-lg text-[#4a4f5e]">You picked the real you {right} out of 3 times.</p>
      {agree !== null && (
        <p className="mt-6 text-lg leading-relaxed">
          On levels it had never seen, the network chose your direction <strong className="font-semibold text-[#0f766e]">{Math.round(agree * 100)}% of the time</strong>. Random guessing would get 25%.
        </p>
      )}
      <table className="mt-8 w-full text-left">
        <caption className="pb-3 text-left text-sm text-[#5b6070]">Totals and averages over the three test levels</caption>
        <thead className="border-b border-black/10 text-sm text-[#5b6070]">
          <tr><th className="py-2 font-medium"><span className="sr-only">Measure</span></th><th className="py-2 text-right font-medium">You</th><th className="py-2 text-right font-medium">Your copy</th></tr>
        </thead>
        <tbody className="divide-y divide-black/[0.08]">
          {rows.map(([label, a, b]) => (
            <tr key={label}><th scope="row" className="py-3 font-normal">{label}</th><td className="py-3 text-right tabular-nums">{a}</td><td className="py-3 text-right tabular-nums">{b}</td></tr>
          ))}
        </tbody>
      </table>
      <div className="mt-9 flex flex-wrap gap-3">
        <button className={primary} onClick={again}><LuRotateCcw /> Play again</button>
        <Link href="/#projects" className={secondary}>See my projects</Link>
      </div>
    </div>
  );
}

export function Game() {
  const [phase, setPhase] = useState<Phase>({ name: "intro" });
  const start = () => setPhase({ name: "play", seeds: LEVELS.map(() => Math.floor(Math.random() * 2 ** 31)) });
  const played = useCallback((runs: Run[]) => setPhase(activity(runs[0]) < 0.1 ? { name: "still" } : { name: "train", runs }), []);
  const learned = useCallback((trained: Trained) => setPhase({ name: "guess", trained }), []);

  switch (phase.name) {
    case "play":
      return <Play seeds={phase.seeds} onDone={played} />;
    case "train":
      return <Train runs={phase.runs} onDone={learned} />;
    case "guess":
      return <Guess trained={phase.trained} onDone={(right) => setPhase({ name: "done", trained: phase.trained, right })} />;
    case "done":
      return <Done trained={phase.trained} right={phase.right} again={start} />;
    case "still":
      return (
        <div className="mx-auto max-w-xl">
          <h2 className="text-3xl font-semibold tracking-tight">There was nothing to learn from.</h2>
          <p className="mt-3 text-lg text-[#4a4f5e]">You barely moved. Try again and chase the yellow sparks.</p>
          <button className={`${primary} mt-8`} onClick={start}><LuRotateCcw /> Try again</button>
        </div>
      );
    default:
      return (
        <div className="mx-auto max-w-3xl">
          <h1 className="text-[2.6rem] leading-[1.08] font-semibold tracking-tight md:text-[3.75rem]">Which one is you?</h1>
          <p className="mt-6 max-w-2xl text-xl leading-relaxed text-[#4a4f5e]">
            Play for one minute. A neural network learns how you move, then plays as you. Can you pick yourself out?
          </p>
          <h2 className="mt-10 text-lg font-semibold">How to play</h2>
          <ul className="mt-4 space-y-3 text-[#3d4252]">
            <li className="flex items-center gap-3"><span aria-hidden className="h-5 w-5 shrink-0 rounded-full border border-[#0f766e] bg-[#5eead4]" /> You are the green circle. Move your mouse, drag your finger or use the arrow keys.</li>
            <li className="flex items-center gap-3"><span aria-hidden className="mx-1 h-3 w-3 shrink-0 rounded-full bg-[#fbbf24]" /> Collect as many yellow sparks as you can.</li>
            <li className="flex items-center gap-3"><span aria-hidden className="mx-0.5 h-4 w-4 shrink-0 bg-[#fb7185]" /> Stay away from the red squares. If one catches you, keep playing.</li>
          </ul>
          <p className="mt-4 text-[#4a4f5e]">Play the way you normally would. The network is copying your style.</p>
          <button className={`${primary} mt-8`} onClick={start}>Start playing <LuArrowRight /></button>
          <ol className="mt-14 grid list-decimal gap-6 border-t border-black/[0.08] pt-8 pl-5 text-[#4a4f5e] marker:font-semibold marker:text-[#0f766e] md:grid-cols-3 md:gap-10">
            <li><strong className="font-semibold text-[#0b1020]">You play.</strong> It watches 30 seconds, then you play three short levels it can&apos;t see.</li>
            <li><strong className="font-semibold text-[#0b1020]">It trains.</strong> The learning happens in your browser. Your moves are never uploaded.</li>
            <li><strong className="font-semibold text-[#0b1020]">You choose.</strong> Two replays, side by side. One is you and one is your copy.</li>
          </ol>
          <details className="mt-10 max-w-2xl text-[#4a4f5e]">
            <summary className="cursor-pointer font-medium text-[#0b1020]">How it works</summary>
            <p className="mt-3 leading-relaxed">
              This is behavioural cloning. A network with 1,058 parameters learns to map what you saw (nearest sparks, nearest hunters, your position and speed) to the direction you chose. It also measures how much your hand wobbles and adds that back. The network, its training and the game engine are plain TypeScript, with no machine learning library.
            </p>
          </details>
        </div>
      );
  }
}
