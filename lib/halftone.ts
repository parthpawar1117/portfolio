/* ============================================================================
   Halftone portrait sampler — the same technique as the previous portfolio's
   PixelatedCanvas: sample a 3×3 average at every cell centre of the duotone
   portrait, key out the paper, and drop a share of flat cells (gradient-based
   dropout) for texture. Additions for the dark page:
     · only paper connected to the image border is background, so highlights
       inside the face stay bright instead of becoming holes;
     · every sample is split into navy / orange / paper ink weights so it can
       be recoloured for the theme.
   ============================================================================ */

export const INKS = {
  navy: [21, 47, 94],
  orange: [231, 68, 27],
  paper: [244, 229, 198],
} as const;

export type HalftoneCell = {
  /** Position in the subject's bounding box, 0..1 (cell's top-left). */
  x: number;
  y: number;
  /** Ink weights, summing to 1. */
  n: number;
  o: number;
  p: number;
  /** Dropped by the texture dropout (not drawn). */
  drop: boolean;
};

export type Halftone = {
  cells: HalftoneCell[];
  cols: number;
  rows: number;
  aspect: number;
  /** Subject bounding box in source pixels. */
  bbox: { x: number; y: number; w: number; h: number };
};

/** Least-squares split of a colour into navy/orange/paper weights (sum 1, each ≥ 0). */
export function inkWeights(rgb: readonly number[]): [number, number, number] {
  const P = INKS.paper;
  const a = INKS.navy.map((v, i) => v - P[i]);
  const b = INKS.orange.map((v, i) => v - P[i]);
  const s = rgb.map((v, i) => v - P[i]);
  const dot = (u: number[], v: number[]) => u[0] * v[0] + u[1] * v[1] + u[2] * v[2];
  const aa = dot(a, a);
  const bb = dot(b, b);
  const ab = dot(a, b);
  const as = dot(a, s);
  const bs = dot(b, s);
  const det = aa * bb - ab * ab;
  let n = (as * bb - bs * ab) / det;
  let o = (bs * aa - as * ab) / det;
  n = Math.max(0, n);
  o = Math.max(0, o);
  const sum = n + o;
  if (sum > 1) {
    n /= sum;
    o /= sum;
  }
  return [n, o, 1 - n - o];
}

const hash2D = (ix: number, iy: number) => {
  const s = Math.sin(ix * 12.9898 + iy * 78.233) * 43758.5453123;
  return s - Math.floor(s);
};

