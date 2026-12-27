"use client";

import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { useEffect, useState, type ReactNode } from "react";
import { LuArrowRight, LuRotateCcw, LuShare2, LuUndo2 } from "react-icons/lu";
import { Back, CardPaint, Front } from "./cards";
import { LEVELS, judge, newRound, type Card, type Round } from "./liar";

type Phase = "pick" | "ask" | "sort" | "end";

const primary = "inline-flex items-center justify-center gap-2 rounded-lg bg-[#5eead4] px-6 py-3.5 font-semibold text-[#0b1020] transition-colors hover:bg-[#99f6e4]";
const secondary = "inline-flex items-center justify-center gap-2 rounded-lg border border-white/30 px-5 py-3.5 font-medium transition-colors hover:border-white/70";
const press = { whileTap: { scale: 0.96 } };
const spring = { type: "spring", stiffness: 260, damping: 24 } as const;
const settle = [0.22, 1, 0.36, 1] as const;
const times = (n: number) => ["never", "once", "twice", "three times"][n];

/** A playing card that turns over in 3D. Size comes from the parent. `shine` sends light across it once. */
function Flip({ card, up, delay = 0, from, shine }: { card: Card; up: boolean; delay?: number; from?: number; shine?: boolean }) {
  const side = "absolute inset-0 overflow-hidden rounded-[8%/6.7%] shadow-lg shadow-black/50 backface-hidden";
  return (
    <div role="img" aria-label={up ? card.name : "Face-down card"} className="aspect-[5/6] w-full">
      <motion.div
        initial={from === undefined ? false : { rotateY: from }}
        animate={{ rotateY: up ? 0 : 180 }}
        transition={{ duration: 0.45, delay, ease: settle }}
        style={{ transformStyle: "preserve-3d", transformPerspective: 700 }}
        className="relative h-full w-full"
      >
        <div aria-hidden className={side}>
          <Front card={card} />
          {shine && (
            <motion.div initial={{ x: "-160%" }} animate={{ x: "260%" }} transition={{ delay: 0.5, duration: 1.1, ease: "easeInOut" }} className="absolute -inset-y-1/4 left-0 w-1/2 rotate-12 bg-linear-to-r from-transparent via-white/60 to-transparent" />
          )}
        </div>
        <div aria-hidden className={side} style={{ transform: "rotateY(180deg)" }}><Back /></div>
      </motion.div>
    </div>
  );
}

/** Text that changes with each phase; the old line leaves before the new one arrives. */
function Line({ id, children }: { id: string; children: ReactNode }) {
  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div key={id} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.18 }}>
        {children}
      </motion.div>
    </AnimatePresence>
  );
}

/** Every answer in order. On the reveal, the lies light up one after another. */
function Answers({ answers, total, lies }: { answers: boolean[]; total: number; lies?: number[] }) {
  return (
    <ol className="flex flex-wrap justify-center gap-1 sm:gap-1.5" aria-label="Your answers">
      {Array.from({ length: total }, (_, q) => {
        const given = q < answers.length, order = lies?.indexOf(q) ?? -1, lie = order >= 0;
        return (
          <motion.li
            key={q}
            initial={false}
            animate={{
              backgroundColor: lie ? "#fb7185" : given ? "rgba(94,234,212,0.22)" : "rgba(255,255,255,0.08)",
              color: lie ? "#0b1020" : "#ffffff",
              scale: lie ? [1, 1.45, 1.12] : 1,
              rotate: lie ? [0, -9, 8, -4, 0] : 0,
            }}
            transition={{ duration: lie ? 0.55 : 0.2, delay: lie ? 0.7 + order * 0.6 : 0 }}
            className="grid h-8 min-w-9 place-items-center rounded-md px-1.5 text-sm font-medium"
          >
            {given ? (answers[q] ? "Yes" : "No") : <span className="text-white/60">{q + 1}</span>}
          </motion.li>
        );
      })}
    </ol>
  );
}

