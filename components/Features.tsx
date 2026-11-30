"use client";

import { useEffect, useRef, useState } from "react";
import { features } from "@/lib/content";
import { rng } from "@/lib/curve";
import styles from "./Features.module.css";

const GROUPS = { ml: "machine learning", eng: "engineering", product: "product & ops" } as const;
const ITERS = 1000;
const DURATION = 7000; // ms
const ROW = 46; // px per row

/* Feature importance computed live: every bar starts at zero, values jitter
   with noise that shrinks as the run converges, rows re-sort by their current
   value, and the run ends exactly on the final importances. */
export default function Features() {
  const ref = useRef<HTMLDivElement>(null);
  const [vals, setVals] = useState<number[]>(() => features.map(() => 0));
  const [iter, setIter] = useState(0);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const el = ref.current!;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let running = false;
    const r = rng(314);
    const walk = features.map(() => 0);

    const run = () => {
      if (reduce) {
        setVals(features.map((f) => f.weight));
        setIter(ITERS);
        setDone(true);
        return;
      }
      running = true;
      setDone(false);
      walk.fill(0);
      const t0 = performance.now();
      const step = (now: number) => {
        const p = Math.min(1, (now - t0) / DURATION);
        const ease = 1 - (1 - p) ** 3;
        const noise = (1 - p) ** 1.6;
        const next = features.map((f, i) => {
          walk[i] = walk[i] * 0.86 + (r() - 0.5) * 0.5;
          const v = f.weight * ease + walk[i] * 0.35 * noise;
          return Math.min(1, Math.max(0, v));
        });
        setVals(p >= 1 ? features.map((f) => f.weight) : next);
        setIter(Math.round(p * ITERS));
        if (p < 1) raf = requestAnimationFrame(step);
        else {
          setDone(true);
          running = false;
        }
      };
      raf = requestAnimationFrame(step);
    };

    const io = new IntersectionObserver(
      ([e]) => {
        // replay every time the chart comes back into view
        if (e.isIntersecting && !running) run();
      },
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, []);

  // rank by current value → each row slides to its live position
  const order = vals.map((v, i) => ({ v, i })).sort((a, b) => b.v - a.v);
  const rank = new Array<number>(vals.length);
  order.forEach((o, k) => (rank[o.i] = k));
  const delta = done ? 0 : Math.max(...vals.map((v, i) => Math.abs(v - features[i].weight)));

  return (
    <section id="features" className="section">
      <div className="wrap">
        <header className="section-head">
          <p className="fig">
            <b>fig. 6</b> — feature importance
          </p>
          <div>
            <h2 className="h2">
              What actually
              <br />
              <em>drives the output.</em>
            </h2>
            <p className="lede">
              Computed live every time you scroll here: values start at zero, wander, re-rank and converge exactly on the
              final importances. Self-reported, so treat it like any importance plot: useful, and slightly biased.
            </p>
          </div>
        </header>

        <div ref={ref} className={`panel ${styles.panel}`}>
          <div className={styles.top}>
            <ul className={styles.legend} aria-label="Legend">
              {Object.entries(GROUPS).map(([k, v]) => (
                <li key={k} data-group={k}>
                  {v}
                </li>
              ))}
            </ul>
            <p className={styles.meter}>
              <span>
                iter <b>{String(iter).padStart(4, "0")}</b>/{ITERS}
              </span>
              <span>
                max Δ <b>{delta.toFixed(3)}</b>
              </span>
              <span className={done ? styles.ok : styles.run}>{done ? "converged ✓" : iter ? "computing…" : "queued"}</span>
            </p>
          </div>

          <ol className={styles.bars} style={{ height: features.length * ROW }} aria-label="Feature importance">
            {features.map((f, i) => (
              <li
                key={f.name}
                className={styles.bar}
                data-group={f.group}
                style={{ transform: `translateY(${rank[i] * ROW}px)` }}
              >
                <span className={styles.rank}>#{rank[i] + 1}</span>
                <span className={styles.label}>{f.name}</span>
                <span className={styles.track}>
                  <span className={styles.fill} style={{ width: `${vals[i] * 100}%` }} />
                  <span className={styles.target} style={{ left: `${f.weight * 100}%` }} aria-hidden="true" />
                </span>
                <span className={styles.value}>{vals[i].toFixed(2)}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
