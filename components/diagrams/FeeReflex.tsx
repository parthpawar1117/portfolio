"use client";

import LiveCanvas, { type DrawFn } from "@/components/live/LiveCanvas";
import { rng } from "@/lib/curve";
import { C, rgba } from "@/lib/palette";
import { reflexFee } from "@/lib/sim";
import { simTag, text } from "./draw";

/* FeeReflex — a lead pool (Base) moves; the hooked pool (Unichain) only learns
   the true price when the reactive callback lands ~2 s later. While the price
   is stale, the hook charges arbitrage swaps the real FeeReflex fee. */

const WINDOW = 12; // seconds of history on screen
const DELAY = 2; // callback latency

const create = (): DrawFn => {
  const r = rng(42);
  let lead = 100;
  let pool = 100;
  let target = 100;
  let since = 0;
  let pending: { at: number; price: number } | null = null;
  const hist: { t: number; lead: number; pool: number; fee: number }[] = [];
  let control = 0;
  let hooked = 0;
  let swaps = 0;
  let callbacks = 0;
  let flash = 0;

  return (f) => {
    const { ctx, w, h, t, dt } = f;
    simTag(f);

    // --- simulate -----------------------------------------------------------
    since += dt;
    if (since > 2.6 + r() * 1.4) {
      since = 0;
      target = lead * (1 + (r() - 0.5) * 0.05); // a move on the lead venue
    }
    lead += (target - lead) * Math.min(1, dt * 3) + (r() - 0.5) * 0.04;
    if (!pending && Math.abs(lead - pool) / pool > 0.004) pending = { at: t + DELAY, price: lead };
    if (pending && t >= pending.at) {
      pool = pending.price; // callback delivered: hook learns the true price
      pending = null;
      callbacks++;
      flash = 1;
    }
    const gap = Math.abs(lead - pool) / pool;
    const fee = reflexFee(gap);
    if (gap > 0.003 && r() < dt * 4) {
      // an arbitrage swap against the stale pool
      swaps++;
      control += gap - 0.003; // plain pool: LP pays the whole edge above the 0.30% fee
      hooked += Math.max(0, gap - fee); // hooked pool: only what the dynamic fee doesn't capture
    }
    hist.push({ t, lead, pool, fee });
    while (hist.length && hist[0].t < t - WINDOW) hist.shift();
    flash = Math.max(0, flash - dt * 1.5);

    // --- chart --------------------------------------------------------------
    const gx = w < 560 ? w - 20 : w * 0.66;
    const top = 30;
    const bottom = h - 34;
    let lo = Infinity;
    let hi = -Infinity;
    for (const p of hist) {
      lo = Math.min(lo, p.lead, p.pool);
      hi = Math.max(hi, p.lead, p.pool);
    }
    const pad = Math.max(0.5, (hi - lo) * 0.25);
    lo -= pad;
    hi += pad;
    const X = (tt: number) => 12 + ((tt - (t - WINDOW)) / WINDOW) * (gx - 24);
    const Y = (v: number) => bottom - ((v - lo) / (hi - lo)) * (bottom - top);

    // gap shading
    ctx.fillStyle = rgba(C.signal, 0.12);
    ctx.beginPath();
    hist.forEach((p, i) => (i ? ctx.lineTo(X(p.t), Y(p.lead)) : ctx.moveTo(X(p.t), Y(p.lead))));
    for (let i = hist.length - 1; i >= 0; i--) ctx.lineTo(X(hist[i].t), Y(hist[i].pool));
    ctx.closePath();
    ctx.fill();

    const line = (key: "lead" | "pool", color: string, step: boolean) => {
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      ctx.beginPath();
      hist.forEach((p, i) => {
        const x = X(p.t);
        const y = Y(p[key]);
        if (!i) ctx.moveTo(x, y);
        else if (step) {
          ctx.lineTo(x, Y(hist[i - 1][key]));
          ctx.lineTo(x, y);
        } else ctx.lineTo(x, y);
      });
      ctx.stroke();
      ctx.lineWidth = 1;
    };
    line("lead", C.cyan, false);
    line("pool", C.signal, true);
    text(f, "Base · lead pool", 12, 18, { size: 10, color: C.cyan });
    text(f, "Unichain · hooked pool", 130, 18, { size: 10, color: C.signal });
    if (pending) text(f, `callback in ${(pending.at - t).toFixed(1)}s`, 12, h - 12, { size: 10, color: C.amber });
    else text(f, "price fresh", 12, h - 12, { size: 10, color: C.green });
    if (flash > 0) {
      ctx.fillStyle = rgba(C.green, flash * 0.5);
      ctx.beginPath();
      ctx.arc(X(t), Y(pool), 10 * (1.4 - flash), 0, Math.PI * 2);
      ctx.fill();
    }

    if (w < 560) return;

    // --- fee gauge + ledger -------------------------------------------------
    const px = gx + 20;
    const gw = w - px - 14;
    text(f, "dynamic fee", px, 46, { size: 10, color: C.mute });
    text(f, `${(fee * 100).toFixed(2)}%`, px, 74, { size: 24, color: fee > 0.0031 ? C.signal : C.text, weight: 700 });
    ctx.fillStyle = C.line;
    ctx.fillRect(px, 86, gw, 8);
    ctx.fillStyle = C.signal;
    ctx.fillRect(px, 86, gw * Math.min(1, fee / 0.05), 8);
    text(f, "0.30% base", px, 108, { size: 9, color: C.mute });
    text(f, "5% cap", px + gw, 108, { size: 9, color: C.mute, align: "right" });
    text(f, "fee = base + 60% × (gap − base)", px, 130, { size: 9, color: C.text2 });

    const saved = control > 0 ? 1 - hooked / control : 0;
    const rows = [
      ["arb swaps", String(swaps)],
      ["callbacks", String(callbacks)],
      ["LP loss vs plain", control > 0 ? `−${Math.round(saved * 100)}%` : "—"],
    ];
    rows.forEach(([k2, v], i) => {
      const y = 160 + i * 22;
      text(f, k2, px, y, { size: 10, color: C.mute });
      text(f, v, px + gw, y, { size: 11, color: i === 2 ? C.green : C.text, align: "right", weight: 600 });
    });
  };
};

export default function FeeReflex() {
  return (
    <LiveCanvas
      create={create}
      warm={12}
      label="Live diagram: a lead pool price moves, the hooked pool lags until a cross-chain callback lands, and the FeeReflex hook raises the fee in proportion to the price gap."
      style={{ height: 260 }}
    />
  );
}
