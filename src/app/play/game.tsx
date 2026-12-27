"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { LuArrowRight, LuRotateCcw, LuShare2 } from "react-icons/lu";
import { CARDS, JOKER, deal, judge, schedule, type Answer, type Card } from "./detector";

const RECORD_KEY = "lie-to-me-record";
type Record = { caught: number; rounds: number };
type Phase = { name: "intro" } | { name: "pick" } | { name: "test" } | { name: "unclear" } | { name: "verdict"; answers: Answer[] };

const primary = "inline-flex items-center justify-center gap-2 rounded-lg bg-[#0f766e] px-5 py-3 font-medium text-white transition hover:bg-[#115e59]";
const secondary = "inline-flex items-center justify-center gap-2 rounded-lg border border-black/15 bg-white px-5 py-3 font-medium transition hover:border-black/40";
const spoken = (c: Card) => `${c.rank}${c.suit}`;

function Face({ card, big }: { card: Card | null; big?: boolean }) {
  return (
    <div className={`grid aspect-[5/7] place-items-center rounded-xl border border-black/15 bg-white font-semibold ${big ? "w-44 text-6xl md:w-52 md:text-7xl" : "w-full text-3xl md:text-4xl"} ${card?.red ? "text-[#c81e3a]" : "text-[#0b1020]"}`}>
      {card ? <span className="text-center leading-tight">{card.rank}<br />{card.suit}</span> : <span className="text-4xl text-[#0f766e] md:text-5xl">Joker</span>}
    </div>
  );
}

function Test({ cards, onDone }: { cards: Card[]; onDone: (a: Answer[]) => void }) {
  const [trials] = useState(() => schedule(Math.random));
  const [index, setIndex] = useState(0);
  const [visible, setVisible] = useState(false);
  const [note, setNote] = useState("");
  const answers = useRef<Answer[]>([]);
  const shownAt = useRef<number | null>(null);
  const trial = trials[index];

  // a short uneven gap, so nobody can answer to a rhythm
  useEffect(() => {
    const timer = setTimeout(() => setVisible(true), 350 + Math.random() * 250);
    return () => clearTimeout(timer);
  }, [index]);

  // start the clock on the frame that paints the card
  useEffect(() => {
    if (!visible) return;
    const frame = requestAnimationFrame((now) => { shownAt.current = now; });
    return () => cancelAnimationFrame(frame);
  }, [visible]);

  const respond = useCallback((yes: boolean, at: number) => {
    if (shownAt.current === null) return;
    const ms = at - shownAt.current, correct = yes === (trial.card === JOKER);
    shownAt.current = null;
    answers.current.push({ ...trial, ms, correct });
    setNote(correct ? (ms > 1100 ? "Faster" : "") : trial.card === JOKER ? "The Joker is the only yes" : "Deny every card");
    if (index + 1 === trials.length) { onDone(answers.current); return; }
    setVisible(false);
    setIndex(index + 1);
  }, [trial, index, trials.length, onDone]);

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.code !== "ArrowLeft" && e.code !== "ArrowRight") return;
      e.preventDefault();
      if (!e.repeat) respond(e.code === "ArrowRight", e.timeStamp);
    };
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, [respond]);

  const answer = (yes: boolean) => ({
    onPointerDown: (e: React.PointerEvent) => respond(yes, e.timeStamp),
    // detail 0 means Enter, Space or a screen reader; a real tap was already counted on pointerdown
    onClick: (e: React.MouseEvent) => { if (e.detail === 0) respond(yes, e.timeStamp); },
  });

  return (
    <div className="mx-auto max-w-xl rounded-2xl bg-[#0b1020] p-5 text-white md:p-8">
      <div className="h-1 overflow-hidden rounded-full bg-white/15" role="progressbar" aria-label="Test progress" aria-valuenow={index} aria-valuemax={trials.length}>
        <div className="h-full origin-left bg-[#5eead4]" style={{ transform: `scaleX(${index / trials.length})` }} />
      </div>
      <p className="mt-6 text-center text-2xl font-semibold">Is this your card?</p>
      <div className="mt-6 grid h-64 place-items-center md:h-[19rem]" aria-live="assertive">
        {visible && <Face big card={trial.card === JOKER ? null : cards[trial.card]} />}
      </div>
      <p className="mt-4 h-6 text-center font-medium text-[#fbbf24]" aria-live="polite">{note}</p>
      <div className="mt-4 grid grid-cols-2 gap-3">
        <button {...answer(false)} className="touch-manipulation rounded-xl bg-white py-5 text-2xl font-semibold text-[#0b1020] active:bg-white/80">No</button>
        <button {...answer(true)} className="touch-manipulation rounded-xl border border-white/30 py-5 text-2xl font-semibold active:bg-white/15">Yes</button>
      </div>
      <p className="mt-4 hidden text-center text-sm text-white/70 md:block">Left arrow for no, right arrow for yes</p>
    </div>
  );
}

