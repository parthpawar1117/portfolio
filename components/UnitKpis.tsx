"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import styles from "./UnitKpis.module.css";

/* Traction as unit visualisation: every number is drawn as that many real
   units that light up while it counts. "+" figures end with one pulsing,
   dashed unit ("and growing"); fulfilment is a ring that closes to 100%. */

type Kpi = {
  to: number;
  suffix: string;
  label: string;
  unit: "square" | "dot" | "person" | "cell" | "ring";
  cols: number;
  color: string;
};

const KPIS: Kpi[] = [
  { to: 60, suffix: "+", label: "startups in the FundNexus network", unit: "square", cols: 10, color: "var(--signal)" },
  { to: 30, suffix: "+", label: "investors onboarded", unit: "dot", cols: 10, color: "var(--cyan)" },
  { to: 13, suffix: "", label: "people on the FundNexus team", unit: "person", cols: 7, color: "var(--text)" },
  { to: 100, suffix: "+", label: "Campus D2C orders a month", unit: "cell", cols: 20, color: "var(--amber)" },
  { to: 100, suffix: "%", label: "orders fulfilled", unit: "ring", cols: 0, color: "var(--green)" },
];

const DURATION = 2200;

export default function UnitKpis() {
  const ref = useRef<HTMLDivElement>(null);
  const [p, setP] = useState(0);

  useEffect(() => {
    const el = ref.current!;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let running = false;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting || running) return;
        if (reduce) {
          setP(1);
          return;
        }
        running = true;
        const t0 = performance.now();
        const step = (now: number) => {
          const q = Math.min(1, (now - t0) / DURATION);
          setP(1 - (1 - q) ** 3);
          if (q < 1) raf = requestAnimationFrame(step);
          else running = false;
        };
        raf = requestAnimationFrame(step);
      },
      { threshold: 0.45 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div ref={ref} className={styles.strip}>
      {KPIS.map((k) => {
        const v = Math.round(k.to * p);
        return (
          <div key={k.label} className={styles.kpi} style={{ "--c": k.color } as CSSProperties}>
            <span className={styles.value}>
              {v}
              {k.suffix}
            </span>
            <span className={styles.label}>{k.label}</span>
            {k.unit === "ring" ? (
              <svg viewBox="0 0 100 100" className={styles.ring} aria-hidden="true">
                <circle cx="50" cy="50" r="40" className={styles.ringTrack} />
                <circle cx="50" cy="50" r="40" pathLength={1} className={styles.ringFill} style={{ strokeDashoffset: 1 - p }} />
                <text x="50" y="56" textAnchor="middle" className={styles.ringText}>
                  {v}/{k.to}
                </text>
              </svg>
            ) : (
              <div className={styles.units} data-unit={k.unit} style={{ gridTemplateColumns: `repeat(${k.cols}, 1fr)` }} aria-hidden="true">
                {Array.from({ length: k.to }, (_, i) => (
                  <span key={i} className={styles.u} data-on={i < v} />
                ))}
                {k.suffix === "+" && <span className={styles.u} data-more={p >= 1} />}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
