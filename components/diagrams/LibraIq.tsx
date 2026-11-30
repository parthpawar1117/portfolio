"use client";

import LiveCanvas, { type DrawFn } from "@/components/live/LiveCanvas";
import { rng } from "@/lib/curve";
import { C } from "@/lib/palette";
import { clamp, simTag, text } from "./draw";

/* LibraIQ — book records stream in with their features, pass through the five
   compared classifiers, and land in High / Medium / Low demand bins. */

const MODELS = ["LogReg", "RandForest", "DecTree", "SVM", "KNN"];
const BINS = [
  { label: "HIGH", color: C.signal },
  { label: "MED", color: C.amber },
  { label: "LOW", color: C.blue },
];
const SUBJECTS = ["DSA", "ML", "DBMS", "OS", "Stats", "Econ", "HCI", "CN"];

const create = (): DrawFn => {
  const r = rng(11);
  type Book = { born: number; y: number; bin: number; subj: string; sem: number };
  const books: Book[] = [];
  const counts = [0, 0, 0];
  // Fixed demand mix for the stream: 30% High, 40% Medium, 30% Low.
  const PATTERN = [1, 0, 2, 1, 0, 1, 2, 1, 0, 2];
  let seq = 0;
  let next = 0;

  return (f) => {
    const { ctx, w, h, t } = f;
    simTag(f, "simulated records");
    const mx = w * 0.42;
    const binX = w * 0.74;
    const travel = 2.6;

    if (t >= next) {
      next = t + 0.35;
      books.push({
        born: t,
        y: 40 + r() * (h - 90),
        bin: PATTERN[seq++ % PATTERN.length],
        subj: SUBJECTS[Math.floor(r() * SUBJECTS.length)],
        sem: 1 + Math.floor(r() * 8),
      });
    }

    // model block
    const active = Math.floor(t / 1.2) % MODELS.length;
    const bh = (h - 70) / MODELS.length;
    MODELS.forEach((m, i) => {
      const y = 34 + i * bh;
      const on = i === active;
      ctx.strokeStyle = on ? C.cyan : C.line2;
      ctx.strokeRect(mx - 52, y, 104, bh - 6);
      text(f, m, mx, y + bh / 2 + 1, { size: 10, color: on ? C.cyan : C.mute, align: "center" });
    });
    text(f, "5 models compared", mx, h - 14, { size: 9, color: C.text2, align: "center" });
    text(f, "subject · semester · history · relevance", 12, 20, { size: 9, color: C.mute });

    // bins
    const binH = (h - 70) / 3;
    BINS.forEach((b, i) => {
      const y = 34 + i * binH;
      ctx.strokeStyle = b.color;
      ctx.strokeRect(binX, y, w - binX - 12, binH - 8);
      const total = counts[0] + counts[1] + counts[2] || 1;
      ctx.fillStyle = b.color;
      ctx.globalAlpha = 0.22;
      ctx.fillRect(binX, y, (w - binX - 12) * (counts[i] / total), binH - 8);
      ctx.globalAlpha = 1;
      text(f, b.label, binX + 8, y + 16, { size: 10, color: b.color, weight: 600 });
      text(f, String(counts[i]), w - 20, y + 16, { size: 11, color: C.text, align: "right" });
    });

    // books
    for (let i = books.length - 1; i >= 0; i--) {
      const b = books[i];
      const p = (t - b.born) / travel;
      if (p >= 1) {
        counts[b.bin]++;
        books.splice(i, 1);
        continue;
      }
      const ty = 34 + b.bin * binH + binH / 2 - 4;
      let x;
      let y;
      if (p < 0.45) {
        x = 12 + (p / 0.45) * (mx - 64);
        y = b.y;
      } else if (p < 0.6) {
        x = mx - 52 + ((p - 0.45) / 0.15) * 104;
        y = b.y + (h / 2 - b.y) * clamp((p - 0.45) / 0.15) * 0.3;
      } else {
        const q = (p - 0.6) / 0.4;
        x = mx + 52 + q * (binX - mx - 52);
        y = b.y + (ty - b.y) * q;
      }
      const col = p < 0.6 ? C.text2 : BINS[b.bin].color;
      ctx.fillStyle = col;
      ctx.fillRect(x - 3, y - 4, 6, 8);
      if (p < 0.4 && w > 520) text(f, `${b.subj}·S${b.sem}`, x + 6, y + 3, { size: 8, color: C.mute });
    }
  };
};

export default function LibraIq() {
  return (
    <LiveCanvas
      create={create}
      warm={6}
      label="Live diagram: library book records flow through five compared classifiers into high, medium and low demand bins."
      style={{ height: 260 }}
    />
  );
}
