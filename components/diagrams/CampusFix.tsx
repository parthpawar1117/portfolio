"use client";

import LiveCanvas, { type DrawFn } from "@/components/live/LiveCanvas";
import { C } from "@/lib/palette";
import { clamp, ease, lerp, text } from "./draw";

/* CampusFix — the real research funnel: 18 candidate features are sorted with
   MoSCoW into Must / Should / Could / Won't, the 4 Musts become the MVP, then
   5 students tree-test the information architecture and all 5 succeed. */

const COLS = [
  { label: "MUST", n: 4, color: C.signal },
  { label: "SHOULD", n: 5, color: C.amber },
  { label: "COULD", n: 5, color: C.cyan },
  { label: "WON'T", n: 4, color: C.mute },
];
const CYCLE = 11;
// IA tree: root → 3 sections → leaves; the task target is leaf "status".
const TREE = {
  root: [0.5, 0.18],
  mids: [
    [0.22, 0.5],
    [0.5, 0.5],
    [0.78, 0.5],
  ],
  leaves: [
    [0.06, 0.84],
    [0.26, 0.84],
    [0.4, 0.84],
    [0.6, 0.84],
    [0.74, 0.84],
    [0.94, 0.84],
  ],
};
const MID_LABELS = ["raise", "track", "help"];
const LEAF_LABELS = ["form", "photo", "status", "history", "notify", "faq"];

const create = (): DrawFn => (f) => {
  const { ctx, w, h, t } = f;
  const lt = t % CYCLE;
  const wide = w >= 560;
  const leftW = wide ? w * 0.55 : w;

  // --- funnel: 18 cards → MoSCoW columns ----------------------------------
  const sort = ease((lt - 0.8) / 2.2);
  const colW = (leftW - 24) / 4;
  let k = 0;
  COLS.forEach((c, ci) => {
    const cx = 12 + ci * colW;
    text(f, c.label, cx + colW / 2, h - 14, { size: 10, color: c.color, align: "center", weight: 600 });
    for (let j = 0; j < c.n; j++) {
      const startX = 12 + (k % 9) * ((leftW - 24) / 9) + 4;
      const startY = 34 + Math.floor(k / 9) * 26;
      const endX = cx + colW / 2 - 16;
      const endY = h - 40 - j * 26;
      const x = lerp(startX, endX, sort);
      const y = lerp(startY, endY, sort);
      const mvp = ci === 0 && lt > 3.6;
      ctx.fillStyle = sort > 0.98 ? c.color : C.line2;
      ctx.globalAlpha = ci === 3 && lt > 3.6 ? 0.35 : 1;
      ctx.fillRect(x, y, 32, 20);
      if (mvp) {
        ctx.strokeStyle = C.text;
        ctx.strokeRect(x - 2, y - 2, 36, 24);
      }
      ctx.globalAlpha = 1;
      k++;
    }
  });
  text(f, lt < 3.6 ? "18 candidate features · MoSCoW + DFV" : "4 Musts → MVP ✓", 12, 20, {
    size: 10,
    color: lt < 3.6 ? C.text2 : C.green,
  });

  if (!wide) return;

  // --- tree test: 5 participants, all reach "status" ----------------------
  const tx = leftW + 20;
  const tw = w - tx - 12;
  const P = (p: number[]) => [tx + p[0] * tw, 30 + p[1] * (h - 70)];
  ctx.strokeStyle = C.line2;
  const [rx, ry] = P(TREE.root);
  TREE.mids.forEach((m, i) => {
    const [mx2, my] = P(m);
    ctx.beginPath();
    ctx.moveTo(rx, ry);
    ctx.lineTo(mx2, my);
    ctx.stroke();
    TREE.leaves.slice(i * 2, i * 2 + 2).forEach((l) => {
      const [lx, ly] = P(l);
      ctx.beginPath();
      ctx.moveTo(mx2, my);
      ctx.lineTo(lx, ly);
      ctx.stroke();
    });
  });
  const node = (p: number[], label: string, hot = false) => {
    const [x, y] = P(p);
    ctx.fillStyle = hot ? C.green : C.panel;
    ctx.strokeStyle = hot ? C.green : C.line2;
    ctx.beginPath();
    ctx.arc(x, y, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    text(f, label, x, y + 18, { size: 8, color: hot ? C.green : C.mute, align: "center" });
  };
  node(TREE.root, "home");
  TREE.mids.forEach((m, i) => node(m, MID_LABELS[i]));
  TREE.leaves.forEach((l, i) => node(l, LEAF_LABELS[i], i === 2 && lt > 9));

  // participants walk root → track → status, staggered
  let done = 0;
  for (let p = 0; p < 5; p++) {
    const q = clamp((lt - 4.2 - p * 0.9) / 1.6);
    if (q <= 0) continue;
    const a = P(TREE.root);
    const b = P(TREE.mids[1]);
    const c = P(TREE.leaves[2]);
    const x = q < 0.5 ? lerp(a[0], b[0], q * 2) : lerp(b[0], c[0], (q - 0.5) * 2);
    const y = q < 0.5 ? lerp(a[1], b[1], q * 2) : lerp(b[1], c[1], (q - 0.5) * 2);
    ctx.fillStyle = q >= 1 ? C.green : C.signal;
    ctx.beginPath();
    ctx.arc(x + (p - 2) * 3, y, 3, 0, Math.PI * 2);
    ctx.fill();
    if (q >= 1) done++;
  }
  text(f, "tree test · task: check complaint status", tx, 20, { size: 10, color: C.text2 });
  text(f, `${done}/5 found it first try`, tx + tw, h - 14, { size: 10, color: done === 5 ? C.green : C.text, align: "right" });
};

export default function CampusFix() {
  return (
    <LiveCanvas
      create={create}
      label="Live diagram: 18 candidate features are sorted with MoSCoW into four groups, the four Musts become the MVP, then five students tree-test the navigation and all five succeed."
      style={{ height: 260 }}
    />
  );
}
