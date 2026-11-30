"use client";

import LiveCanvas, { type DrawFn } from "@/components/live/LiveCanvas";
import { rng } from "@/lib/curve";
import { C, rgba } from "@/lib/palette";
import { simTag, text } from "./draw";

/* AdvanceMask — dusty air is pulled in by a brushless fan; each particle is
   captured by the filter with the mask's reported protection probability
   (76.42%). The live capture rate converges on that figure. */

const P_CAPTURE = 0.7642;

const create = (): DrawFn => {
  const r = rng(2020);
  type P = { x: number; y: number; vx: number; vy: number; caught: boolean; fade: number; decided: boolean };
  const ps: P[] = [];
  let caught = 0;
  let total = 0;
  let spin = 0;

  return (f) => {
    const { ctx, w, h, dt } = f;
    simTag(f, "Monte Carlo at reported rate");
    const fx = w * 0.5;
    const cy = h / 2;
    spin += dt * 14;

    for (let i = 0; i < 3; i++) {
      if (r() < dt * 22) ps.push({ x: -4, y: 30 + r() * (h - 60), vx: 60 + r() * 50, vy: 0, caught: false, fade: 1, decided: false });
    }

    // filter housing
    ctx.fillStyle = rgba(C.signal, 0.08);
    ctx.fillRect(fx - 16, 24, 32, h - 48);
    ctx.strokeStyle = C.signal;
    ctx.strokeRect(fx - 16, 24, 32, h - 48);
    for (let y = 30; y < h - 28; y += 8) {
      ctx.strokeStyle = rgba(C.signal, 0.35);
      ctx.beginPath();
      ctx.moveTo(fx - 16, y);
      ctx.lineTo(fx + 16, y + 6);
      ctx.stroke();
    }
    // fan
    ctx.save();
    ctx.translate(fx + 54, cy);
    ctx.strokeStyle = C.line2;
    ctx.beginPath();
    ctx.arc(0, 0, 26, 0, Math.PI * 2);
    ctx.stroke();
    ctx.rotate(spin);
    ctx.fillStyle = C.text2;
    for (let b = 0; b < 5; b++) {
      ctx.rotate((Math.PI * 2) / 5);
      ctx.beginPath();
      ctx.ellipse(12, 0, 11, 4, 0.4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    text(f, "brushless fan", fx + 54, cy + 44, { size: 9, color: C.mute, align: "center" });
    text(f, "filter", fx, 18, { size: 9, color: C.signal, align: "center" });

    for (let i = ps.length - 1; i >= 0; i--) {
      const p = ps[i];
      // drawn toward the intake
      p.vy += (cy - p.y) * dt * 0.6;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (!p.decided && p.x > fx - 16) {
        p.decided = true;
        total++;
        if (r() < P_CAPTURE) {
          p.caught = true;
          caught++;
        }
      }
      if (p.caught) {
        p.x = Math.min(p.x, fx - 10 + r() * 8);
        p.vx *= 0.8;
        p.fade -= dt * 0.6;
      }
      if (p.fade <= 0 || p.x > w + 4) {
        ps.splice(i, 1);
        continue;
      }
      ctx.globalAlpha = Math.max(0, p.fade);
      ctx.fillStyle = p.caught ? C.signal : p.decided ? C.cyan : C.text2;
      ctx.fillRect(p.x - 1.5, p.y - 1.5, 3, 3);
    }
    ctx.globalAlpha = 1;

    const rate = total ? caught / total : 0;
    text(f, "captured", 12, h - 30, { size: 9, color: C.mute });
    text(f, `${(rate * 100).toFixed(2)}%`, 12, h - 10, { size: 16, color: C.signal, weight: 700 });
    text(f, `${caught}/${total} particles`, 100, h - 12, { size: 9, color: C.mute });
    text(f, "reported: 76.42%", w - 12, h - 12, { size: 10, color: C.text, align: "right" });
  };
};

export default function Mask() {
  return (
    <LiveCanvas
      create={create}
      warm={5}
      label="Live diagram: particles are drawn into the mask's filter by a fan; each is captured with the reported 76.42 percent probability and the running capture rate converges to it."
      style={{ height: 240 }}
    />
  );
}
