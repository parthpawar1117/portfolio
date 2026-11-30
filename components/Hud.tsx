"use client";

import { useEffect, useRef } from "react";
import { lossCurve } from "@/lib/curve";
import { site } from "@/lib/content";
import styles from "./Hud.module.css";

const EPOCHS = 100;
const LOSS = lossCurve(EPOCHS + 1, 2006);

const links = [
  { href: "#run", label: "run" },
  { href: "#experiments", label: "experiments" },
  { href: "#processes", label: "processes" },
  { href: "#inference", label: "contact" },
];

const ist = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Kolkata",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hour12: false,
});

/** Fixed top bar: reading the page = training the model. */
export default function Hud() {
  const epochRef = useRef<HTMLSpanElement>(null);
  const lossRef = useRef<HTMLSpanElement>(null);
  const barRef = useRef<HTMLSpanElement>(null);
  const clockRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      const e = Math.round(p * EPOCHS);
      if (epochRef.current) epochRef.current.textContent = String(e).padStart(3, "0");
      if (lossRef.current) lossRef.current.textContent = LOSS[e].toFixed(4);
      if (barRef.current) barRef.current.style.transform = `scaleX(${p})`;
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    const tick = () => {
      if (clockRef.current) clockRef.current.textContent = ist.format(new Date());
    };
    update();
    tick();
    const clock = window.setInterval(tick, 1000);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      window.clearInterval(clock);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <header className={styles.hud}>
      <a href="#top" className={styles.brand}>
        <span className={styles.mark} aria-hidden="true" />
        {site.handle}
      </a>
      <p className={styles.meter} aria-hidden="true">
        epoch <span ref={epochRef}>000</span>/{EPOCHS} <i>·</i> loss <span ref={lossRef}>{LOSS[0].toFixed(4)}</span>
      </p>
      <p className={styles.clock} aria-label="Local time in Pune">
        PUNE <span ref={clockRef}>--:--:--</span> IST
      </p>
      <nav className={styles.nav} aria-label="Sections">
        {links.map((l) => (
          <a key={l.href} href={l.href}>
            {l.label}
          </a>
        ))}
        <a href={site.resume} className={styles.resume} target="_blank" rel="noreferrer">
          resume ↗
        </a>
      </nav>
      <span ref={barRef} className={styles.bar} aria-hidden="true" />
    </header>
  );
}
