"use client";

import { useEffect, useRef } from "react";
import createGlobe from "cobe";

/* A dotted (pixelated) globe from cobe, themed to the print palette: a navy
   sphere of dots, flame marker on Pune, warm cream atmosphere. Spins
   slowly on its own. Pre-built engine — we only theme + place it. */
export function Globe({ className }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    let phi = 0;
    let width = canvas.offsetWidth || 320;
    const onResize = () => {
      width = canvas.offsetWidth || width;
    };
    window.addEventListener("resize", onResize);

    const globe = createGlobe(canvas, {
      devicePixelRatio: dpr,
      width: width * dpr,
      height: width * dpr,
      phi: 0,
      theta: 0.24,
      dark: 0.62,
      diffuse: 1.35,
      mapSamples: 16000,
      mapBrightness: 9,
      mapBaseBrightness: 0.32,
      baseColor: [0.17, 0.27, 0.46], // lifted navy so the sphere isn't a black hole
      markerColor: [0.91, 0.27, 0.11], // flame #E8451C
      glowColor: [0.96, 0.9, 0.78], // warm cream halo
      markers: [{ location: [18.5204, 73.8567], size: 0.11 }], // Pune
    });

    let raf = 0;
    const frame = () => {
      if (!reduce) phi += 0.004;
      globe.update({ phi, width: width * dpr, height: width * dpr });
      if (!reduce) raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    // fade the canvas in once cobe has painted (avoids a flash of a blank box)
    requestAnimationFrame(() => {
      canvas.style.opacity = "1";
    });

    return () => {
      cancelAnimationFrame(raf);
      globe.destroy();
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className={className}
      style={{
        width: "100%",
        height: "100%",
        aspectRatio: "1",
        opacity: 0,
        transition: "opacity 0.8s ease",
        contain: "layout paint size",
      }}
      aria-label="Rotating globe marking Pune"
    />
  );
}