function Play({ level, onLevel }: { level: number; onLevel: (level: number) => void }) {
  const [round] = useState<Round>(() => newRound(level, Math.random));
  const [phase, setPhase] = useState<Phase>("pick");
  const [answers, setAnswers] = useState<boolean[]>([]);
  const [gone, setGone] = useState(0);
  const [denied, setDenied] = useState(false);
  const [copied, setCopied] = useState(false);

  const total = round.questions.length, last = level + 1 === LEVELS;
  const verdict = phase === "sort" || phase === "end" ? judge(round, answers) : null;
  const found = verdict && "card" in verdict ? verdict : null;
  const broke = denied || (phase === "end" && !found);
  const limit = round.lies === 1 ? "one lie" : `${["", "", "two", "three"][round.lies]} lies`;

  // remove the cards one by one, worst match first, until only the real one is left
  useEffect(() => {
    if (phase !== "sort") return;
    const finished = gone === round.cards.length - 1;
    const timer = setTimeout(() => (finished ? setPhase("end") : setGone(gone + 1)), finished ? 750 : gone === 0 ? 900 : 60 + gone * 14);
    return () => clearTimeout(timer);
  }, [phase, gone, round.cards.length]);

  const reply = (yes: boolean) => {
    // the buttons stay on screen while they fade out, so ignore taps after the last answer
    setAnswers((given) => (given.length < total ? [...given, yes] : given));
    if (answers.length + 1 === total) setPhase("sort");
  };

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

  const faceUp = (i: number) => (phase === "ask" ? round.questions[answers.length][i] : phase === "pick" || (phase === "sort" && !!found));
  const removed = found ? new Set(found.order.slice(0, gone)) : new Set<number>();

  if (broke)
    return (
      <motion.div className="mx-auto max-w-xl pt-10 text-center" animate={{ x: [0, -14, 12, -8, 6, 0] }} transition={{ duration: 0.5 }}>
        <h2 className="text-4xl font-semibold tracking-tight md:text-6xl">You broke the deal.</h2>
        <p className="mt-5 text-lg leading-relaxed text-white/75">
          {denied ? `With at most ${limit}, I can't get the card wrong. At least one more answer was false, even if by accident.` : `No card fits your answers with at most ${limit}. You gave me more than that.`}
        </p>
        <motion.button {...press} className={`${primary} mt-9`} onClick={() => onLevel(level)}><LuRotateCcw /> Play fair this time</motion.button>
      </motion.div>
    );

  if (phase === "end" && found) {
    const card = round.cards[found.card], after = 0.7 + found.lies.length * 0.6;
    return (
      <div className="mx-auto flex max-w-2xl flex-col items-center pt-4 text-center">
        <motion.div layoutId={`card-${found.card}`} transition={spring} className="w-44 md:w-60"><Flip card={card} up shine /></motion.div>
        <motion.h2 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25, duration: 0.4 }} className="mt-7 text-4xl font-semibold tracking-tight md:text-6xl">{card.name}.</motion.h2>
        <div className="mt-7"><Answers answers={answers} total={total} lies={found.lies} /></div>
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: after, duration: 0.35 }}>
          <p className="mt-6 text-2xl font-semibold">{found.lies.length ? `You lied ${times(found.lies.length)}.` : "You never lied. You could have."}</p>
          <ul className="mt-2 space-y-1 text-lg text-white/75">
            {found.lies.map((q) => <li key={q}>Question {q + 1}: you said {answers[q] ? "yes, but it was face down" : "no, but it was face up"}.</li>)}
          </ul>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <motion.button {...press} className={primary} onClick={() => onLevel(last ? 0 : level + 1)}>
              {last ? <><LuRotateCcw /> Start again</> : <>Let me lie {times(level + 2)} <LuArrowRight /></>}
            </motion.button>
            <motion.button {...press} className={secondary} onClick={share}><LuShare2 /> {copied ? "Link copied" : "Challenge a friend"}</motion.button>
          </div>
          <button className="mt-5 py-2 text-white/75 underline underline-offset-4 hover:text-white" onClick={() => setDenied(true)}>That&apos;s not my card</button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl text-center">
      <div className="grid min-h-28 content-end md:min-h-32" aria-live="polite">
        <Line id={phase}>
          <h2 className="text-3xl font-semibold tracking-tight md:text-5xl">
            {phase === "pick" ? "Pick one in your head." : phase === "ask" ? "Is your card face up?" : "It isn't this one..."}
          </h2>
          <p className="mt-2 text-white/75 md:text-lg">
            {phase === "pick" ? `Remember it. You'll get ${total} questions.` : phase === "ask" ? `Lies allowed: ${round.lies}` : "Watch the table."}
          </p>
        </Line>
      </div>

      <div className="mx-auto mt-5 grid max-w-[min(21rem,42svh)] grid-cols-4 gap-2 md:mt-7 md:max-w-none md:grid-cols-8 md:gap-3">
        {round.cards.map((card, i) => (
          <motion.div
            key={i}
            layoutId={`card-${i}`}
            initial={{ opacity: 0, y: -260, x: (3.5 - (i % 8)) * 50, rotate: (i % 2 ? 1 : -1) * 40 }}
            animate={removed.has(i) ? { opacity: 0, y: 70, x: 0, rotate: i % 2 ? 22 : -22, scale: 0.7 } : { opacity: 1, y: 0, x: 0, rotate: 0, scale: 1 }}
            transition={phase === "pick" ? { ...spring, delay: i * 0.045 } : { duration: 0.35, ease: settle }}
          >
            <Flip card={card} up={faceUp(i)} from={180} delay={phase === "pick" ? 0.5 + i * 0.045 : (i % 8) * 0.018} />
          </motion.div>
        ))}
      </div>

      <div className="mt-6 min-h-44 md:mt-9">
        <Line id={phase === "ask" ? "ask" : phase}>
          {phase === "pick" && (
            <>
              <p className="mx-auto max-w-lg text-lg leading-relaxed text-white/85">I&apos;ll turn some cards over and ask if yours is face up. You may lie <strong className="font-semibold text-[#5eead4]">{times(round.lies)}</strong>, whenever you like.</p>
              <motion.button {...press} className={`${primary} mt-6`} onClick={() => setPhase("ask")}>I have my card <LuArrowRight /></motion.button>
            </>
          )}
          {phase === "ask" && (
            <>
              <div className="mx-auto grid max-w-md grid-cols-2 gap-3">
                {[true, false].map((yes) => (
                  <motion.button key={String(yes)} {...press} onClick={() => reply(yes)} className="touch-manipulation rounded-xl bg-white py-4 text-2xl font-semibold text-[#0b1020] transition-colors hover:bg-[#ccfbf1]">{yes ? "Yes" : "No"}</motion.button>
                ))}
              </div>
              <div className="mt-5"><Answers answers={answers} total={total} /></div>
              <button onClick={() => setAnswers((given) => (given.length < total ? given.slice(0, -1) : given))} disabled={!answers.length} className="mx-auto mt-2 flex items-center gap-2 px-3 py-2 text-white/75 hover:text-white disabled:invisible"><LuUndo2 /> Undo</button>
            </>
          )}
        </Line>
      </div>
    </div>
  );
}

