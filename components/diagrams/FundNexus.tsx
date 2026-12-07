"use client";

import LiveCanvas, { type DrawFn } from "@/components/live/LiveCanvas";
import { rng } from "@/lib/curve";
import { C, rgba } from "@/lib/palette";
import { simTag, text } from "./draw";

/* FundNexus — 60+ startups on the left, 30+ investors on the right. The
   matcher keeps proposing intros: an edge lights up, a pulse travels from the
   startup to the investor, and both nodes stay "matched". Node counts are the
   real network size; the matching itself is simulated. */

const STARTUPS = 60;
const INVESTORS = 30;

const create = (): DrawFn => {
  const r = rng(60);
  type Intro = { s: number; i: number; born: number };
  const intros: Intro[] = [];
  const sHeat = new Float32Array(STARTUPS);
  const iHeat = new Float32Array(INVESTORS);
  const sMatched = new Uint8Array(STARTUPS);
  const iMatched = new Uint8Array(INVESTORS);
  let next = 0;
  let total = 0;

  return (f) => {
    const { ctx, w, h, t, dt } = f;
    simTag(f, "simulated matching · real network size");

    const top = 40;
    const bottom = h - 34;
    const lx = w * 0.16;
    const rx = w * 0.84;
    const sPos = (k: number) => {
      const col = k % 3;
      const row = Math.floor(k / 3);
      return [lx - col * 14, top + (row / (STARTUPS / 3 - 1)) * (bottom - top)];
    };
    const iPos = (k: number) => {
      const col = k % 2;
      const row = Math.floor(k / 2);
      return [rx + col * 16, top + (row / (INVESTORS / 2 - 1)) * (bottom - top)];
    };

    if (t >= next) {
      next = t + 0.28 + r() * 0.3;
      const s = Math.floor(r() * STARTUPS);
      const i = Math.floor(r() * INVESTORS);
      intros.push({ s, i, born: t });
      total++;
    }

    // edges + pulses
    for (let k = intros.length - 1; k >= 0; k--) {
      const it = intros[k];
      const age = t - it.born;
      if (age > 2.4) {
        intros.splice(k, 1);
        continue;
      }
      const [x1, y1] = sPos(it.s);
      const [x2, y2] = iPos(it.i);
      const mx = (x1 + x2) / 2;
      const a = Math.min(1, age * 3) * Math.max(0, 1 - (age - 1.4));
      ctx.strokeStyle = rgba(C.cyan, 0.35 * a);
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.bezierCurveTo(mx, y1, mx, y2, x2, y2);
      ctx.stroke();
      const q = Math.min(1, age / 1.1);
      if (q < 1) {
        // point on the bezier
        const u = 1 - q;
        const px = u * u * u * x1 + 3 * u * u * q * mx + 3 * u * q * q * mx + q * q * q * x2;
        const py = u * u * u * y1 + 3 * u * u * q * y1 + 3 * u * q * q * y2 + q * q * q * y2;
        ctx.fillStyle = C.signal;
        ctx.beginPath();
        ctx.arc(px, py, 3, 0, Math.PI * 2);
        ctx.fill();
      } else if (!sMatched[it.s] || !iMatched[it.i] || sHeat[it.s] < 0.5) {
        sHeat[it.s] = 1;
        iHeat[it.i] = 1;
        sMatched[it.s] = 1;
        iMatched[it.i] = 1;
      }
    }

    // nodes
    for (let k = 0; k < STARTUPS; k++) {
      sHeat[k] = Math.max(0, sHeat[k] - dt * 0.8);
      const [x, y] = sPos(k);
      ctx.fillStyle = sHeat[k] > 0 ? rgba(C.signal, 0.4 + sHeat[k] * 0.6) : sMatched[k] ? C.text2 : C.line2;
      ctx.fillRect(x - 3, y - 3, 6, 6);
    }
    for (let k = 0; k < INVESTORS; k++) {
      iHeat[k] = Math.max(0, iHeat[k] - dt * 0.8);
      const [x, y] = iPos(k);
      ctx.fillStyle = iHeat[k] > 0 ? rgba(C.cyan, 0.4 + iHeat[k] * 0.6) : iMatched[k] ? C.text2 : C.line2;
      ctx.beginPath();
      ctx.arc(x, y, 4, 0, Math.PI * 2);
      ctx.fill();
    }

    text(f, "60+ startups", lx - 14, 22, { size: 10, color: C.signal, align: "center" });
    text(f, "30+ investors", rx + 8, 22, { size: 10, color: C.cyan, align: "center" });
    const matchedS = sMatched.reduce((a, b) => a + b, 0);
    text(f, `intros proposed ${total}`, w / 2, h - 12, { size: 10, color: C.text, align: "center" });
    text(f, `startups reached ${matchedS}/${STARTUPS}`, w / 2, h - 26, { size: 9, color: C.mute, align: "center" });
  };
};

export default function FundNexus() {
  return (
    <LiveCanvas
      create={create}
      warm={4}
      label="Live diagram: 60 startups on the left and 30 investors on the right; intros light up as edges with a pulse travelling from startup to investor."
      style={{ height: 300 }}
    />
  );
}
