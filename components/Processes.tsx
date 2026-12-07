"use client";

import LiveCanvas, { type DrawFn } from "@/components/live/LiveCanvas";
import { rng } from "@/lib/curve";
import { C, rgba } from "@/lib/palette";
import styles from "./Ventures.module.css";

/* Experience as a live `ps` table: each role is a running process with an
   activity sparkline. The sparkline is decorative; every other column is real. */

const PROCS = [
  { pid: 1001, name: "fundnexus", role: "Co-founder & CMO", since: "2025", status: "running", color: C.signal },
  { pid: 1002, name: "campus-d2c", role: "Head of Operations", since: "2025", status: "running", color: C.cyan },
  { pid: 1003, name: "btech-aiml", role: "B.Tech AI & ML · Vijaybhoomi", since: "2024", status: "training", color: C.blue },
  { pid: 1004, name: "advancemask", role: "Innovator", since: "2020", status: "patent filing", color: C.green },
];

function spark(seed: number, color: string, base: number) {
  return (): DrawFn => {
    const r = rng(seed);
    const pts: number[] = Array.from({ length: 60 }, () => base);
    let acc = 0;
    return (f) => {
      const { ctx, w, h, dt } = f;
      acc += dt;
      if (acc > 0.12) {
        acc = 0;
        const last = pts[pts.length - 1];
        pts.push(Math.min(0.95, Math.max(0.08, last + (r() - 0.5) * 0.22 + (base - last) * 0.15)));
        pts.shift();
      }
      ctx.fillStyle = rgba(color, 0.15);
      ctx.strokeStyle = color;
      ctx.beginPath();
      ctx.moveTo(0, h);
      pts.forEach((v, i) => ctx.lineTo((i / (pts.length - 1)) * w, h - v * h));
      ctx.lineTo(w, h);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      pts.forEach((v, i) => (i ? ctx.lineTo((i / (pts.length - 1)) * w, h - v * h) : ctx.moveTo(0, h - v * h)));
      ctx.stroke();
    };
  };
}

const SPARKS = PROCS.map((p, i) => spark(7 + i, p.color, [0.75, 0.7, 0.6, 0.35][i]));

export default function Processes() {
  return (
    <div className={`panel ${styles.ps}`}>
      <p className={styles.psHead}>
        <span>$ ps --user parth --sort=impact</span>
        <span className="live">4 processes</span>
      </p>
      <div className={styles.psTable} role="table" aria-label="Experience">
        <div className={styles.psRow} role="row" data-head="">
          <span role="columnheader">PID</span>
          <span role="columnheader">PROCESS</span>
          <span role="columnheader">ROLE</span>
          <span role="columnheader">SINCE</span>
          <span role="columnheader">STATUS</span>
          <span role="columnheader">ACTIVITY</span>
        </div>
        {PROCS.map((p, i) => (
          <div key={p.pid} className={styles.psRow} role="row">
            <span role="cell" className={styles.pid}>
              {p.pid}
            </span>
            <span role="cell" className={styles.pname} style={{ color: p.color }}>
              {p.name}
            </span>
            <span role="cell">{p.role}</span>
            <span role="cell" className={styles.since}>
              {p.since}
            </span>
            <span role="cell" className={styles.pstatus} data-s={p.status}>
              {p.status}
            </span>
            <span role="cell" className={styles.sparkCell}>
              <LiveCanvas create={SPARKS[i]} warm={8} label={`${p.name} activity sparkline (decorative)`} style={{ height: 26 }} />
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
