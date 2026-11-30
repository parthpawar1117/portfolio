import type { Frame } from "@/components/live/LiveCanvas";

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const ease = (t: number) => {
  const x = clamp(t);
  return x * x * (3 - 2 * x);
};
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export function text(
  f: Frame,
  s: string,
  x: number,
  y: number,
  { size = 11, color = "#a7aebb", align = "left", weight = 400 }: { size?: number; color?: string; align?: CanvasTextAlign; weight?: number } = {},
) {
  f.ctx.font = f.mono(size, weight);
  f.ctx.fillStyle = color;
  f.ctx.textAlign = align;
  f.ctx.textBaseline = "alphabetic";
  f.ctx.fillText(s, x, y);
}

/** Small "simulated" tag in the top-right corner, so illustrative motion is never mistaken for data. */
export function simTag(f: Frame, label = "simulated") {
  text(f, label, f.w - 10, 16, { size: 10, color: "#677180", align: "right" });
}

export const pct = (v: number, d = 1) => `${v >= 0 ? "+" : "−"}${Math.abs(v * 100).toFixed(d)}%`;
