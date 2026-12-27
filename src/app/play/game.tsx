"use client";

import { useState } from "react";
import { LuArrowRight, LuRotateCcw, LuShare2, LuUndo2 } from "react-icons/lu";
import { LEVELS, judge, newRound, type Card, type Round } from "./liar";

const primary = "inline-flex items-center justify-center gap-2 rounded-lg bg-[#0f766e] px-5 py-3 font-medium text-white transition hover:bg-[#115e59]";
const secondary = "inline-flex items-center justify-center gap-2 rounded-lg border border-black/15 bg-white px-5 py-3 font-medium transition hover:border-black/40";
const spoken = (c: Card) => `${c.rank}${c.suit}`;
const times = (n: number) => ["never", "once", "twice", "three times"][n];

function Face({ card, big }: { card: Card; big?: boolean }) {
  return (
    <div className={`grid place-items-center rounded-lg border border-black/15 bg-white font-semibold ${big ? "aspect-[5/7] w-44 text-6xl md:w-52 md:text-7xl" : "aspect-[5/6] w-full text-2xl md:text-3xl"} ${card.red ? "text-[#c81e3a]" : "text-[#0b1020]"}`}>
      <span className="text-center leading-tight">{card.rank}<br />{card.suit}</span>
    </div>
  );
}

function Ask({ round, onDone }: { round: Round; onDone: (answers: boolean[]) => void }) {
  const [answers, setAnswers] = useState<boolean[]>([]);
  const total = round.questions.length, shown = round.questions[answers.length];

  const reply = (yes: boolean) => {
    const next = [...answers, yes];
    if (next.length === total) onDone(next);
    else setAnswers(next);
  };

  return (
    <div className="mx-auto max-w-xl rounded-2xl bg-[#0b1020] p-5 text-white md:p-8">
      <div className="flex items-baseline justify-between gap-4 text-white/75">
        <p aria-live="polite">Question {answers.length + 1} of {total}</p>
        <p>Lies allowed: {round.lies}</p>
      </div>
      <h2 className="mt-5 text-center text-2xl font-semibold md:text-3xl">Is your card here?</h2>
      <div className="mt-6 grid grid-cols-4 gap-2.5 md:gap-3">
        {round.cards.map((c, i) => shown[i] && <Face key={spoken(c)} card={c} />)}
      </div>
      <div className="mt-7 grid grid-cols-2 gap-3">
        <button onClick={() => reply(true)} className="touch-manipulation rounded-xl bg-white py-4 text-2xl font-semibold text-[#0b1020] active:bg-white/80">Yes</button>
        <button onClick={() => reply(false)} className="touch-manipulation rounded-xl bg-white py-4 text-2xl font-semibold text-[#0b1020] active:bg-white/80">No</button>
      </div>
      <button onClick={() => setAnswers(answers.slice(0, -1))} disabled={!answers.length} className="mx-auto mt-4 flex items-center gap-2 px-3 py-2 text-white/75 hover:text-white disabled:invisible">
        <LuUndo2 /> Undo last answer
      </button>
    </div>
  );
}

