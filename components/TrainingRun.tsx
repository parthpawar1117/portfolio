"use client";

import { useCallback, useRef, useState } from "react";
import LiveCanvas, { type DrawFn } from "@/components/live/LiveCanvas";
import { checkpoints } from "@/lib/content";
import { lossCurve, rng } from "@/lib/curve";
import { C, rgba } from "@/lib/palette";
import { clamp, text } from "./diagrams/draw";
import styles from "./TrainingRun.module.css";

const N = 160;
const TRAIN = lossCurve(N, 11);
const VAL = TRAIN.map((v, i) => Math.min(1, v * 1.06 + 0.02 + Math.sin(i * 0.31) * 0.006));
const DRAW = 13; // seconds to stream 2020 → now
const HOLD = 9; // live tail before the run replays
const Y0 = 2020;
const Y1 = 2026.9;

const yearAt = (p: number) => Y0 + p * (Y1 - Y0);
/** Where each checkpoint sits on the time axis (0..1): mid-year, with
 *  same-year checkpoints nudged apart. */
const CKPT_Q = checkpoints.map((c, i) => {
  const sameBefore = checkpoints.slice(0, i).filter((d) => d.year === c.year).length;
  return (c.year - Y0 + 0.35 + sameBefore * 0.4) / (Y1 - Y0);
});

