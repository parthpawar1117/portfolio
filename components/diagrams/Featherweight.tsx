"use client";

import LiveCanvas, { type DrawFn } from "@/components/live/LiveCanvas";
import { rng } from "@/lib/curve";
import { C, rgba } from "@/lib/palette";
import { clamp, simTag, text } from "./draw";

/* Featherweight Locks — a messy CSV passes through column locks, each stage
   allowed to touch exactly one column. Junk rows are dropped first, then each
   lock repairs its column's dirty cells at the per-column rate from the real
   scored fight card (seed 101). Below: stock team vs this team per column. */

const COLS = [
  { key: "amount", yours: 83.3, stock: 88.9 },
  { key: "date", yours: 92.6, stock: 66.7 },
  { key: "vendor", yours: 88.9, stock: 22.2 },
  { key: "category", yours: 95.2, stock: 66.7 },
  { key: "note", yours: 71.4, stock: 71.4 },
];
const ROWS = 6;
const STAGE = 1.3;
const CYCLE = 1 + STAGE * (COLS.length + 1) + 2;

type Cell = { dirty: boolean; fixed: boolean };

const create = (): DrawFn => {
  const r = rng(101);
  let grid: Cell[][] = [];
  let junk = -1;
  let lastCycle = -1;
  let done = -1;

  return (f) => {
    const { ctx, w, h, t } = f;
    simTag(f, "simulated rows · real per-column rates");
    const cyc = Math.floor(t / CYCLE);
    if (cyc !== lastCycle) {
      lastCycle = cyc;
      done = -1;
      junk = 1 + Math.floor(r() * (ROWS - 1));
      grid = Array.from({ length: ROWS }, () => COLS.map(() => ({ dirty: r() < 0.45, fixed: false })));
    }
    const k = t % CYCLE;
    const stage = Math.floor((k - 1) / STAGE); // 0 = junk gate, 1..5 = column locks
    // apply each lock once, when the scan passes it
    while (done < Math.min(stage, COLS.length)) {
      done++;
      if (done >= 1) {
        const c = done - 1;
        for (let y = 0; y < ROWS; y++) {
          const cell = grid[y][c];
          if (y !== junk && cell.dirty && r() < COLS[c].yours / 100) cell.fixed = true;
        }
      }
    }

    const tx = 14;
    const ty = 30;
    const tw = Math.min(w * 0.55, 380);
    const cw = tw / COLS.length;
    const ch = 18;

    COLS.forEach((c, i) => {
      const active = stage === i + 1;
      text(f, c.key, tx + i * cw + cw / 2, ty - 6, { size: 9, color: active ? C.signal : C.mute, align: "center", weight: active ? 700 : 400 });
    });
    for (let y = 0; y < ROWS; y++) {
      const isJunk = y === junk;
      const dropped = isJunk && stage >= 0;
      for (let i = 0; i < COLS.length; i++) {
        const cell = grid[y]?.[i];
        if (!cell) continue;
        let color = rgba(C.text2, 0.1);
        if (isJunk) color = rgba(C.mute, dropped ? 0.08 : 0.35);
        else if (cell.fixed) color = rgba(C.green, 0.55);
        else if (cell.dirty) color = rgba(C.signal, done > i ? 0.6 : 0.4);
        ctx.fillStyle = color;
        ctx.fillRect(tx + i * cw + 1, ty + y * ch + 1, cw - 2, ch - 2);
      }
      if (isJunk) {
        text(f, dropped ? "junk row → dropped" : "----,----,----", tx + tw / 2, ty + y * ch + 13, { size: 9, color: C.mute, align: "center" });
      }
    }
    // the lock scanning its column
    if (stage >= 1 && stage <= COLS.length) {
      const x = tx + (stage - 1) * cw;
      const p = clamp(((k - 1) % STAGE) / STAGE);
      ctx.strokeStyle = C.signal;
      ctx.lineWidth = 2;
      ctx.strokeRect(x, ty, cw, ROWS * ch);
      ctx.lineWidth = 1;
      ctx.fillStyle = rgba(C.signal, 0.25);
      ctx.fillRect(x, ty + p * ROWS * ch - 1, cw, 2);
    }
    const stageName = stage < 0 ? "loading messy CSV" : stage === 0 ? "gate: empty id → junk" : stage <= COLS.length ? `lock: ${COLS[stage - 1].key} only` : "done";
    text(f, `stage · ${stageName}`, tx, ty + ROWS * ch + 16, { size: 10, color: C.text2 });

    // per-column repair rate: stock vs this team (real card)
    const bx = tx + tw + 28;
    const bw = w - bx - 40;
    const by = ty + 6;
    text(f, "repair rate per column", bx, by, { size: 9, color: C.mute });
    COLS.forEach((c, i) => {
      const y = by + 8 + i * 24;
      text(f, c.key, bx, y + 12, { size: 9, color: C.text2 });
      const bx2 = bx + 58;
      const len = bw - 58;
      ctx.fillStyle = rgba(C.text2, 0.35);
      ctx.fillRect(bx2, y + 2, (len * c.stock) / 100, 7);
      ctx.fillStyle = C.green;
      ctx.fillRect(bx2, y + 11, (len * c.yours) / 100, 7);
      text(f, `${c.yours.toFixed(1)}`, bx2 + (len * c.yours) / 100 + 4, y + 18, { size: 9, color: C.text });
    });
    text(f, "stock (3b)", bx, by + 8 + COLS.length * 24 + 8, { size: 9, color: C.mute });
    text(f, "this team (1.5b)", bx + 70, by + 8 + COLS.length * 24 + 8, { size: 9, color: C.green });

    text(f, "net repair 86.6% vs stock 59.8% · half the model weight (0.99 GB vs 1.93 GB)", tx, h - 12, { size: 10, color: C.text, weight: 700 });
  };
};

export default function Featherweight() {
  return (
    <LiveCanvas
      create={create}
      warm={2}
      label="Live diagram of the featherweight-locks team: a messy spreadsheet passes a junk gate and then one lock per column, amount, date, vendor, category and note, each repairing only its own column. Beside it, the real per-column repair rates of this team against the stock team. Net repair 86.6 percent against 59.8 percent with half the model weight."
      style={{ height: 240 }}
    />
  );
}
