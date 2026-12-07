"use client";

import LiveCanvas, { type DrawFn } from "@/components/live/LiveCanvas";
import { rng } from "@/lib/curve";
import { C, rgba } from "@/lib/palette";
import { simTag, text } from "./draw";

/* EEG clustering — synthetic multichannel EEG scrolls past. Each 1 s window is
   reduced to two features (amplitude, spikiness) and dropped into feature
   space, where it joins its cluster; a decision-tree surrogate rule explains
   the split. Signals are synthetic; the pipeline mirrors the project. */

const CH = 4;
const SPAN = 6; // seconds visible
const WIN = 1;

const create = (): DrawFn => {
  const r = rng(7);
  const phase = Array.from({ length: CH }, () => r() * 6);
  const bursts: { start: number; end: number }[] = [];
  for (let s = 3; s < 4000; s += 5 + Math.floor(r() * 6)) bursts.push({ start: s, end: s + 1.4 + r() });
  const inBurst = (tt: number) => bursts.some((b) => tt >= b.start && tt <= b.end);
  const sample = (ch: number, tt: number) => {
    const env = 0.55 + 0.45 * Math.sin(tt * 0.37 + ch * 1.3) * Math.sin(tt * 0.11 + 1);
    const base = (Math.sin(tt * 10.2 * 2 * Math.PI * 0.1 + phase[ch]) * 0.35 + Math.sin(tt * 2 * Math.PI * 1.7 + phase[ch] * 2) * 0.2) * env;
    const noise = Math.sin(tt * 97 + ch * 13) * 0.08 + Math.sin(tt * 53 + ch) * 0.06;
    const spike = inBurst(tt) ? Math.max(0, Math.sin(tt * 2 * Math.PI * 3.1 + ch)) ** 8 * 1.6 : 0;
    return base + noise + spike;
  };
  const windows: { amp: number; spk: number; cls: 0 | 1; born: number }[] = [];
  let lastWin = 0;

  return (f) => {
    const { ctx, w, h, t } = f;
    simTag(f, "synthetic signal");
    const wide = w >= 560;
    const sw = wide ? w * 0.6 : w - 24;
    const x0 = 12;
    const laneH = (h - 50) / CH;

    // close a window every second: extract features, label by the surrogate rule
    if (t - lastWin >= WIN) {
      lastWin = t;
      let amp = 0;
      let spk = 0;
      for (let k = 0; k < 40; k++) {
        const tt = t - WIN + (k / 40) * WIN;
        for (let ch = 0; ch < CH; ch++) {
          const v = sample(ch, tt);
          amp = Math.max(amp, Math.abs(v));
          spk += Math.abs(v - sample(ch, tt - 0.01));
        }
      }
      spk /= 40 * CH;
      windows.push({ amp, spk, cls: amp > 0.95 ? 1 : 0, born: t });
      if (windows.length > 60) windows.shift();
    }

    // window shading for the visible span
    for (let s = Math.floor(t - SPAN); s <= t; s += WIN) {
      const xa = x0 + ((s - (t - SPAN)) / SPAN) * sw;
      if (inBurst(s + 0.5)) {
        ctx.fillStyle = rgba(C.signal, 0.1);
        ctx.fillRect(xa, 24, (WIN / SPAN) * sw, h - 50);
      }
      ctx.strokeStyle = C.line;
      ctx.beginPath();
      ctx.moveTo(xa, 24);
      ctx.lineTo(xa, h - 26);
      ctx.stroke();
    }

    for (let ch = 0; ch < CH; ch++) {
      const mid = 24 + laneH * (ch + 0.5);
      text(f, `C${ch + 1}`, x0, mid - laneH * 0.32, { size: 9, color: C.mute });
      ctx.strokeStyle = ch % 2 ? C.cyan : C.blue;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      const N = Math.floor(sw);
      for (let i = 0; i <= N; i++) {
        const tt = t - SPAN + (i / N) * SPAN;
        const y = mid - sample(ch, tt) * laneH * 0.34;
        if (i) ctx.lineTo(x0 + i, y);
        else ctx.moveTo(x0 + i, y);
      }
      ctx.stroke();
    }
    ctx.lineWidth = 1;
    text(f, "1 s windows → features → cluster", x0, h - 8, { size: 10, color: C.text2 });

    if (!wide) return;

    // --- feature space ----------------------------------------------------
    const fx = sw + 36;
    const fw = w - fx - 14;
    const fy = 30;
    const fh = h - 90;
    ctx.strokeStyle = C.line2;
    ctx.strokeRect(fx, fy, fw, fh);
    text(f, "amplitude →", fx + fw, fy + fh + 14, { size: 9, color: C.mute, align: "right" });
    text(f, "spikiness ↑", fx, fy - 6, { size: 9, color: C.mute });
    const ax = fx + (0.95 / 2.2) * fw;
    ctx.strokeStyle = C.amber;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(ax, fy);
    ctx.lineTo(ax, fy + fh);
    ctx.stroke();
    ctx.setLineDash([]);
    for (const win of windows) {
      const px = fx + Math.min(1, win.amp / 2.2) * fw;
      const py = fy + fh - Math.min(0.96, win.spk / 0.3) * fh;
      const age = Math.min(1, (t - win.born) * 3);
      ctx.fillStyle = win.cls ? C.signal : C.cyan;
      ctx.beginPath();
      ctx.arc(px, py, 2 + (1 - age) * 5, 0, Math.PI * 2);
      ctx.fill();
    }
    text(f, "surrogate rule:", fx, fy + fh + 34, { size: 9, color: C.mute });
    text(f, "if amp > θ → cluster B", fx, fy + fh + 48, { size: 10, color: C.amber });
  };
};

export default function Eeg() {
  return (
    <LiveCanvas
      create={create}
      warm={10}
      label="Live diagram: synthetic four-channel EEG scrolls by, each one-second window becomes a point in feature space and is assigned to a cluster explained by a decision-tree rule."
      style={{ height: 260 }}
    />
  );
}
