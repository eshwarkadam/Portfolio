import type { Card } from "./liar";

type Suit = "spades" | "hearts" | "clubs" | "diamonds";

// one gradient per suit, so suits stay easy to tell apart at phone size: light corner, body, deep corner
const COLOR: Record<Suit, [string, string, string]> = {
  spades: ["#8ea2ff", "#4f46e5", "#2a1a8a"],
  hearts: ["#ff9bb0", "#f0285a", "#9b0c4a"],
  clubs: ["#7ef0c0", "#0c9f74", "#045048"],
  diamonds: ["#ffd27a", "#f5780a", "#b3270b"],
};

const SHAPE: Record<Suit, string> = {
  hearts: "M12 21.5C5 15.5 2 11.8 2 8 2 5 4.4 2.8 7 2.8c2 0 3.9 1.1 5 3 1.1-1.9 3-3 5-3 2.6 0 5 2.2 5 5.2 0 3.8-3 7.5-10 13.5Z",
  diamonds: "M12 1.5C14 6 17 9.5 20.5 12 17 14.5 14 18 12 22.5 10 18 7 14.5 3.5 12 7 9.5 10 6 12 1.5Z",
  spades: "M12 1.8C14 6 21.2 10 21.2 14.8c0 2.9-2.2 4.6-4.5 4.6-1.6 0-2.9-.7-3.6-1.8.2 2.2 1 3.7 2.6 4.8H8.3c1.6-1.1 2.4-2.6 2.6-4.8-.7 1.1-2 1.8-3.6 1.8-2.3 0-4.5-1.7-4.5-4.6C2.8 10 10 6 12 1.8Z",
  clubs: "M12 2a4.7 4.7 0 0 1 3.6 7.7 4.7 4.7 0 1 1-2.4 7.9c.2 2 1 3.5 2.6 4.7H8.2c1.6-1.2 2.4-2.7 2.6-4.7a4.7 4.7 0 1 1-2.4-7.9A4.7 4.7 0 0 1 12 2Z",
};

/** How many outlines ring the big symbol: it makes each rank look different at a glance. */
const RINGS: Record<string, number> = { A: 0, K: 3, Q: 2, J: 1 };

export function Front({ card }: { card: Card }) {
  const suit = card.name.split(" ").pop() as Suit;
  const at = (x: number, y: number, size: number) => `translate(${x - size / 2} ${y - size / 2}) scale(${size / 24})`;
  return (
    <svg viewBox="0 0 100 120" className="h-full w-full">
      <rect width="100" height="120" fill={`url(#card-${suit})`} />
      <rect width="100" height="120" fill="url(#card-light)" />
      {/* the big symbol runs off the corner */}
      {Array.from({ length: RINGS[card.rank] }, (_, i) => (
        <path key={i} d={SHAPE[suit]} transform={at(64, 78, 84 + (i + 1) * 24)} fill="none" stroke="#fff" strokeOpacity={0.5 - i * 0.13} strokeWidth={0.45} />
      ))}
      <path d={SHAPE[suit]} transform={at(64, 78, 78)} fill="#fff" fillOpacity={card.rank === "A" ? 1 : 0.24} />
      <text x="9" y="37" fontSize="36" fontWeight="700" fill="#fff" letterSpacing="-1" style={{ fontFamily: "var(--nf-display), sans-serif" }}>{card.rank}</text>
      <path d={SHAPE[suit]} transform={at(card.rank === "A" ? 84 : 64, card.rank === "A" ? 18 : 78, card.rank === "A" ? 16 : 40)} fill="#fff" />
      <rect x="0.75" y="0.75" width="98.5" height="118.5" rx="7.5" fill="none" stroke="#fff" strokeOpacity="0.45" strokeWidth="1.5" />
    </svg>
  );
}

export function Back() {
  return (
    <svg viewBox="0 0 100 120" className="h-full w-full">
      <rect width="100" height="120" fill="#161d33" />
      {Array.from({ length: 7 }, (_, i) => (
        <circle key={i} cx="100" cy="120" r={22 + i * 19} fill="none" stroke="#a9b8ff" strokeOpacity={0.34 - i * 0.04} strokeWidth="1" />
      ))}
      <rect width="100" height="120" fill="url(#card-light)" opacity="0.5" />
      <rect x="0.75" y="0.75" width="98.5" height="118.5" rx="7.5" fill="none" stroke="#a9b8ff" strokeOpacity="0.4" strokeWidth="1.5" />
    </svg>
  );
}

/** Gradients shared by every card. Render once on the page. */
export function CardPaint() {
  return (
    <svg width="0" height="0" className="absolute" aria-hidden>
      <defs>
        {(Object.keys(COLOR) as Suit[]).map((suit) => (
          <radialGradient key={suit} id={`card-${suit}`} cx="0.05" cy="0" r="1.35">
            <stop offset="0" stopColor={COLOR[suit][0]} /><stop offset="0.45" stopColor={COLOR[suit][1]} /><stop offset="1" stopColor={COLOR[suit][2]} />
          </radialGradient>
        ))}
        <linearGradient id="card-light" x1="0" y1="0" x2="1" y2="0.8">
          <stop offset="0" stopColor="#fff" stopOpacity="0.22" /><stop offset="0.42" stopColor="#fff" stopOpacity="0.05" /><stop offset="0.425" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
      </defs>
    </svg>
  );
}
