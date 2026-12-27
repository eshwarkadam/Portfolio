"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { LuArrowRight, LuRotateCcw } from "react-icons/lu";
import { me } from "@/content";
import model from "./model.json";
import { best, flip, read, type Weights } from "./reader";

const weights = model.weights as Weights;
const levels = model.levels.map((l) => ({ ...l, cells: [...l.cells].map(Number) }));

type Result = "solved" | "skipped";

const primary = "inline-flex items-center justify-center gap-2 rounded-lg bg-[#0f766e] px-5 py-3 font-medium text-white transition hover:bg-[#115e59] disabled:opacity-60";
const secondary = "inline-flex items-center justify-center gap-2 rounded-lg border border-black/15 bg-white px-4 py-2.5 text-[15px] font-medium transition hover:border-black/40";
const percent = (p: number) => `${Math.round(p * 100)}%`;
const changes = (n: number) => `${n} ${n === 1 ? "square" : "squares"}`;
const goal = (l: (typeof levels)[number]) => `${l.digit === null ? "This page is empty." : `This is ${l.digit === 8 ? "an" : "a"} ${l.digit}.`} Make the AI see ${l.target}.`;

/** Mails the puzzle and its solution to Eshwar, who decides whether to share it with the player. */
function AskForm({ index, tries }: { index: number; tries: number }) {
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const send = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const { name, email, _honey } = Object.fromEntries(new FormData(e.currentTarget));
    if (_honey) return; // bot filled the hidden field
    setState("sending");
    const level = levels[index];
    // ponytail: encoded, not secret; a developer can decode it. Move to a Worker if that ever matters.
    const answer = (JSON.parse(atob(level.sealed)) as number[]).map((c) => `row ${Math.floor(c / 10) + 1}, column ${(c % 10) + 1}`).join("; ");
    try {
      const res = await fetch(`https://formsubmit.co/ajax/${me.email}`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          name, email, puzzle: `Puzzle ${index + 1}: ${goal(level)}`, "failed tries": tries, "SOLUTION (tap these squares)": answer,
          _subject: `Fool the AI: ${name} is stuck on puzzle ${index + 1}`, _template: "table",
        }),
      });
      if (!res.ok) throw new Error(String(res.status));
      setState("sent");
    } catch {
      setState("error");
    }
  };
  if (state === "sent") return <p role="status" className="mt-4 font-medium">Sent. Eshwar has the solution now and can reply to you by email.</p>;
  const field = "mt-1 w-full rounded-lg border border-black/20 bg-white px-3 py-2.5 outline-none focus:border-[#0f766e] focus:ring-2 focus:ring-[#0f766e]/25";
  return (
    <form onSubmit={send} className="mt-5 border-t border-black/10 pt-5">
      <p className="text-[#4a4f5e]">Only Eshwar can see the solution. Leave your email to get a reply.</p>
      <input type="text" name="_honey" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <label className="text-sm font-medium">Name<input required name="name" autoComplete="name" maxLength={80} className={field} /></label>
        <label className="text-sm font-medium">Email<input required type="email" name="email" autoComplete="email" maxLength={120} className={field} /></label>
      </div>
      <button className={`${primary} mt-4`} disabled={state === "sending"}>{state === "sending" ? "Sending..." : "Send request"}</button>
      {state === "error" && <p role="alert" className="mt-3 text-sm text-[#b91c1c]">Couldn&apos;t send right now. Please email {me.email}.</p>}
    </form>
  );
}

