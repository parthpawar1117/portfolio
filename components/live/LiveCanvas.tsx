"use client";

import { useEffect, useRef, type CSSProperties } from "react";

export type Frame = {
  ctx: CanvasRenderingContext2D;
  /** CSS pixel size of the canvas. */
  w: number;
  h: number;
  /** Seconds since the diagram started running (only advances while visible). */
  t: number;
  /** Seconds since the previous frame, clamped to 50 ms. */
  dt: number;
  mono: (px: number, weight?: number) => string;
  serif: (px: number) => string;
};

export type DrawFn = (f: Frame) => void;

/**
 * Shared engine for every live diagram: DPR-correct sizing, pause while
 * off-screen, and a fast-forwarded still frame for prefers-reduced-motion.
 * `create` runs once per mount and returns the per-frame draw function, so
 * each diagram keeps its simulation state in a closure.
 */
export default function LiveCanvas({
  create,
  label,
  className,
  style,
  warm = 0,
}: {
  create: () => DrawFn;
  label: string;
  /** Seconds of simulation to pre-run before the first visible frame. */
  warm?: number;
  className?: string;
  style?: CSSProperties;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const createRef = useRef(create);
  const warmRef = useRef(warm);

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d")!;
    const draw = createRef.current();
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const css = getComputedStyle(document.documentElement);
    const monoFam = css.getPropertyValue("--font-mono").trim() || "ui-monospace, monospace";
    const serifFam = css.getPropertyValue("--font-serif").trim() || "serif";
    const mono = (px: number, weight = 400) => `${weight} ${px}px ${monoFam}`;
    const serif = (px: number) => `400 ${px}px ${serifFam}`;

    let w = 0;
    let h = 0;
    let t = 0;
    let last = 0;
    let raf = 0;
    let visible = false;
    let warmed = false;
    const warmUp = () => {
      if (warmed) return;
      warmed = true;
      for (let i = 0; i < Math.round(warmRef.current * 60); i++) {
        t += 1 / 60;
        draw({ ctx, w, h, t, dt: 1 / 60, mono, serif });
      }
      ctx.clearRect(0, 0, w, h);
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = Math.max(1, Math.round(w * dpr));
      canvas.height = Math.max(1, Math.round(h * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const frame = (now: number) => {
      raf = 0;
      if (!visible) return;
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
      last = now;
      t += dt;
      ctx.clearRect(0, 0, w, h);
      draw({ ctx, w, h, t, dt, mono, serif });
      raf = requestAnimationFrame(frame);
    };

    const still = () => {
      // Advance the simulation ~6 s off-screen, then paint one honest frame.
      for (let i = 0; i < 360; i++) {
        t += 1 / 60;
        ctx.clearRect(0, 0, w, h);
        draw({ ctx, w, h, t, dt: 1 / 60, mono, serif });
      }
    };

    resize();
    const ro = new ResizeObserver(() => {
      resize();
      if (reduce) still();
    });
    ro.observe(canvas);

    const io = new IntersectionObserver(
      ([e]) => {
        visible = e.isIntersecting;
        if (visible) warmUp();
        if (reduce) {
          if (visible) still();
          return;
        }
        if (visible && !raf) {
          last = 0;
          raf = requestAnimationFrame(frame);
        }
      },
      { rootMargin: "120px" },
    );
    io.observe(canvas);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
    };
  }, []);

  return <canvas ref={ref} role="img" aria-label={label} className={className} style={{ display: "block", width: "100%", ...style }} />;
}