const FAN = newRound(0, () => 0.5).cards.filter((_, i) => [0, 5, 10, 15, 4].includes(i));

export function Game() {
  const [level, setLevel] = useState(0);
  const [game, setGame] = useState(0); // 0 is the intro; each new number deals a fresh table

  const start = (next: number) => {
    setLevel(next);
    setGame(game + 1);
    scrollTo({ top: 0 });
  };

  return (
    <MotionConfig reducedMotion="user">
      <CardPaint />
      {game > 0 ? (
        <Play key={game} level={level} onLevel={start} />
      ) : (
        <div className="mx-auto max-w-5xl">
          <div className="grid items-center gap-10 md:grid-cols-[1.1fr_0.9fr]">
            <div>
              <h1 className="text-[3.6rem] leading-none font-semibold tracking-tight md:text-[6.5rem]">Lie to me.</h1>
              <p className="mt-6 max-w-lg text-xl leading-relaxed text-white/80 md:text-2xl">Think of a card and answer 8 questions. You may lie once. I&apos;ll still find your card, and your lie.</p>
              <motion.button {...press} className={`${primary} mt-8 text-lg`} onClick={() => start(0)}>Try to fool me <LuArrowRight /></motion.button>
              <p className="mt-4 text-white/70">Takes about a minute.</p>
            </div>
            <div className="relative mx-auto h-60 w-full max-w-sm md:h-96" aria-hidden>
              {FAN.map((card, i) => (
                <motion.div
                  key={card.name}
                  initial={{ rotate: 0, x: "-50%", y: 30 }}
                  animate={{ rotate: (i - 2) * 15, x: "-50%", y: 0 }}
                  whileHover={{ y: -22 }}
                  transition={{ ...spring, delay: 0.15 + i * 0.05 }}
                  style={{ originY: 1.5, originX: 0.5 }}
                  className="absolute top-8 left-1/2 w-28 md:top-12 md:w-40"
                >
                  <Flip card={card} up={i !== 2} from={180} delay={0.55 + i * 0.12} />
                </motion.div>
              ))}
            </div>
          </div>
          <details className="mt-14 max-w-2xl border-t border-white/15 pt-6 leading-relaxed text-white/75">
            <summary className="cursor-pointer text-lg font-semibold text-white">How does it know? (spoiler)</summary>
            <p className="mt-3">
              No guessing. The questions are an error-correcting code. For any two cards, the honest answers differ on at least 4 of the 8 questions. One lie moves you a single step from the truth, so your real card is still the closest match, and the answer that doesn&apos;t fit is the lie.
            </p>
            <p className="mt-3">The same idea lets a QR code scan when part of it is scratched.</p>
          </details>
        </div>
      )}
    </MotionConfig>
  );
}