export default function TrainingRun() {
  const [reached, setReached] = useState(-1);
  const reachedRef = useRef(-1);
  const report = useCallback((i: number) => {
    if (i !== reachedRef.current) {
      reachedRef.current = i;
      setReached(i);
    }
  }, []);
  const reportRef = useRef(report);

  const create = useCallback((): DrawFn => {
    const r = rng(99);
    let tail = 0;
    return (f) => {
      const { ctx, w, h, t, dt } = f;
      const cyc = t % (DRAW + HOLD);
      const p = clamp(cyc / DRAW);
      const L = 52;
      const R = w - 16;
      const T = 34;
      const B = h - 34;
      const X = (q: number) => L + q * (R - L);
      const Y = (v: number) => B - v * (B - T);

      // axes + grid
      ctx.strokeStyle = C.line;
      ctx.fillStyle = C.mute;
      for (let g = 0; g <= 4; g++) {
        const y = Y(g / 4);
        ctx.beginPath();
        ctx.moveTo(L, y);
        ctx.lineTo(R, y);
        ctx.stroke();
        text(f, (g / 4).toFixed(2), L - 8, y + 3, { size: 9, color: C.mute, align: "right" });
      }
      for (let yr = 2020; yr <= 2026; yr++) {
        const x = X((yr - Y0) / (Y1 - Y0));
        ctx.strokeStyle = C.line;
        ctx.beginPath();
        ctx.moveTo(x, T);
        ctx.lineTo(x, B);
        ctx.stroke();
        text(f, String(yr), x, B + 16, { size: 9, color: C.mute, align: "center" });
      }

      // stream the curves up to p
      const upto = Math.max(1, Math.floor(p * (N - 1)));
      tail += (r() - 0.5) * dt * 0.6;
      tail *= 0.96;
      const val = (arr: number[], i: number) => arr[i] + (i === upto && p >= 1 ? tail * 0.05 : 0);

      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = rgba(C.cyan, 0.6);
      ctx.beginPath();
      for (let i = 0; i <= upto; i++) {
        const x = X(i / (N - 1));
        const y = Y(val(VAL, i));
        if (i) ctx.lineTo(x, y);
        else ctx.moveTo(x, y);
      }
      ctx.stroke();
      ctx.setLineDash([]);

      // area under train loss
      const grad = ctx.createLinearGradient(0, T, 0, B);
      grad.addColorStop(0, rgba(C.signal, 0.22));
      grad.addColorStop(1, rgba(C.signal, 0));
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(X(0), B);
      for (let i = 0; i <= upto; i++) ctx.lineTo(X(i / (N - 1)), Y(val(TRAIN, i)));
      ctx.lineTo(X(upto / (N - 1)), B);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = C.signal;
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let i = 0; i <= upto; i++) {
        const x = X(i / (N - 1));
        const y = Y(val(TRAIN, i));
        if (i) ctx.lineTo(x, y);
        else ctx.moveTo(x, y);
      }
      ctx.stroke();
      ctx.lineWidth = 1;

      // head of the run
      const hx = X(upto / (N - 1));
      const hy = Y(val(TRAIN, upto));
      const pulse = (Math.sin(t * 5) + 1) / 2;
      ctx.fillStyle = rgba(C.signal, 0.25 + pulse * 0.25);
      ctx.beginPath();
      ctx.arc(hx, hy, 6 + pulse * 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = C.signal;
      ctx.beginPath();
      ctx.arc(hx, hy, 3.5, 0, Math.PI * 2);
      ctx.fill();

      // checkpoints
      let hit = -1;
      checkpoints.forEach((_, i) => {
        const q = CKPT_Q[i];
        if (q > p) return;
        hit = i;
        const idx = Math.round(q * (N - 1));
        const x = X(q);
        const y = Y(TRAIN[idx]);
        ctx.strokeStyle = rgba(C.text, 0.35);
        ctx.setLineDash([2, 3]);
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x, B);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = C.bg;
        ctx.strokeStyle = C.text;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(x, y, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.lineWidth = 1;
        text(f, String(i + 1).padStart(2, "0"), x, y - 11, { size: 10, color: C.text, align: "center", weight: 600 });
      });
      reportRef.current(hit);

      // readout
      const yr = yearAt(p);
      text(f, `epoch ${yr.toFixed(1)}`, L, 18, { size: 10, color: C.text });
      text(f, `train ${val(TRAIN, upto).toFixed(4)}`, L + 100, 18, { size: 10, color: C.signal });
      text(f, `val ${val(VAL, upto).toFixed(4)}`, L + 210, 18, { size: 10, color: C.cyan });
      text(f, p < 1 ? "● streaming" : "● live · converging", R, 18, { size: 10, color: C.green, align: "right" });
    };
  }, []);

  return (
    <section id="run" className="section">
      <div className="wrap">
        <header className="section-head">
          <p className="fig">
            <b>fig. 3</b> — training run
          </p>
          <div>
            <h2 className="h2">
              Loss goes down.
              <br />
              <em>Slowly, then all at once.</em>
            </h2>
            <p className="lede">
              Six real checkpoints from 2020 to now, streamed as a live training run. Loss is the gap between what I could
              build and what I wanted to build. It isn&apos;t zero yet, and that&apos;s the point.
            </p>
          </div>
        </header>

        <div className={styles.grid}>
          <div className={`panel ${styles.chart}`}>
            <LiveCanvas
              create={create}
              label="Live training loss curve from 2020 to 2026. Checkpoint markers appear as the curve reaches each milestone."
              style={{ height: 380 }}
            />
            <p className={`fig ${styles.legend}`}>
              <span className={styles.train} /> train loss <span className={styles.val} /> validation loss · y-axis: distance
              from what I&apos;m building toward
            </p>
          </div>

          <div className={`panel ${styles.console}`} aria-live="polite">
            <p className={styles.consoleHead}>
              <span>stdout · run parth-v2026</span>
              <span className="live">live</span>
            </p>
            <ol className={styles.log}>
              <li className={styles.sys}>$ python train.py --subject parth --since 2020</li>
              <li className={styles.sys}>loading data: Akola → Yavatmal → Karjat → Pune</li>
              {checkpoints.map((c, i) => (
                <li key={c.title} className={styles.line} data-on={i <= reached}>
                  <span className={styles.tag}>[{c.year}]</span> <b>ckpt-{String(i + 1).padStart(2, "0")}</b> saved · {c.title}
                  <span className={styles.detail}>{c.detail}</span>
                </li>
              ))}
              <li className={styles.cursor} data-on={reached === checkpoints.length - 1}>
                training continues<span className={styles.caret}>▍</span>
              </li>
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
