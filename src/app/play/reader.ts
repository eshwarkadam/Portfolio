/** The digit reader behind "Fool the AI": 100 squares in, 32 hidden neurons, 10 digits out. Trained by train.py. */

export type Weights = [number[][], number[], number[][], number[]];

/** How sure the network is of each digit 0-9 for a grid of 0/1 squares. */
export function read([w1, b1, w2, b2]: Weights, cells: number[]): number[] {
  const hidden = b1.map((b, h) => Math.tanh(cells.reduce((sum, on, i) => (on ? sum + w1[i][h] : sum), b)));
  const out = b2.map((b, d) => hidden.reduce((sum, v, h) => sum + v * w2[h][d], b));
  const top = Math.max(...out), e = out.map((v) => Math.exp(v - top)), total = e.reduce((a, b) => a + b, 0);
  return e.map((v) => v / total);
}

export const best = (probs: number[]) => probs.indexOf(Math.max(...probs));

export const flip = (cells: number[], changed: number[]) => cells.map((c, i) => (changed.includes(i) ? 1 - c : c));