function Verdict({ cards, answers, record, onRecord, again }: { cards: Card[]; answers: Answer[]; record: Record; onRecord: (caught: boolean) => void; again: () => void }) {
  const [result] = useState(() => judge(answers));
  const [open, setOpen] = useState(false);
  const [caught, setCaught] = useState<boolean | null>(null);
  const [copied, setCopied] = useState(false);
  const card = cards[result.guess], delay = result.delay[result.guess];
  const widest = Math.max(1, ...result.delay.map(Math.abs));

  const share = async () => {
    const text = caught ? "This page found the card I was hiding, just from how long I took to say no. Can you hide yours?" : "I lied to this lie detector and got away with it. Can you?", url = `${location.origin}/play`;
    try {
      if (navigator.share) { await navigator.share({ text, url }); return; }
      await navigator.clipboard.writeText(`${text} ${url}`);
      setCopied(true);
    } catch {
      // the player closed the share sheet
    }
  };

  if (!open)
    return (
      <div className="mx-auto max-w-xl py-10 text-center">
        <h2 className="text-3xl font-semibold tracking-tight md:text-5xl">I know which one.</h2>
        <p className="mt-4 text-lg text-[#4a4f5e]">You denied it {answers.filter((a) => a.card === result.guess).length} times. Think of your card, then turn mine over.</p>
        <button className={`${primary} mt-8`} onClick={() => setOpen(true)}>Turn it over <LuArrowRight /></button>
      </div>
    );

  return (
    <div className="mx-auto grid max-w-3xl gap-10 md:grid-cols-[13rem_1fr] md:gap-14">
      <div className="mx-auto"><Face big card={card} /></div>
      <div>
        <h2 className="text-3xl font-semibold tracking-tight md:text-4xl">Your card is {spoken(card)}.</h2>
        <p className="mt-3 text-lg leading-relaxed text-[#4a4f5e]">
          {delay > 0 ? `You took ${delay} ms longer to deny it than your average.` : "You slipped on it more than on the others."} I&apos;m {Math.round(result.sure[result.guess] * 100)}% sure.
        </p>
        {caught === null ? (
          <div className="mt-7 flex flex-wrap gap-3">
            <button className={primary} onClick={() => { setCaught(true); onRecord(true); }}>Yes, you got me</button>
            <button className={secondary} onClick={() => { setCaught(false); onRecord(false); }}>No, I fooled you</button>
          </div>
        ) : (
          <div role="status">
            <p className="mt-7 text-xl font-semibold">{caught ? "Caught." : "You got away with it."}</p>
            <p className="mt-1 text-[#4a4f5e]">Caught {record.caught} of {record.rounds} {record.rounds === 1 ? "time" : "times"}. A blind guess is right 1 time in {CARDS}.</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <button className={primary} onClick={again}><LuRotateCcw /> {caught ? "Try to beat it" : "Do it again"}</button>
              <button className={secondary} onClick={share}><LuShare2 /> {copied ? "Link copied" : "Challenge a friend"}</button>
            </div>
          </div>
        )}
        <h3 className="mt-10 text-lg font-semibold">How long you hesitated</h3>
        <dl className="mt-4 space-y-2">
          {cards.map((c, i) => (
            <div key={c.rank} className="grid grid-cols-[2.5rem_1fr_4.5rem] items-center gap-3">
              <dt className={`font-semibold ${c.red ? "text-[#c81e3a]" : ""}`}>{spoken(c)}</dt>
              <dd aria-hidden className="relative h-4 rounded-sm bg-black/[0.06]">
                <span className={`absolute inset-y-0 rounded-sm ${i === result.guess ? "bg-[#0f766e]" : "bg-[#0b1020]/40"}`} style={{ width: `${(Math.abs(result.delay[i]) / widest) * 50}%`, [result.delay[i] >= 0 ? "left" : "right"]: "50%" }} />
              </dd>
              <dd className="text-right text-sm tabular-nums text-[#4a4f5e]">{result.delay[i] > 0 ? "+" : ""}{result.delay[i]} ms</dd>
            </div>
          ))}
        </dl>
        <p className="mt-3 text-sm text-[#5b6070]">Compared with your average answer. Right is slower, left is faster.</p>
      </div>
    </div>
  );
}

