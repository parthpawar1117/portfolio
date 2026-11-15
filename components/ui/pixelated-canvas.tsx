"use client";
import React from "react";

/* Every prop that changes what the sampling pass actually computes goes in
   the cache key below. Remounting this component with the same inputs (e.g.
   the hero portrait, re-mounted every time the user navigates back to "/")
   would otherwise redo a full getImageData + per-cell scan from scratch —
   that measured as a real stutter (~100ms) under throttled-CPU testing. */
type CachedCompute = {
  dims: { width: number; height: number; dot: number };
  samples: Array<{ x: number; y: number; r: number; g: number; b: number; a: number; drop: boolean; seed: number }>;
};
const computeCache = new Map<string, CachedCompute>();

type PixelatedCanvasProps = {
  src: string;
  width?: number;
  height?: number;
  cellSize?: number;
  dotScale?: number;
  shape?: "circle" | "square";
  backgroundColor?: string;
  grayscale?: boolean;
  className?: string;
  responsive?: boolean;
  dropoutStrength?: number;
  interactive?: boolean;
  distortionStrength?: number;
  distortionRadius?: number;
  distortionMode?: "repel" | "attract" | "swirl";
  followSpeed?: number;
  sampleAverage?: boolean;
  tintColor?: string;
  tintStrength?: number;
  maxFps?: number;
  objectFit?: "cover" | "contain" | "fill" | "none";
  jitterStrength?: number;
  jitterSpeed?: number;
  fadeOnLeave?: boolean;
  fadeSpeed?: number;
  /* --- theme additions --- */
  /** Drop bright, low-saturation samples (paper) so the page shows through. */
  transparentBackground?: boolean;
  /** Luminance above which a low-sat sample is treated as background. 0-255. */
  keyLuminance?: number;
  /** Saturation below which a bright sample is treated as background. 0-1. */
  keySaturation?: number;
  /** Fraction (0-1) of the source's natural width to ignore from the left before fitting. */
  cropLeft?: number;
  /** Skip the per-frame render loop entirely while true (e.g. hidden behind
   *  opacity: 0). Deliberately NOT part of the setup effect's dependencies —
   *  toggling it must never re-run image decode / getImageData / sampling. */
  paused?: boolean;
};

