"use client";

import LiveCanvas, { type DrawFn } from "@/components/live/LiveCanvas";
import { rng } from "@/lib/curve";
import { C, rgba } from "@/lib/palette";
import { simTag, text } from "./draw";

/* WardPulse — one simulated hour of the slow-deterioration bed from the
   WardPulse demo ward (HR 82 → 126 over 40 min from t = 60 s, its real
   scenario). A naive monitor alarms when HR crosses 110 (t = 1,588 s);
   WardPulse's trend detector warned 1,109 s earlier on average across the
   validation lab's five seeds. A cursor sweeps the shift; readings taken
   while a sensor is disturbed are drawn as held, never scored. */

const SHIFT = 3600;
const THRESHOLD_AT = 1588; // first second the true HR exceeds 110
const WARN_AT = THRESHOLD_AT - 1109; // validation-lab mean lead time
const SWEEP = 11; // seconds of animation per simulated hour
const hrAt = (t: number) => 82 + 44 * Math.min(1, Math.max(0, (t - 60) / 2400));
// short disturbed windows on this sensor, drawn as held readings (illustrative)
const HELD = [
  [900, 960],
  [2100, 2140],
];

const create = (): DrawFn => {
  const r = rng(6);
  const noise = Array.from({ length: 240 }, () => (r() - 0.5) * 3);

  return (f) => {
    const { ctx, w, h, t } = f;
    simTag(f, "simulated patient · validation-lab numbers");
    const now = ((t % (SWEEP + 2)) / SWEEP) * SHIFT;
    const L = 40;
    const R = w - 14;
    const T = 34;
    const B = h - 58;
    const x = (s: number) => L + ((R - L) * s) / SHIFT;
    const y = (hr: number) => B - ((B - T) * (hr - 70)) / (130 - 70);

    // axes
    ctx.strokeStyle = C.line;
    for (const v of [80, 100, 120]) {
      ctx.beginPath();
      ctx.moveTo(L, y(v));
      ctx.lineTo(R, y(v));
      ctx.stroke();
      text(f, `${v}`, L - 6, y(v) + 3, { size: 9, color: C.mute, align: "right" });
    }
    for (const m of [0, 15, 30, 45, 60]) text(f, `${m}m`, x(m * 60), B + 14, { size: 9, color: C.mute, align: "center" });
    text(f, "HR", 12, T - 8, { size: 9, color: C.mute });

    // naive threshold line
    ctx.strokeStyle = rgba(C.signal, 0.7);
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(L, y(110));
    ctx.lineTo(R, y(110));
    ctx.stroke();
    ctx.setLineDash([]);
    text(f, "naive alarm: HR > 110", R, y(110) - 5, { size: 9, color: C.signal, align: "right" });

    // readings up to the cursor, one dot per 15 s
    for (let i = 0; i < 240; i++) {
      const s = i * 15;
      if (s > now) break;
      const held = HELD.some(([a, b]) => s >= a && s < b);
      const hr = held ? hrAt(s) + 25 + noise[i] * 4 : hrAt(s) + noise[i];
      ctx.fillStyle = held ? rgba(C.mute, 0.8) : s >= WARN_AT ? C.amber : C.cyan;
      ctx.fillRect(x(s) - 1.5, y(hr) - 1.5, 3, 3);
      if (held) {
        ctx.strokeStyle = rgba(C.mute, 0.8);
        ctx.strokeRect(x(s) - 3, y(hr) - 3, 6, 6);
      }
    }

    // markers
    const marker = (s: number, label: string, color: string, row: number) => {
      const on = now >= s;
      ctx.strokeStyle = on ? color : rgba(C.text2, 0.2);
      ctx.beginPath();
      ctx.moveTo(x(s), T);
      ctx.lineTo(x(s), B);
      ctx.stroke();
      text(f, label, x(s) + 4, T + 10 + row * 12, { size: 9, color: on ? color : C.mute, weight: on ? 700 : 400 });
    };
    marker(WARN_AT, "WardPulse: P2 trend alarm", C.amber, 0);
    marker(THRESHOLD_AT, "naive monitor fires", C.signal, 1);

    // cursor
    ctx.strokeStyle = rgba(C.text, 0.5);
    ctx.beginPath();
    ctx.moveTo(x(Math.min(now, SHIFT)), T);
    ctx.lineTo(x(Math.min(now, SHIFT)), B);
    ctx.stroke();

    // lead time brace
    if (now >= THRESHOLD_AT) {
      ctx.strokeStyle = C.green;
      ctx.beginPath();
      ctx.moveTo(x(WARN_AT), B - 8);
      ctx.lineTo(x(THRESHOLD_AT), B - 8);
      ctx.stroke();
      text(f, "18.5 min earlier", (x(WARN_AT) + x(THRESHOLD_AT)) / 2, B - 12, { size: 10, color: C.green, align: "center", weight: 700 });
    }

    // legend
    const ly = h - 14;
    ctx.fillStyle = C.cyan;
    ctx.fillRect(L, ly - 7, 6, 6);
    text(f, "trusted reading", L + 10, ly, { size: 9, color: C.mute });
    ctx.strokeStyle = C.mute;
    ctx.strokeRect(L + 108, ly - 8, 7, 7);
    text(f, "held: sensor disturbed, not scored", L + 120, ly, { size: 9, color: C.mute });
    text(f, "false alarms / bed-hour: 0.00 vs naive 0.33", R, ly, { size: 10, color: C.text, align: "right", weight: 700 });
  };
};

export default function Ward() {
  return (
    <LiveCanvas
      create={create}
      warm={3}
      label="Live chart of one simulated hour on WardPulse's slowly deteriorating bed: heart rate rises from 82 toward 126. WardPulse's trend alarm fires about 18.5 minutes before a naive monitor's HR above 110 alarm. Readings taken while the sensor is disturbed are held and not scored. Across the validation lab, WardPulse raised 0.00 false alarms per bed-hour against 0.33 for the naive monitor."
      style={{ height: 250 }}
    />
  );
}
