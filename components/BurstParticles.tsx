"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { useBurst } from "./BurstContext";

/* The cosmos blast. The hero portrait is sampled pixel-by-pixel; on burst those
   exact grains (in their real photo colours) spray outward with physics —
   gravity, drag, an upward kick — so it reads as the photograph itself
   shattering across the page. Scroll back up and the grains converge home.
   Plain canvas 2d, one-shot per transition, costs nothing at rest. */

type Sample = { hx: number; hy: number; r: number; g: number; b: number; size: number };

type P = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  hx: number;
  hy: number;
  sx: number; // implode start
  sy: number;
  bend: number; // perpendicular curve offset for the implode arc
  col: string;
  size: number;
  life: number;
  dur: number;
  out: boolean;
};

// standard easeOutBack: overshoots past 1 then settles, for a "snap into place" landing
function easeOutBack(t: number) {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  const m = t - 1;
  return 1 + c3 * m * m * m + c1 * m * m;
}

const FLAME: [number, number, number] = [232, 69, 28];
const NAVY: [number, number, number] = [22, 48, 94];

// The setup effect below depends on `pathname`, so it re-runs in full every
// time the user returns to "/" — including the getImageData + per-pixel scan
// over the hero photo, which measured as a real stutter (100ms+) under
// throttled-CPU testing. The photo never changes, so cache the computed
// samples by sample-region size across the whole module (survives remounts,
// resets only on a hard reload) instead of recomputing on every return.
const sampleCache = new Map<string, Sample[]>();