function Level({ index, onNext }: { index: number; onNext: (r: Result) => void }) {
  const level = levels[index];
  const [changed, setChanged] = useState<number[]>([]);
  const [tries, setTries] = useState(0);
  const [asking, setAsking] = useState(false);
  const cells = flip(level.cells, changed);
  const [checked, setChecked] = useState(level.cells); // what the AI last looked at: the start, then each complete try
  const probs = read(weights, checked);
  const sees = best(probs);
  const won = sees === level.target;
  const full = changed.length === level.best;

  const tap = (i: number) => {
    if (won || level.locked.includes(i)) return;
    if (changed.includes(i)) { setChanged(changed.filter((c) => c !== i)); return; }
    if (full) return;
    const next = [...changed, i];
    setChanged(next);
    if (next.length < level.best) return;
    const drawn = flip(level.cells, next);
    setChecked(drawn);
    if (best(read(weights, drawn)) !== level.target) setTries(tries + 1);
  };

  return (
    <div className="mx-auto max-w-4xl">
      <p className="text-[#4a4f5e]">Puzzle {index + 1} of {levels.length}</p>
      <h2 className="mt-1 text-2xl font-semibold tracking-tight md:text-4xl">{goal(level)}</h2>
      <p className="mt-2 text-lg text-[#4a4f5e]">Change exactly {changes(level.best)}.{level.locked.length > 0 && " Grey squares are locked."}</p>

      <div className="mt-6 grid gap-8 md:grid-cols-[minmax(0,26rem)_1fr] md:gap-12">
        <div>
          <div className="grid grid-cols-10 gap-0.5 rounded-lg bg-black/15 p-0.5" role="group" aria-label="Digit drawing, 10 by 10 squares">
            {cells.map((on, i) => {
              const mine = changed.includes(i), locked = level.locked.includes(i);
              return (
                <button
                  key={i}
                  onClick={() => tap(i)}
                  aria-pressed={on === 1}
                  aria-label={`Row ${Math.floor(i / 10) + 1}, column ${(i % 10) + 1}${mine ? ", changed" : ""}${locked ? ", locked" : ""}`}
                  aria-disabled={locked}
                  className={`aspect-square touch-manipulation focus-visible:z-10 focus-visible:outline-3 focus-visible:outline-[#0f766e] ${locked ? (on ? "cursor-not-allowed bg-[#5b6070]" : "cursor-not-allowed bg-[#c3c6cf]") : mine ? (on ? "bg-[#0f766e]" : "bg-[#99f6e4]") : on ? "bg-[#0b1020]" : "bg-white hover:bg-[#e6f4f1]"}`}
                />
              );
            })}
          </div>
          <p className="mt-3 text-[#4a4f5e]" aria-live="polite">
            {won ? "Solved." : full ? `No changes left, and it still sees ${sees}. Tap a green square to undo it.` : `${changed.length} of ${level.best} changes used. The AI looks again when you use them all.`}
            {tries > 0 && ` Failed tries: ${tries}.`}
          </p>
        </div>

        <div>
          <h3 className="text-lg font-semibold" aria-live="polite">{tries || won ? "On your last try the AI saw" : "Right now the AI sees"} {sees}, {percent(probs[sees])} sure</h3>
          <dl className="mt-4 space-y-1.5">
            {probs.map((p, d) => (
              <div key={d} className="grid grid-cols-[1.25rem_1fr_3rem] items-center gap-3">
                <dt className={d === level.target ? "font-semibold text-[#0f766e]" : "text-[#4a4f5e]"}>{d}</dt>
                <dd className="h-4 overflow-hidden rounded-sm bg-black/[0.06]" aria-hidden>
                  <div className={`h-full origin-left transition-transform duration-200 motion-reduce:transition-none ${d === level.target ? "bg-[#0f766e]" : "bg-[#0b1020]/45"}`} style={{ transform: `scaleX(${p})` }} />
                </dd>
                <dd className="text-right text-sm tabular-nums text-[#4a4f5e]">{percent(p)}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-6 min-h-24">
            {won ? (
              <>
                <p className="text-lg font-medium">You fooled it by changing {changes(level.best)} out of 100.</p>
                <button className={`${primary} mt-4`} onClick={() => onNext("solved")}>{index + 1 === levels.length ? "See your result" : "Next puzzle"} <LuArrowRight /></button>
              </>
            ) : (
              <>
                <div className="flex flex-wrap gap-2">
                  <button className={secondary} onClick={() => setChanged([])}><LuRotateCcw /> Reset</button>
                  <button className={secondary} aria-expanded={asking} onClick={() => setAsking(!asking)}>Ask for the solution</button>
                  <button className={secondary} onClick={() => onNext("skipped")}>Skip</button>
                </div>
                {asking && <AskForm index={index} tries={tries} />}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function Done({ results, again }: { results: Result[]; again: () => void }) {
  const solved = results.filter((r) => r === "solved").length;
  return (
    <div className="mx-auto max-w-2xl">
      <h2 className="text-3xl font-semibold tracking-tight md:text-5xl">You solved {solved} of {results.length} puzzles.</h2>
      <h3 className="mt-10 text-xl font-semibold">Why this works</h3>
      <p className="mt-3 text-lg leading-relaxed text-[#3d4252]">
        This network reads {percent(model.accuracy)} of digits correctly in fonts it never trained on. But it adds up squares; it doesn&apos;t know what a digit is. Press the right squares and the sum tips over, even when the digit still looks the same to you.
      </p>
      <p className="mt-4 text-lg leading-relaxed text-[#3d4252]">
        These are called adversarial examples. Researchers have fooled much larger image models by <a className="font-medium text-[#0f766e] underline underline-offset-4" href="https://arxiv.org/abs/1710.08864" target="_blank" rel="noreferrer">changing a single pixel</a>.
      </p>
      <div className="mt-9 flex flex-wrap gap-3">
        <button className={primary} onClick={again}><LuRotateCcw /> Play again</button>
        <Link href="/#projects" className={`${secondary} px-5 py-3`}>See my projects</Link>
      </div>
    </div>
  );
}

export function Game() {
  const [started, setStarted] = useState(false);
  const [results, setResults] = useState<Result[]>([]);

  if (started && results.length === levels.length) return <Done results={results} again={() => setResults([])} />;
  if (started) return <Level key={results.length} index={results.length} onNext={(r) => { setResults([...results, r]); scrollTo({ top: 0 }); }} />;
  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-[2.6rem] leading-[1.08] font-semibold tracking-tight md:text-[3.75rem]">Fool the AI</h1>
      <p className="mt-6 max-w-2xl text-xl leading-relaxed text-[#4a4f5e]">
        A real neural network is trying to read a digit. Change a few squares and make it see the wrong one.
      </p>
      <h2 className="mt-10 text-lg font-semibold">How to play</h2>
      <ol className="mt-4 list-decimal space-y-2.5 pl-5 text-[#3d4252] marker:font-semibold marker:text-[#0f766e]">
        <li>Each puzzle gives you a goal, such as &ldquo;This is a 3. Make the AI see 8.&rdquo;</li>
        <li>Tap a square to fill or clear it. Tap it again to undo.</li>
        <li>You get just enough changes, and the AI only looks once you have used them all.</li>
        <li>After each try, the bars show how close you came. Undo a square and try another.</li>
        <li>Most puzzles have only one or two solutions out of 161,700. The first one is a warm-up.</li>
      </ol>
      <button className={`${primary} mt-8`} onClick={() => setStarted(true)}>Start puzzle 1 <LuArrowRight /></button>
      <p className="mt-10 max-w-2xl border-t border-black/[0.08] pt-6 text-[#4a4f5e]">
        The network runs in your browser. I trained it on {model.pictures.toLocaleString("en-US")} pictures of digits drawn from computer fonts.
      </p>
    </div>
  );
}
