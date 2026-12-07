"use client";

import LiveCanvas, { type DrawFn } from "@/components/live/LiveCanvas";
import { C, rgba } from "@/lib/palette";
import { grade, postureIndex, SCANNERS } from "@/lib/sim";
import { clamp, ease, simTag, text } from "./draw";

/* CyberSentinel — a radar sweep runs the six scanners one by one against the
   project's three local test-bench targets; the weighted posture index and
   grade are computed live from whatever has been scanned so far. */

const TARGETS = [
  { name: "hardened.local", scores: { tls: 98, headers: 94, cookies: 92, cors: 100, email: 96, recon: 88 } },
  { name: "balanced.local", scores: { tls: 86, headers: 64, cookies: 72, cors: 80, email: 58, recon: 74 } },
  { name: "vulnerable.local", scores: { tls: 48, headers: 18, cookies: 30, cors: 22, email: 10, recon: 44 } },
] as const;
const SWEEP = 3.6;
const HOLD = 2.4;

const create = (): DrawFn => (f) => {
  const { ctx, w, h, t } = f;
  const cycle = SWEEP + HOLD;
  const target = TARGETS[Math.floor(t / cycle) % TARGETS.length];
  const lt = t % cycle;
  const sweep = clamp(lt / SWEEP);
  simTag(f, "local test bench");

  const wide = w >= 520;
  const cx = wide ? w * 0.34 : w / 2;
  const cy = h / 2 + 6;
  const R = Math.min(wide ? w * 0.26 : w * 0.36, h * 0.38);
  const n = SCANNERS.length;
  const angle = (i: number) => -Math.PI / 2 + (i / n) * Math.PI * 2;

  // rings + axes
  ctx.strokeStyle = C.line;
  for (let k = 1; k <= 4; k++) {
    ctx.beginPath();
    for (let i = 0; i <= n; i++) {
      const a = angle(i % n);
      const x = cx + Math.cos(a) * (R * k) / 4;
      const y = cy + Math.sin(a) * (R * k) / 4;
      if (i) ctx.lineTo(x, y);
      else ctx.moveTo(x, y);
    }
    ctx.stroke();
  }

  // live values: an axis is scanned once the sweep passes it
  const values = SCANNERS.map((s, i) => {
    const passed = clamp((sweep - i / n) * n * 1.2);
    return (target.scores[s.key] as number) * ease(passed);
  });

  SCANNERS.forEach((s, i) => {
    const a = angle(i);
    ctx.strokeStyle = C.line2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R);
    ctx.stroke();
    const lx = cx + Math.cos(a) * (R + 16);
    const ly = cy + Math.sin(a) * (R + 16) + 4;
    const done = values[i] > 0;
    text(f, s.label, lx, ly, { size: 10, color: done ? C.text : C.mute, align: Math.abs(Math.cos(a)) < 0.2 ? "center" : Math.cos(a) > 0 ? "left" : "right" });
  });

  // polygon — the live score averages only the scanners that have run so far
  const ran = SCANNERS.map((_, i) => sweep * n > i);
  const done = sweep >= 1;
  let ws = 0;
  let acc = 0;
  SCANNERS.forEach((s, i) => {
    if (!ran[i]) return;
    ws += s.weight;
    acc += values[i] * s.weight;
  });
  const score = done ? postureIndex(Object.fromEntries(SCANNERS.map((s) => [s.key, target.scores[s.key]]))) : ws ? Math.round(acc / ws) : 0;
  const col = score >= 80 ? C.green : score >= 60 ? C.amber : C.signal;
  ctx.fillStyle = rgba(col, 0.18);
  ctx.strokeStyle = col;
  ctx.lineWidth = 2;
  ctx.beginPath();
  values.forEach((v, i) => {
    const a = angle(i);
    const x = cx + Math.cos(a) * (R * v) / 100;
    const y = cy + Math.sin(a) * (R * v) / 100;
    if (i) ctx.lineTo(x, y);
    else ctx.moveTo(x, y);
  });
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.lineWidth = 1;

  // sweep beam
  if (sweep < 1) {
    const a = -Math.PI / 2 + sweep * Math.PI * 2;
    const g = ctx.createConicGradient ? ctx.createConicGradient(a - 0.6, cx, cy) : null;
    if (g) {
      g.addColorStop(0, rgba(C.cyan, 0));
      g.addColorStop(0.095, rgba(C.cyan, 0.28));
      g.addColorStop(0.1, rgba(C.cyan, 0));
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, R, a - 0.6, a);
      ctx.closePath();
      ctx.fill();
    }
    ctx.strokeStyle = C.cyan;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R);
    ctx.stroke();
  }

  // readout
  const rx = wide ? w * 0.68 : 12;
  const ry = wide ? 54 : 30;
  text(f, `target  ${target.name}`, rx, ry, { size: 10, color: C.text2 });
  if (!wide) return;
  text(f, "posture index", rx, ry + 30, { size: 10, color: C.mute });
  text(f, String(score), rx, ry + 76, { size: 46, color: col, weight: 700 });
  text(f, done ? `grade ${grade(score)}` : "partial", rx + 92, ry + 76, { size: 16, color: done ? col : C.mute, weight: 600 });
  text(f, sweep < 1 ? `scanning ${SCANNERS[Math.min(n - 1, Math.floor(sweep * n))].label}…` : "scan complete ✓", rx, ry + 104, {
    size: 10,
    color: sweep < 1 ? C.cyan : C.green,
  });
  text(f, "weights: TLS 25 · headers 20", rx, ry + 136, { size: 9, color: C.mute });
  text(f, "cookies/CORS/email 15 · recon 10", rx, ry + 150, { size: 9, color: C.mute });
};

export default function Sentinel() {
  return (
    <LiveCanvas
      create={create}
      label="Live diagram: a radar sweep runs six security scanners against three test targets and computes a weighted posture score and grade."
      style={{ height: 280 }}
    />
  );
}