function Verdict({ round, answers, level, onLevel }: { round: Round; answers: boolean[]; level: number; onLevel: (level: number) => void }) {
  const [open, setOpen] = useState(false);
  const [denied, setDenied] = useState(false);
  const [copied, setCopied] = useState(false);
  const verdict = judge(round, answers);
  const last = level + 1 === LEVELS;
  const limit = round.lies === 1 ? "one lie" : `${["", "", "two", "three"][round.lies]} lies`;

  const share = async () => {
    const text = `I lied to this page ${times(round.lies)} and it still found my card, and every lie. Try to beat it.`, url = `${location.origin}/play`;
    try {
      if (navigator.share) { await navigator.share({ text, url }); return; }
      await navigator.clipboard.writeText(`${text} ${url}`);
      setCopied(true);
    } catch {
      // the player closed the share sheet
    }
  };

  if ("cheated" in verdict || denied)
    return (
      <div className="mx-auto max-w-xl">
        <h2 className="text-3xl font-semibold tracking-tight md:text-5xl">You broke the deal.</h2>
        <p className="mt-4 text-lg leading-relaxed text-[#4a4f5e]">
          {denied ? `With at most ${limit}, I can't get the card wrong. At least one more answer was false, even if by accident.` : `No card fits your answers with at most ${limit}. You gave me more than that.`}
        </p>
        <button className={`${primary} mt-8`} onClick={() => onLevel(level)}><LuRotateCcw /> Play fair this time</button>
      </div>
    );

  if (!open)
    return (
      <div className="mx-auto max-w-xl py-10 text-center">
        <h2 className="text-3xl font-semibold tracking-tight md:text-5xl">I know your card.</h2>
        <p className="mt-4 text-lg text-[#4a4f5e]">I also know whether you lied, and exactly when.</p>
        <button className={`${primary} mt-8`} onClick={() => setOpen(true)}>Turn it over <LuArrowRight /></button>
      </div>
    );

  const card = round.cards[verdict.card];
  return (
    <div className="mx-auto grid max-w-3xl gap-10 md:grid-cols-[13rem_1fr] md:gap-14">
      <div className="mx-auto"><Face big card={card} /></div>
      <div>
        <h2 className="text-3xl font-semibold tracking-tight md:text-4xl">Your card is {spoken(card)}.</h2>
        <p className="mt-4 text-xl font-medium">{verdict.lies.length ? `You lied ${times(verdict.lies.length)}.` : "You never lied. You could have."}</p>
        <ul className="mt-3 space-y-2 text-lg text-[#4a4f5e]">
          {verdict.lies.map((q) => (
            <li key={q}>Question {q + 1}: you said {answers[q] ? "yes" : "no"}, but {spoken(card)} {answers[q] ? "wasn't there" : "was right there"}.</li>
          ))}
        </ul>
        <div className="mt-8 flex flex-wrap gap-3">
          <button className={primary} onClick={() => onLevel(last ? 0 : level + 1)}>
            {last ? <><LuRotateCcw /> Start again</> : <>Let me lie {times(level + 2)} <LuArrowRight /></>}
          </button>
          <button className={secondary} onClick={share}><LuShare2 /> {copied ? "Link copied" : "Challenge a friend"}</button>
        </div>
        <button className="mt-5 py-2 text-[#4a4f5e] underline underline-offset-4 hover:text-[#0b1020]" onClick={() => setDenied(true)}>That&apos;s not my card</button>
      </div>
    </div>
  );
}

export function Game() {
  const [level, setLevel] = useState(0);
  const [round, setRound] = useState<Round | null>(null);
  const [ready, setReady] = useState(false);
  const [answers, setAnswers] = useState<boolean[] | null>(null);

  const start = (next: number) => {
    setLevel(next);
    setRound(newRound(next, Math.random));
    setReady(false);
    setAnswers(null);
    scrollTo({ top: 0 });
  };

  if (round && answers) return <Verdict round={round} answers={answers} level={level} onLevel={start} />;
  if (round && ready) return <Ask round={round} onDone={(a) => { setAnswers(a); scrollTo({ top: 0 }); }} />;
  if (round)
    return (
      <div className="mx-auto max-w-2xl">
        <h2 className="text-3xl font-semibold tracking-tight md:text-4xl">Pick one in your head.</h2>
        <p className="mt-3 text-lg text-[#4a4f5e]">Don&apos;t click it. Just remember it.</p>
        <div className="mt-7 grid grid-cols-4 gap-2.5 sm:grid-cols-8">{round.cards.map((c) => <Face key={spoken(c)} card={c} />)}</div>
        <p className="mt-7 max-w-xl text-lg leading-relaxed">
          I&apos;ll show you some cards {round.questions.length} times and ask if yours is there. You may lie <strong className="font-semibold">{times(round.lies)}</strong>, whenever you like, or not at all.
        </p>
        <button className={`${primary} mt-7`} onClick={() => { setReady(true); scrollTo({ top: 0 }); }}>I have my card <LuArrowRight /></button>
      </div>
    );
  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-[3.2rem] leading-none font-semibold tracking-tight md:text-[6rem]">Lie to me.</h1>
      <p className="mt-7 max-w-xl text-xl leading-relaxed text-[#4a4f5e] md:text-2xl">Think of a card and answer 8 questions. You may lie once. I&apos;ll still find your card, and your lie.</p>
      <button className={`${primary} mt-9 text-lg`} onClick={() => start(0)}>Try to fool me <LuArrowRight /></button>
      <p className="mt-4 text-[#4a4f5e]">Takes about a minute. Then you can lie twice, and then three times.</p>
      <details className="mt-16 max-w-2xl border-t border-black/[0.08] pt-6 leading-relaxed text-[#4a4f5e]">
        <summary className="cursor-pointer text-lg font-semibold text-[#0b1020]">How does it know? (spoiler)</summary>
        <p className="mt-3">
          No guessing. The questions are an error-correcting code. For any two cards, the honest answers differ on at least 4 of the 8 questions. One lie moves you a single step from the truth, so your real card is still the closest match, and the answer that doesn&apos;t fit is the lie.
        </p>
        <p className="mt-3">The same idea lets a QR code scan when part of it is scratched.</p>
      </details>
    </div>
  );
}
