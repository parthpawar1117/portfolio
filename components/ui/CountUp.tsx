"use client";

import { useEffect, useRef, useState } from "react";
import { useInView, useReducedMotion } from "motion/react";

/* Counts a pure integer up once when scrolled into view, landing exactly on the
   target. Anything that isn't a clean integer (P95 / P99, multi, L1-L3, GDPR)
   renders static — so nothing flickers or lands wrong. */
export function CountUp({ value, className }: { value: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const reduce = useReducedMotion();
  const done = useRef(false);

  const m = value.match(/^([<>~]?)(\d{1,4})([%+a-zA-Z]*)$/);
  const target = m ? parseInt(m[2], 10) : 0;
  const [n, setN] = useState(0);

  useEffect(() => {
    if (!m || reduce || !inView || done.current) return;
    done.current = true;
    const dur = 900;
    const start = performance.now();
    let raf = 0;
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / dur);
      const eased = 1 - Math.pow(1 - p, 3);
      setN(Math.round(eased * target));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, m, reduce, target]);

  if (!m || reduce) {
    return (
      <span ref={ref} className={className}>
        {value}
      </span>
    );
  }
  return (
    <span ref={ref} className={className}>
      {m[1]}
      {n}
      {m[3]}
    </span>
  );
}
