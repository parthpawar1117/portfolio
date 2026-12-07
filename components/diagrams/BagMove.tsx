"use client";

import LiveCanvas, { type DrawFn } from "@/components/live/LiveCanvas";
import { C } from "@/lib/palette";
import { decompose } from "@/lib/sim";
import { clamp, ease, pct, simTag, text } from "./draw";

/* Why Did My Bag Move? — fetch evidence, then decompose a coin's 24h move
   into market (β×M), sector (S−M) and coin-specific residual. Inputs are
   illustrative; the decomposition is the project's real formula. */

const CASES = [
  { coin: "SOL", sectorName: "L1", c: -0.062, M: -0.03, S: -0.045, beta: 1.2 },
  { coin: "LINK", sectorName: "Oracles", c: 0.048, M: 0.012, S: 0.021, beta: 1.05 },
  { coin: "ARB", sectorName: "L2", c: -0.031, M: 0.008, S: -0.012, beta: 1.3 },
];
const CYCLE = 6.5;

const create = (): DrawFn => (f) => {
  const { ctx, w, h, t } = f;
  const idx = Math.floor(t / CYCLE) % CASES.length;
  const k = CASES[idx];
  const lt = t % CYCLE;
  const d = decompose({ coin: k.c, market: k.M, sector: k.S, beta: k.beta });
  simTag(f, "illustrative inputs");

  // --- evidence ledger -------------------------------------------------------
  const ledger = [
    { id: "E1", call: "GET /v1/global-metrics", out: `M = ${pct(k.M)}` },
    { id: "E2", call: `GET /v2/ohlcv ${k.coin} 30d`, out: `β = ${k.beta.toFixed(2)}` },
    { id: "E3", call: `GET /v1/category ${k.sectorName}`, out: `S = ${pct(k.S)}` },
    { id: "E4", call: `GET /v2/quotes ${k.coin}`, out: `C = ${pct(k.c)}` },
  ];
  const lx = 12;
  const narrow = w < 520;
  text(f, `portfolio · ${k.coin} · last 24h`, lx, 22, { size: 11, color: C.text });
  ledger.forEach((row, i) => {
    const a = clamp((lt - 0.2 - i * 0.35) / 0.3);
    if (a <= 0) return;
    ctx.globalAlpha = a;
    const y = 46 + i * 20;
    text(f, row.id, lx, y, { size: 10, color: C.signal, weight: 600 });
    if (!narrow) text(f, row.call, lx + 26, y, { size: 10, color: C.mute });
    text(f, row.out, narrow ? lx + 26 : lx + 210, y, { size: 10, color: C.text });
    ctx.globalAlpha = 1;
  });

  // --- waterfall -------------------------------------------------------------
  const top = narrow ? 140 : 40;
  const x0 = narrow ? 12 : Math.min(w * 0.52, 420);
  const x1 = w - 12;
  const zeroY = top + (h - top - 34) / 2;
  const scale = (h - top - 60) / 2 / 0.075;
  const grow = ease((lt - 1.7) / 1.4);
  ctx.strokeStyle = C.line2;
  ctx.beginPath();
  ctx.moveTo(x0, zeroY);
  ctx.lineTo(x1, zeroY);
  ctx.stroke();

  const bars = [
    { label: "market β×M", v: d.market, ev: "E1·E2", color: C.blue },
    { label: "sector S−M", v: d.sector, ev: "E1·E3", color: C.cyan },
    { label: "coin-specific", v: d.residual, ev: "E4", color: C.signal },
  ];
  const bw = (x1 - x0) / 4.4;
  let acc = 0;
  bars.forEach((b, i) => {
    const g = clamp(grow * 3 - i);
    const x = x0 + 10 + i * bw * 1.08;
    const from = zeroY - acc * scale;
    const to = zeroY - (acc + b.v * g) * scale;
    ctx.fillStyle = b.color;
    ctx.fillRect(x, Math.min(from, to), bw * 0.8, Math.max(1, Math.abs(to - from)));
    if (i < 2 && g >= 1) {
      ctx.strokeStyle = C.line2;
      ctx.setLineDash([2, 3]);
      ctx.beginPath();
      ctx.moveTo(x + bw * 0.8, to);
      ctx.lineTo(x + bw * 1.08, to);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    if (g > 0.95) {
      text(f, pct(b.v), x + bw * 0.4, Math.min(from, to) - 6, { size: 11, color: C.text, align: "center", weight: 600 });
      text(f, `[${b.ev}]`, x + bw * 0.4, Math.max(from, to) + 14, { size: 9, color: C.signal, align: "center" });
    }
    text(f, b.label, x + bw * 0.4, h - 10, { size: 9, color: C.mute, align: "center" });
    acc += b.v * g;
  });

  // total
  const tx = x0 + 10 + 3 * bw * 1.08;
  const total = grow >= 1;
  ctx.strokeStyle = total ? C.text : C.line2;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(tx, zeroY - acc * scale);
  ctx.lineTo(tx + bw * 0.8, zeroY - acc * scale);
  ctx.stroke();
  ctx.lineWidth = 1;
  text(f, "= total", tx + bw * 0.4, h - 10, { size: 9, color: C.mute, align: "center" });
  if (total) {
    text(f, pct(k.c), tx + bw * 0.4, zeroY - acc * scale + (k.c < 0 ? 18 : -8), { size: 12, color: C.text, align: "center", weight: 700 });
    text(f, "sums exactly ✓", x1, top - 4 > 30 ? top - 8 : 34, { size: 10, color: C.green, align: "right" });
  }
};

export default function BagMove() {
  return (
    <LiveCanvas
      create={create}
      label="Live diagram: API evidence is fetched, then a coin's 24 hour move is split into market, sector and coin-specific parts that add up exactly."
      style={{ height: 300 }}
    />
  );
}
