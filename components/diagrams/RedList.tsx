"use client";

import LiveCanvas, { type DrawFn } from "@/components/live/LiveCanvas";
import { C, rgba } from "@/lib/palette";
import { ease, simTag, text } from "./draw";

/* Crypto Red List — the model's calibration on the years it never saw
   (Nov 2022 – Nov 2025). For each IUCN category: what it predicted vs how
   many coins actually vanished within 12 months. Real backtest numbers from
   the repo README; the bars grow in, hold, and replay. */

const ROWS = [
  { cat: "LC", name: "Least Concern", coins: 4896, pred: 2.7, real: 2.2, color: C.green },
  { cat: "NT", name: "Near Threatened", coins: 292, pred: 7.6, real: 5.1, color: C.amber },
  { cat: "VU", name: "Vulnerable", coins: 250, pred: 16.0, real: 23.6, color: C.amber },
  { cat: "EN", name: "Endangered", coins: 78, pred: 27.8, real: 47.4, color: C.signal },
  { cat: "CR", name: "Critically Endangered", coins: 10, pred: 41.8, real: 70.0, color: "#ff2d55" },
];
const CYCLE = 10;
const MAX = 80; // % at the right edge of the axis

const create = (): DrawFn => (f) => {
  const { ctx, w, h, t } = f;
  simTag(f, "real backtest · test years 2022–25");
  const k = t % CYCLE;
  const fade = k > CYCLE - 0.8 ? (CYCLE - k) / 0.8 : 1;

  const left = 150;
  const right = w - 70;
  const top = 34;
  const rowH = (h - top - 46) / ROWS.length;
  const x = (v: number) => left + ((right - left) * v) / MAX;

  // axis grid
  for (const g of [0, 20, 40, 60, 80]) {
    ctx.strokeStyle = C.line;
    ctx.beginPath();
    ctx.moveTo(x(g), top - 6);
    ctx.lineTo(x(g), top + rowH * ROWS.length);
    ctx.stroke();
    text(f, `${g}%`, x(g), top + rowH * ROWS.length + 14, { size: 9, color: C.mute, align: "center" });
  }

  ctx.globalAlpha = fade;
  ROWS.forEach((r, i) => {
    const y = top + i * rowH;
    const p = ease((k - 0.3 - i * 0.35) / 1.4);
    text(f, r.cat, 12, y + rowH * 0.5 + 4, { size: 12, color: r.color, weight: 700 });
    text(f, r.name, 38, y + rowH * 0.5 - 2, { size: 9, color: C.text2 });
    text(f, `${r.coins.toLocaleString("en-US")} coins`, 38, y + rowH * 0.5 + 10, { size: 9, color: C.mute });

    // predicted: outlined bar
    ctx.strokeStyle = rgba(C.text2, 0.8);
    ctx.setLineDash([3, 3]);
    ctx.strokeRect(left, y + rowH * 0.18, (x(r.pred) - left) * p, rowH * 0.28);
    ctx.setLineDash([]);
    // actually vanished: filled bar
    ctx.fillStyle = r.color;
    ctx.fillRect(left, y + rowH * 0.52, (x(r.real) - left) * p, rowH * 0.28);
    if (p > 0.98) {
      text(f, `${r.real.toFixed(1)}%`, x(r.real) + 6, y + rowH * 0.52 + rowH * 0.24, { size: 10, color: C.text, weight: 700 });
      text(f, `${r.pred.toFixed(1)}%`, x(r.pred) + 6, y + rowH * 0.18 + rowH * 0.24, { size: 9, color: C.mute });
    }
  });
  ctx.globalAlpha = 1;

  // legend + headline
  const ly = h - 12;
  ctx.strokeStyle = C.text2;
  ctx.setLineDash([3, 3]);
  ctx.strokeRect(12, ly - 8, 14, 7);
  ctx.setLineDash([]);
  text(f, "predicted", 32, ly, { size: 9, color: C.mute });
  ctx.fillStyle = C.signal;
  ctx.fillRect(100, ly - 8, 14, 7);
  text(f, "actually vanished in 12 months", 120, ly, { size: 9, color: C.mute });
  text(f, "AUC 0.748 · rank alone 0.581", w - 12, ly, { size: 10, color: C.text, align: "right", weight: 700 });
};

export default function RedList() {
  return (
    <LiveCanvas
      create={create}
      warm={4}
      label="Live chart of the Crypto Red List backtest on unseen years: for each IUCN category, the predicted chance of a coin vanishing within 12 months against the share that actually vanished. Least Concern 2.7 versus 2.2 percent, Near Threatened 7.6 versus 5.1, Vulnerable 16.0 versus 23.6, Endangered 27.8 versus 47.4, Critically Endangered 41.8 versus 70.0. Out-of-sample AUC 0.748."
      style={{ height: 250 }}
    />
  );
}
