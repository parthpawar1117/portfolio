/* A believable training-loss curve: exponential decay plus noise that shrinks
   as "training" converges. Seeded so server and client render the same path. */

export function rng(seed: number) {
  // mulberry32: tiny, fast, deterministic PRNG.
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function lossCurve(n: number, seed: number): number[] {
  const r = rng(seed);
  return Array.from({ length: n }, (_, i) => {
    const t = n === 1 ? 0 : i / (n - 1);
    const base = 0.9 * Math.exp(-4.2 * t) + 0.06;
    const noise = (r() - 0.5) * (0.12 * (1 - t) + 0.02);
    return Math.min(1, Math.max(0.01, base + noise));
  });
}

/** SVG polyline: x spans the width, loss 1 at the top and 0 at the bottom. */
export function toPath(values: readonly number[], w: number, h: number): string {
  if (values.length === 0) return "";
  const last = Math.max(1, values.length - 1);
  return values
    .map((v, i) => `${i === 0 ? "M" : "L"}${((i / last) * w).toFixed(1)},${((1 - v) * h).toFixed(1)}`)
    .join(" ");
}