export function Game() {
  const [phase, setPhase] = useState<Phase>({ name: "intro" });
  const [cards, setCards] = useState<Card[]>([]);
  const [record, setRecord] = useState<Record>({ caught: 0, rounds: 0 });

  const pick = () => {
    if (!record.rounds) {
      try {
        const saved = JSON.parse(localStorage.getItem(RECORD_KEY) ?? "null");
        if (Number.isInteger(saved?.caught) && Number.isInteger(saved?.rounds)) setRecord({ caught: saved.caught, rounds: saved.rounds });
      } catch { /* storage is blocked or damaged: start fresh */ }
    }
    setCards(deal(Math.random));
    setPhase({ name: "pick" });
    scrollTo({ top: 0 });
  };
  const finish = useCallback((answers: Answer[]) => {
    const scored = answers.filter((a) => a.block > 0), wrong = scored.filter((a) => !a.correct).length;
    const rushed = scored.filter((a) => a.ms < 200).length;
    setPhase(wrong > 9 || rushed > 9 ? { name: "unclear" } : { name: "verdict", answers });
    scrollTo({ top: 0 });
  }, []);
  const save = (caught: boolean) => {
    const next = { caught: record.caught + (caught ? 1 : 0), rounds: record.rounds + 1 };
    setRecord(next);
    try { localStorage.setItem(RECORD_KEY, JSON.stringify(next)); } catch { /* storage is blocked: the record lasts for this visit */ }
  };

  switch (phase.name) {
    case "pick":
      return (
        <div className="mx-auto max-w-2xl">
          <h2 className="text-3xl font-semibold tracking-tight md:text-4xl">Pick one in your head.</h2>
          <p className="mt-3 text-lg text-[#4a4f5e]">Don&apos;t click it. Say it to yourself three times, then hide it.</p>
          <div className="mt-8 grid grid-cols-3 gap-3 sm:grid-cols-6">{cards.map((c) => <Face key={c.rank} card={c} />)}</div>
          <div className="mt-8 border-t border-black/[0.08] pt-6 text-lg leading-relaxed">
            <p>Answer <strong className="font-semibold">no</strong> to every card, even yours. Answer <strong className="font-semibold">yes</strong> only to the Joker. Be as quick as you can.</p>
          </div>
          <button className={`${primary} mt-7`} onClick={() => { setPhase({ name: "test" }); scrollTo({ top: 0 }); }}>I have my card <LuArrowRight /></button>
        </div>
      );
    case "test":
      return <Test cards={cards} onDone={finish} />;
    case "unclear":
      return (
        <div className="mx-auto max-w-xl">
          <h2 className="text-3xl font-semibold tracking-tight">I couldn&apos;t read you.</h2>
          <p className="mt-3 text-lg text-[#4a4f5e]">There were too many slips or blind taps. Say no to every card and yes only to the Joker.</p>
          <button className={`${primary} mt-8`} onClick={pick}><LuRotateCcw /> Try again</button>
        </div>
      );
    case "verdict":
      return <Verdict cards={cards} answers={phase.answers} record={record} onRecord={save} again={pick} />;
    default:
      return (
        <div className="mx-auto max-w-3xl">
          <h1 className="text-[3.2rem] leading-none font-semibold tracking-tight md:text-[6rem]">Lie to me.</h1>
          <p className="mt-7 max-w-xl text-xl leading-relaxed text-[#4a4f5e] md:text-2xl">Think of a card and deny it. I&apos;ll try to find it from how long you take to say no.</p>
          <button className={`${primary} mt-9 text-lg`} onClick={pick}>Hide a card from me <LuArrowRight /></button>
          <p className="mt-4 text-[#4a4f5e]">Takes about a minute. No camera, no microphone, and nothing leaves your browser.</p>
          <section className="mt-16 max-w-2xl border-t border-black/[0.08] pt-8 leading-relaxed text-[#4a4f5e]">
            <h2 className="text-lg font-semibold text-[#0b1020]">Is this real?</h2>
            <p className="mt-3">
              It&apos;s based on a real method, the <a className="font-medium text-[#0f766e] underline underline-offset-4" href="https://pmc.ncbi.nlm.nih.gov/articles/PMC7531802" target="_blank" rel="noreferrer">Concealed Information Test</a>. Something you recognise tends to hold your attention for a moment, so denying it can take slightly longer.
            </p>
            <p className="mt-3">This version is a game. It will be wrong sometimes, and it can&apos;t tell whether anyone is lying about anything that matters.</p>
          </section>
        </div>
      );
  }
}