export function sampleHalftone(data: Uint8ClampedArray, width: number, height: number, cols: number, dropout = 0.12): Halftone {
  const size = width / cols;
  const rows = Math.floor(height / size);
  const N = rows * cols;
  const lumAt = (x: number, y: number) => {
    const ix = Math.max(0, Math.min(width - 1, x));
    const iy = Math.max(0, Math.min(height - 1, y));
    const i = (iy * width + ix) * 4;
    return 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2];
  };

  const W = new Float32Array(N * 3);
  const paper = new Uint8Array(N);
  const drop = new Uint8Array(N);

  for (let row = 0; row < rows; row++) {
    const cy = Math.min(height - 1, Math.floor(row * size + size / 2));
    for (let col = 0; col < cols; col++) {
      const cx = Math.min(width - 1, Math.floor(col * size + size / 2));
      let r = 0;
      let g = 0;
      let b = 0;
      let k = 0;
      for (let oy = -1; oy <= 1; oy++) {
        for (let ox = -1; ox <= 1; ox++) {
          const sx = Math.max(0, Math.min(width - 1, cx + ox));
          const sy = Math.max(0, Math.min(height - 1, cy + oy));
          const i = (sy * width + sx) * 4;
          r += data[i];
          g += data[i + 1];
          b += data[i + 2];
          k++;
        }
      }
      r /= k;
      g /= k;
      b /= k;
      const idx = row * cols + col;
      const [wn, wo, wp] = inkWeights([r, g, b]);
      W[idx * 3] = wn;
      W[idx * 3 + 1] = wo;
      W[idx * 3 + 2] = wp;
      const mx = Math.max(r, g, b);
      const mn = Math.min(r, g, b);
      const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
      const sat = mx === 0 ? 0 : (mx - mn) / mx;
      paper[idx] = lum > 185 && sat < 0.45 ? 1 : 0;

      // gradient-based dropout, exactly like the previous portfolio
      const Lc = lumAt(cx, cy);
      const Lx1 = lumAt(cx - 1, cy);
      const Lx2 = lumAt(cx + 1, cy);
      const Ly1 = lumAt(cx, cy - 1);
      const Ly2 = lumAt(cx, cy + 1);
      const grad = Math.abs(Lx2 - Lx1) + Math.abs(Ly2 - Ly1) + Math.abs(Lc - (Lx1 + Lx2 + Ly1 + Ly2) / 4);
      const prob = (1 - Math.min(1, grad / 255)) * dropout;
      drop[idx] = hash2D(cx, cy) < prob ? 1 : 0;
    }
  }

  // Background = paper connected to the border, travelling only through
  // mostly-paper neighbourhoods so it can't leak between halftone dots.
  const ratio = new Float32Array(N);
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      let pc = 0;
      let tc = 0;
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          const r2 = row + dy;
          const c2 = col + dx;
          if (r2 < 0 || c2 < 0 || r2 >= rows || c2 >= cols) {
            pc++;
            tc++;
            continue;
          }
          pc += paper[r2 * cols + c2];
          tc++;
        }
      }
      ratio[row * cols + col] = pc / tc;
    }
  }
  const bg = new Uint8Array(N);
  const stack: number[] = [];
  const push = (c: number, r: number) => {
    if (c < 0 || r < 0 || c >= cols || r >= rows) return;
    const k = r * cols + c;
    if (bg[k] || !paper[k] || ratio[k] < 0.6) return;
    bg[k] = 1;
    stack.push(k);
  };
  for (let c = 0; c < cols; c++) {
    push(c, 0);
    push(c, rows - 1);
  }
  for (let r = 0; r < rows; r++) {
    push(0, r);
    push(cols - 1, r);
  }
  while (stack.length) {
    const k = stack.pop()!;
    const r = Math.floor(k / cols);
    const c = k % cols;
    push(c + 1, r);
    push(c - 1, r);
    push(c, r + 1);
    push(c, r - 1);
  }
  // absorb the paper fringe touching the background (one ring)
  const fringe: number[] = [];
  for (let k = 0; k < N; k++) {
    if (bg[k] || !paper[k]) continue;
    const r = Math.floor(k / cols);
    const c = k % cols;
    const nb = [
      [c + 1, r],
      [c - 1, r],
      [c, r + 1],
      [c, r - 1],
    ].some(([x, y]) => x >= 0 && y >= 0 && x < cols && y < rows && bg[y * cols + x]);
    if (nb) fringe.push(k);
  }
  for (const k of fringe) bg[k] = 1;

  let minC = Infinity;
  let maxC = -Infinity;
  let minR = Infinity;
  let maxR = -Infinity;
  for (let k = 0; k < N; k++) {
    if (bg[k]) continue;
    const r = Math.floor(k / cols);
    const c = k % cols;
    minC = Math.min(minC, c);
    maxC = Math.max(maxC, c);
    minR = Math.min(minR, r);
    maxR = Math.max(maxR, r);
  }
  if (minC === Infinity) return { cells: [], cols: 0, rows: 0, aspect: 1, bbox: { x: 0, y: 0, w: 0, h: 0 } };
  const spanC = maxC - minC + 1;
  const spanR = maxR - minR + 1;

  const cells: HalftoneCell[] = [];
  for (let k = 0; k < N; k++) {
    if (bg[k]) continue;
    const r = Math.floor(k / cols);
    const c = k % cols;
    cells.push({
      x: (c - minC) / spanC,
      y: (r - minR) / spanR,
      n: W[k * 3],
      o: W[k * 3 + 1],
      p: W[k * 3 + 2],
      drop: drop[k] === 1,
    });
  }

  return {
    cells,
    cols: spanC,
    rows: spanR,
    aspect: spanC / spanR,
    bbox: {
      x: Math.round(minC * size),
      y: Math.round(minR * size),
      w: Math.round(spanC * size),
      h: Math.round(spanR * size),
    },
  };
}