export function BurstParticles() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { burst } = useBurst();
  const prev = useRef(false);
  const triggerRef = useRef<((b: boolean) => void) | null>(null);
  const pathname = usePathname();

  useEffect(() => {
    if (pathname !== "/") return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let W = 0;
    let H = 0;
    const resize = () => {
      W = window.innerWidth;
      H = window.innerHeight;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      canvas.style.width = W + "px";
      canvas.style.height = H + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      buildSamples();
    };

    // where the on-screen portrait lives (matches Hero: desktop = pinned right
    // 52% full height; mobile = full width, top ~42vh)
    const rect = () => {
      const mobile = W < 768;
      return mobile
        ? { left: 0, top: 0, w: W, h: Math.round(H * 0.42) }
        : { left: W * 0.48, top: 0, w: W * 0.52, h: H };
    };

    /* ---- sample the actual portrait once it loads ---- */
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.src = "/hero-portrait.png";
    let imgReady = false;
    let samples: Sample[] = [];

    const buildSamples = () => {
      if (!imgReady || W === 0) return;
      const r = rect();
      const rw = Math.max(1, Math.round(r.w));
      const rh = Math.max(1, Math.round(r.h));
      const cacheKey = `${rw}x${rh}`;
      const cached = sampleCache.get(cacheKey);
      if (cached) {
        samples = cached;
        return;
      }
      const off = document.createElement("canvas");
      off.width = rw;
      off.height = rh;
      const octx = off.getContext("2d", { willReadFrequently: true });
      if (!octx) return;
      // objectFit: cover
      const iw = img.naturalWidth;
      const ih = img.naturalHeight;
      const scale = Math.max(rw / iw, rh / ih);
      const dw = iw * scale;
      const dh = ih * scale;
      octx.drawImage(img, (rw - dw) / 2, (rh - dh) / 2, dw, dh);
      let data: Uint8ClampedArray;
      try {
        data = octx.getImageData(0, 0, rw, rh).data;
      } catch {
        samples = [];
        return;
      }
      const gap = W < 768 ? 12 : 9;
      const out: Sample[] = [];
      for (let y = 0; y < rh; y += gap) {
        for (let x = 0; x < rw; x += gap) {
          const i = (y * rw + x) * 4;
          const a = data[i + 3];
          if (a < 40) continue;
          let R = data[i];
          let G = data[i + 1];
          let B = data[i + 2];
          // key out the cream backdrop (bright + low saturation), same as the
          // portrait canvas, so only the person becomes particles
          const mx = Math.max(R, G, B);
          const mn = Math.min(R, G, B);
          const lum = 0.2126 * R + 0.7152 * G + 0.0722 * B;
          const sat = mx === 0 ? 0 : (mx - mn) / mx;
          if (lum > 200 && sat < 0.3) continue;
          // gently push colours toward the print palette so the spray stays
          // on-brand without losing the photo read
          R = Math.round(R * 0.82 + FLAME[0] * 0.18);
          G = Math.round(G * 0.82 + FLAME[1] * 0.06);
          B = Math.round(B * 0.82 + NAVY[2] * 0.06);
          out.push({
            hx: r.left + x,
            hy: r.top + y,
            r: R,
            g: G,
            b: B,
            size: (W < 768 ? 2.6 : 3) + Math.random() * 1.4,
          });
        }
      }
      // cap for perf on very large screens
      if (out.length > 4200) {
        const stride = out.length / 4200;
        const thinned: Sample[] = [];
        for (let k = 0; k < out.length; k += stride) thinned.push(out[Math.floor(k)]);
        samples = thinned;
      } else {
        samples = out;
      }
      sampleCache.set(cacheKey, samples);
    };

    img.onload = () => {
      imgReady = true;
      buildSamples();
    };

    resize();
    window.addEventListener("resize", resize);

    // fallback grid if the image can't be read (never leaves the user with nothing)
    const fallbackSamples = (): Sample[] => {
      const r = rect();
      const gap = W < 768 ? 22 : 18;
      const out: Sample[] = [];
      for (let y = 0; y < r.h; y += gap) {
        for (let x = 0; x < r.w; x += gap) {
          const flame = Math.random() < 0.72;
          const c = flame ? FLAME : NAVY;
          out.push({ hx: r.left + x, hy: r.top + y, r: c[0], g: c[1], b: c[2], size: 3 + Math.random() * 1.5 });
        }
      }
      return out;
    };

    let particles: P[] = [];
    let raf = 0;
    let running = false;
    let last = 0;

    const build = (out: boolean) => {
      const r = rect();
      const cx = r.left + r.w * (W < 768 ? 0.5 : 0.5);
      const cy = r.top + r.h * (W < 768 ? 0.5 : 0.46);
      const src = samples.length ? samples : fallbackSamples();
      const ps: P[] = [];
      for (const s of src) {
        const ang = Math.atan2(s.hy - cy, s.hx - cx) + (Math.random() - 0.5) * 0.6;
        const col = `rgb(${s.r},${s.g},${s.b})`;
        if (out) {
          const speed = 340 + Math.random() * 1250;
          ps.push({
            x: s.hx,
            y: s.hy,
            hx: s.hx,
            hy: s.hy,
            sx: s.hx,
            sy: s.hy,
            bend: 0,
            vx: Math.cos(ang) * speed,
            vy: Math.sin(ang) * speed - 220, // upward kick
            col,
            size: s.size,
            life: 0,
            dur: 1.05 + Math.random() * 0.7,
            out: true,
          });
        } else {
          const spread = 220 + Math.random() * 900;
          const sx = s.hx + Math.cos(ang) * spread;
          const sy = s.hy + Math.sin(ang) * spread - 120;
          ps.push({
            x: sx,
            y: sy,
            hx: s.hx,
            hy: s.hy,
            sx,
            sy,
            // curved return path (not a straight slide) + a random side, so the
            // reassemble reads as flight instead of a linear tween
            bend: (Math.random() - 0.5) * 170,
            vx: 0,
            vy: 0,
            col,
            size: s.size,
            life: 0,
            dur: 0.85 + Math.random() * 0.5,
            out: false,
          });
        }
      }
      particles = ps;
    };

    const GRAV = 780; // px/s^2
    const loop = (t: number) => {
      const dt = Math.min(0.05, (t - last) / 1000);
      last = t;
      ctx.clearRect(0, 0, W, H);
      const drag = Math.pow(0.9, dt * 60);
      let alive = 0;
      for (const p of particles) {
        p.life += dt / p.dur;
        if (p.life >= 1) continue;
        alive++;
        let x: number;
        let y: number;
        let a: number;
        let s = p.size;
        if (p.out) {
          // real physics: drag + gravity, integrated
          p.vx *= drag;
          p.vy = p.vy * drag + GRAV * dt;
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          x = p.x;
          y = p.y;
          a = p.life < 0.28 ? 1 : 1 - (p.life - 0.28) / 0.72;
          s = p.size * (1 - 0.35 * p.life);
        } else {
          // curved (quadratic bezier) approach with a snap-into-place landing,
          // instead of a flat linear slide, so it reads as motion, not a tween
          const e = easeOutBack(p.life);
          const mx = (p.sx + p.hx) / 2;
          const my = (p.sy + p.hy) / 2;
          const dx = p.hx - p.sx;
          const dy = p.hy - p.sy;
          const dist = Math.hypot(dx, dy) || 1;
          const cx2 = mx + (-dy / dist) * p.bend;
          const cy2 = my + (dx / dist) * p.bend;
          const inv = 1 - e;
          x = inv * inv * p.sx + 2 * inv * e * cx2 + e * e * p.hx;
          y = inv * inv * p.sy + 2 * inv * e * cy2 + e * e * p.hy;
          a = p.life < 0.32 ? p.life / 0.32 : 1;
          s = p.size * Math.max(0.55, Math.min(1.08, e));
        }
        ctx.globalAlpha = Math.max(0, Math.min(1, a));
        ctx.fillStyle = p.col;
        ctx.fillRect(x - s / 2, y - s / 2, s, s);
      }
      ctx.globalAlpha = 1;
      if (alive > 0) {
        raf = requestAnimationFrame(loop);
      } else {
        running = false;
        particles = [];
        ctx.clearRect(0, 0, W, H);
      }
    };

    triggerRef.current = (b: boolean) => {
      if (reduce) return;
      // Mobile no longer shows a hero photo (Hero.tsx), so there's nothing for
      // it to shatter into particles there. Matches the md breakpoint (768px)
      // that hides/shows the portrait.
      if (W < 768) return;
      // Deferred one frame: `build()` allocates up to a few thousand particle
      // objects, and this fires from the same scroll-linked state change that
      // unmounts the portrait. Doing both in one commit is what produced the
      // hitch on first scroll. Pushing the allocation to the next frame lets
      // that commit paint first.
      requestAnimationFrame(() => {
        build(b);
        if (!running) {
          running = true;
          last = performance.now();
          raf = requestAnimationFrame(loop);
        }
      });
    };

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      triggerRef.current = null;
    };
  }, [pathname]);

  useEffect(() => {
    if (prev.current === burst) return;
    prev.current = burst;
    triggerRef.current?.(burst);
  }, [burst]);

  return <canvas ref={canvasRef} className="pointer-events-none fixed inset-0 z-[70]" aria-hidden />;
}