export const PixelatedCanvas: React.FC<PixelatedCanvasProps> = ({
  src,
  width = 400,
  height = 500,
  cellSize = 3,
  dotScale = 0.9,
  shape = "square",
  backgroundColor = "#000000",
  grayscale = false,
  className,
  responsive = false,
  dropoutStrength = 0.4,
  interactive = true,
  distortionStrength = 3,
  distortionRadius = 80,
  distortionMode = "swirl",
  followSpeed = 0.2,
  sampleAverage = true,
  tintColor = "#FFFFFF",
  tintStrength = 0.2,
  maxFps = 60,
  objectFit = "cover",
  jitterStrength = 4,
  jitterSpeed = 4,
  fadeOnLeave = true,
  fadeSpeed = 0.1,
  transparentBackground = false,
  keyLuminance = 185,
  keySaturation = 0.45,
  cropLeft = 0,
  paused = false,
}) => {
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);
  const samplesRef = React.useRef<
    Array<{ x: number; y: number; r: number; g: number; b: number; a: number; drop: boolean; seed: number }>
  >([]);
  const dimsRef = React.useRef<{ width: number; height: number; dot: number } | null>(null);
  const targetMouseRef = React.useRef<{ x: number; y: number }>({ x: -9999, y: -9999 });
  const animMouseRef = React.useRef<{ x: number; y: number }>({ x: -9999, y: -9999 });
  const rafRef = React.useRef<number | null>(null);
  const lastFrameRef = React.useRef<number>(0);
  const pointerInsideRef = React.useRef<boolean>(false);
  const activityRef = React.useRef<number>(0);
  const activityTargetRef = React.useRef<number>(0);
  const renderedRef = React.useRef<boolean>(false);
  const pausedRef = React.useRef(paused);
  React.useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  const bg = transparentBackground ? null : backgroundColor;

  React.useEffect(() => {
    let isCancelled = false;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const img = new Image();
    img.crossOrigin = "anonymous";
    img.src = src;

    const compute = () => {
      if (!canvas) return;
      renderedRef.current = false;
      const dpr = typeof window !== "undefined" ? window.devicePixelRatio || 1 : 1;
      const displayWidth = width ?? img.naturalWidth;
      const displayHeight = height ?? img.naturalHeight;

      canvas.width = Math.max(1, Math.floor(displayWidth * dpr));
      canvas.height = Math.max(1, Math.floor(displayHeight * dpr));
      canvas.style.width = `${displayWidth}px`;
      canvas.style.height = `${displayHeight}px`;

      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.resetTransform();
      ctx.scale(dpr, dpr);
      if (bg) {
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, displayWidth, displayHeight);
      } else {
        ctx.clearRect(0, 0, displayWidth, displayHeight);
      }

      const cacheKey = JSON.stringify([
        src, displayWidth, displayHeight, cellSize, dotScale, cropLeft, objectFit,
        grayscale, tintColor, tintStrength, dropoutStrength, transparentBackground,
        keyLuminance, keySaturation, sampleAverage,
      ]);
      const cached = computeCache.get(cacheKey);
      if (cached) {
        dimsRef.current = cached.dims;
        samplesRef.current = cached.samples;
        return;
      }

      const offscreen = document.createElement("canvas");
      offscreen.width = Math.max(1, Math.floor(displayWidth));
      offscreen.height = Math.max(1, Math.floor(displayHeight));
      const off = offscreen.getContext("2d");
      if (!off) return;

      const naturalW = img.naturalWidth || displayWidth;
      const naturalH = img.naturalHeight || displayHeight;
      const sx = Math.max(0, Math.min(naturalW - 1, Math.floor(naturalW * cropLeft)));
      const sy = 0;
      const iw = naturalW - sx;
      const ih = naturalH;
      let dw = displayWidth;
      let dh = displayHeight;
      let dx = 0;
      let dy = 0;
      if (objectFit === "cover") {
        const scale = Math.max(displayWidth / iw, displayHeight / ih);
        dw = Math.ceil(iw * scale);
        dh = Math.ceil(ih * scale);
        dx = Math.floor((displayWidth - dw) / 2);
        dy = Math.floor((displayHeight - dh) / 2);
      } else if (objectFit === "contain") {
        const scale = Math.min(displayWidth / iw, displayHeight / ih);
        dw = Math.ceil(iw * scale);
        dh = Math.ceil(ih * scale);
        dx = Math.floor((displayWidth - dw) / 2);
        dy = Math.floor((displayHeight - dh) / 2);
      } else if (objectFit === "fill") {
        dw = displayWidth;
        dh = displayHeight;
      } else {
        dw = iw;
        dh = ih;
        dx = Math.floor((displayWidth - dw) / 2);
        dy = Math.floor((displayHeight - dh) / 2);
      }
      off.drawImage(img, sx, sy, iw, ih, dx, dy, dw, dh);

      let imageData: ImageData;
      try {
        imageData = off.getImageData(0, 0, offscreen.width, offscreen.height);
      } catch {
        ctx.drawImage(img, 0, 0, displayWidth, displayHeight);
        return;
      }

      const data = imageData.data;
      const stride = offscreen.width * 4;
      const effectiveDotSize = Math.max(1, Math.floor(cellSize * dotScale));
      dimsRef.current = { width: displayWidth, height: displayHeight, dot: effectiveDotSize };

      const luminanceAt = (px: number, py: number) => {
        const ix = Math.max(0, Math.min(offscreen.width - 1, px));
        const iy = Math.max(0, Math.min(offscreen.height - 1, py));
        const i = iy * stride + ix * 4;
        return 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2];
      };
      const hash2D = (ix: number, iy: number) => {
        const s = Math.sin(ix * 12.9898 + iy * 78.233) * 43758.5453123;
        return s - Math.floor(s);
      };

      const samples: Array<{ x: number; y: number; r: number; g: number; b: number; a: number; drop: boolean; seed: number }> = [];

      let tintRGB: [number, number, number] | null = null;
      if (tintColor && tintStrength > 0) {
        const parse = (c: string): [number, number, number] | null => {
          if (c.startsWith("#")) {
            const hex = c.slice(1);
            if (hex.length === 3) {
              return [
                parseInt(hex[0] + hex[0], 16),
                parseInt(hex[1] + hex[1], 16),
                parseInt(hex[2] + hex[2], 16),
              ];
            }
            return [
              parseInt(hex.slice(0, 2), 16),
              parseInt(hex.slice(2, 4), 16),
              parseInt(hex.slice(4, 6), 16),
            ];
          }
          const m = c.match(/rgb\((\d+)\s*,\s*(\d+)\s*,\s*(\d+)\)/i);
          if (m) return [parseInt(m[1], 10), parseInt(m[2], 10), parseInt(m[3], 10)];
          return null;
        };
        tintRGB = parse(tintColor);
      }

      for (let y = 0; y < offscreen.height; y += cellSize) {
        const cy = Math.min(offscreen.height - 1, y + Math.floor(cellSize / 2));
        for (let x = 0; x < offscreen.width; x += cellSize) {
          const cx = Math.min(offscreen.width - 1, x + Math.floor(cellSize / 2));
          let r = 0;
          let g = 0;
          let b = 0;
          let a = 0;
          if (!sampleAverage) {
            const idx = cy * stride + cx * 4;
            r = data[idx];
            g = data[idx + 1];
            b = data[idx + 2];
            a = data[idx + 3] / 255;
          } else {
            let count = 0;
            for (let oy = -1; oy <= 1; oy++) {
              for (let ox = -1; ox <= 1; ox++) {
                const sx = Math.max(0, Math.min(offscreen.width - 1, cx + ox));
                const sy = Math.max(0, Math.min(offscreen.height - 1, cy + oy));
                const sIdx = sy * stride + sx * 4;
                r += data[sIdx];
                g += data[sIdx + 1];
                b += data[sIdx + 2];
                a += data[sIdx + 3] / 255;
                count++;
              }
            }
            r = Math.round(r / count);
            g = Math.round(g / count);
            b = Math.round(b / count);
            a = a / count;
          }

          // background key: bright + low-saturation samples become transparent
          if (transparentBackground) {
            const mx = Math.max(r, g, b);
            const mn = Math.min(r, g, b);
            const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
            const sat = mx === 0 ? 0 : (mx - mn) / mx;
            if (lum > keyLuminance && sat < keySaturation) a = 0;
          }

          if (grayscale) {
            const L = Math.round(0.2126 * r + 0.7152 * g + 0.0722 * b);
            r = L;
            g = L;
            b = L;
          } else if (tintRGB && tintStrength > 0) {
            const k = Math.max(0, Math.min(1, tintStrength));
            r = Math.round(r * (1 - k) + tintRGB[0] * k);
            g = Math.round(g * (1 - k) + tintRGB[1] * k);
            b = Math.round(b * (1 - k) + tintRGB[2] * k);
          }

          const Lc = luminanceAt(cx, cy);
          const Lx1 = luminanceAt(cx - 1, cy);
          const Lx2 = luminanceAt(cx + 1, cy);
          const Ly1 = luminanceAt(cx, cy - 1);
          const Ly2 = luminanceAt(cx, cy + 1);
          const grad =
            Math.abs(Lx2 - Lx1) +
            Math.abs(Ly2 - Ly1) +
            Math.abs(Lc - (Lx1 + Lx2 + Ly1 + Ly2) / 4);
          const gradientNorm = Math.max(0, Math.min(1, grad / 255));
          const dropoutProb = Math.max(0, Math.min(1, (1 - gradientNorm) * dropoutStrength));
          const drop = hash2D(cx, cy) < dropoutProb;
          const seed = hash2D(cx, cy);
          samples.push({ x, y, r, g, b, a, drop, seed });
        }
      }
      samplesRef.current = samples;
      if (dimsRef.current) computeCache.set(cacheKey, { dims: dimsRef.current, samples });
    };

    img.onload = () => {
      if (isCancelled) return;
      compute();
      const canvasEl = canvasRef.current;
      if (!canvasEl) return;

      const clearFrame = (ctx: CanvasRenderingContext2D, w: number, h: number) => {
        if (bg) {
          ctx.fillStyle = bg;
          ctx.fillRect(0, 0, w, h);
        } else {
          ctx.clearRect(0, 0, w, h);
        }
      };

      if (!interactive) {
        const ctx = canvasEl.getContext("2d");
        const dims = dimsRef.current;
        const samples = samplesRef.current;
        if (!ctx || !dims || !samples) return;
        clearFrame(ctx, dims.width, dims.height);
        for (const s of samples) {
          if (s.drop || s.a <= 0) continue;
          ctx.globalAlpha = s.a;
          ctx.fillStyle = `rgb(${s.r}, ${s.g}, ${s.b})`;
          if (shape === "circle") {
            const radius = dims.dot / 2;
            ctx.beginPath();
            ctx.arc(s.x + cellSize / 2, s.y + cellSize / 2, radius, 0, Math.PI * 2);
            ctx.fill();
          } else {
            ctx.fillRect(
              s.x + cellSize / 2 - dims.dot / 2,
              s.y + cellSize / 2 - dims.dot / 2,
              dims.dot,
              dims.dot,
            );
          }
        }
        ctx.globalAlpha = 1;
        return;
      }

      // Track the pointer on the WINDOW (not the canvas) and project it into
      // the canvas box. Overlapping DOM (e.g. the hero name sitting on top of
      // the pinned portrait) can no longer swallow events over part of the
      // image — the whole photo reacts to the cursor.
      const onPointerMove = (e: PointerEvent) => {
        const rect = canvasEl.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) return;
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        targetMouseRef.current.x = x;
        targetMouseRef.current.y = y;
        const margin = distortionRadius;
        const inside =
          x >= -margin &&
          x <= rect.width + margin &&
          y >= -margin &&
          y <= rect.height + margin;
        pointerInsideRef.current = inside;
        activityTargetRef.current = inside ? 1 : 0;
      };
      const onLeaveDoc = () => {
        pointerInsideRef.current = false;
        activityTargetRef.current = 0;
      };
      window.addEventListener("pointermove", onPointerMove, { passive: true });
      document.addEventListener("mouseleave", onLeaveDoc);
      window.addEventListener("blur", onLeaveDoc);

      const animate = () => {
        const now = performance.now();
        const minDelta = 1000 / Math.max(1, maxFps);
        if (now - lastFrameRef.current < minDelta) {
          rafRef.current = requestAnimationFrame(animate);
          return;
        }
        lastFrameRef.current = now;
        if (pausedRef.current) {
          rafRef.current = requestAnimationFrame(animate);
          return;
        }
        const ctx = canvasEl.getContext("2d");
        const dims = dimsRef.current;
        const samples = samplesRef.current;
        if (!ctx || !dims || !samples) {
          rafRef.current = requestAnimationFrame(animate);
          return;
        }

        animMouseRef.current.x += (targetMouseRef.current.x - animMouseRef.current.x) * followSpeed;
        animMouseRef.current.y += (targetMouseRef.current.y - animMouseRef.current.y) * followSpeed;

        if (fadeOnLeave)
          activityRef.current += (activityTargetRef.current - activityRef.current) * fadeSpeed;
        else activityRef.current = pointerInsideRef.current ? 1 : 0;

        // idle-freeze: after the first paint, stop redrawing until the pointer
        // returns — a static portrait costs nothing.
        if (renderedRef.current && !pointerInsideRef.current && activityRef.current < 0.003) {
          rafRef.current = requestAnimationFrame(animate);
          return;
        }

        clearFrame(ctx, dims.width, dims.height);

        const mx = animMouseRef.current.x;
        const my = animMouseRef.current.y;
        const sigma = Math.max(1, distortionRadius * 0.5);
        const t = now * 0.001 * jitterSpeed;
        const activity = Math.max(0, Math.min(1, activityRef.current));

        for (const s of samples) {
          if (s.drop || s.a <= 0) continue;
          let drawX = s.x + cellSize / 2;
          let drawY = s.y + cellSize / 2;
          const dx = drawX - mx;
          const dy = drawY - my;
          const dist2 = dx * dx + dy * dy;
          const falloff = Math.exp(-dist2 / (2 * sigma * sigma));
          const influence = falloff * activity;
          if (influence > 0.0005) {
            if (distortionMode === "repel") {
              const dist = Math.sqrt(dist2) + 0.0001;
              drawX += (dx / dist) * distortionStrength * influence;
              drawY += (dy / dist) * distortionStrength * influence;
            } else if (distortionMode === "attract") {
              const dist = Math.sqrt(dist2) + 0.0001;
              drawX -= (dx / dist) * distortionStrength * influence;
              drawY -= (dy / dist) * distortionStrength * influence;
            } else if (distortionMode === "swirl") {
              const angle = distortionStrength * 0.05 * influence;
              const cosA = Math.cos(angle);
              const sinA = Math.sin(angle);
              const rx = cosA * dx - sinA * dy;
              const ry = sinA * dx + cosA * dy;
              drawX = mx + rx;
              drawY = my + ry;
            }
            if (jitterStrength > 0) {
              const k = s.seed * 43758.5453;
              drawX += Math.sin(t + k) * jitterStrength * influence;
              drawY += Math.cos(t + k * 1.13) * jitterStrength * influence;
            }
          }
          ctx.globalAlpha = s.a;
          ctx.fillStyle = `rgb(${s.r}, ${s.g}, ${s.b})`;
          if (shape === "circle") {
            const radius = dims.dot / 2;
            ctx.beginPath();
            ctx.arc(drawX, drawY, radius, 0, Math.PI * 2);
            ctx.fill();
          } else {
            ctx.fillRect(drawX - dims.dot / 2, drawY - dims.dot / 2, dims.dot, dims.dot);
          }
        }
        ctx.globalAlpha = 1;
        renderedRef.current = true;
        rafRef.current = requestAnimationFrame(animate);
      };

      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(animate);

      const cleanup = () => {
        window.removeEventListener("pointermove", onPointerMove);
        document.removeEventListener("mouseleave", onLeaveDoc);
        window.removeEventListener("blur", onLeaveDoc);
        if (rafRef.current) cancelAnimationFrame(rafRef.current);
      };
      (img as unknown as { _cleanup?: () => void })._cleanup = cleanup;
    };

    img.onerror = () => console.error("Failed to load image for PixelatedCanvas:", src);

    if (responsive) {
      const onResize = () => {
        if (img.complete && img.naturalWidth) compute();
      };
      window.addEventListener("resize", onResize);
      return () => {
        isCancelled = true;
        window.removeEventListener("resize", onResize);
        (img as unknown as { _cleanup?: () => void })._cleanup?.();
      };
    }

    return () => {
      isCancelled = true;
      (img as unknown as { _cleanup?: () => void })._cleanup?.();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    src, width, height, cellSize, dotScale, shape, backgroundColor, grayscale, responsive,
    dropoutStrength, interactive, distortionStrength, distortionRadius, distortionMode,
    followSpeed, sampleAverage, tintColor, tintStrength, maxFps, objectFit, jitterStrength,
    jitterSpeed, fadeOnLeave, fadeSpeed, transparentBackground, keyLuminance, keySaturation,
    cropLeft,
  ]);

  return (
    <canvas ref={canvasRef} className={className} aria-label="Pixelated portrait" role="img" />
  );
};
