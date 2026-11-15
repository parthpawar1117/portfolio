"use client";

import { useEffect, useRef, useState } from "react";
import { PixelatedCanvas } from "@/components/ui/pixelated-canvas";
import { motifAsset } from "@/lib/motifAssets";

/* A project's topic asset (lock / pipeline / nodes / sparkline) run through the
   same pixelation engine as the hero portrait: background removed, cursor
   pushes the grains. Two of these per case study stand in for screenshots. */
export function PixelMotif({
  slug,
  variant = 0,
  tint,
}: {
  slug: string;
  variant?: 0 | 1;
  tint?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [d, setD] = useState({ w: 0, h: 0 });
  const [mobile, setMobile] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const mq = window.matchMedia("(max-width: 767px)");
    setMobile(mq.matches);
    const onMq = () => setMobile(mq.matches);
    mq.addEventListener("change", onMq);
    const ro = new ResizeObserver(() => {
      const r = el.getBoundingClientRect();
      setD({ w: Math.round(r.width), h: Math.round(r.height) });
    });
    ro.observe(el);
    return () => {
      ro.disconnect();
      mq.removeEventListener("change", onMq);
    };
  }, []);

  return (
    <div
      ref={ref}
      className="relative aspect-[16/10] w-full overflow-hidden rounded-[16px] border border-ink/12 bg-paper-soft transition-[transform,box-shadow] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1.5 hover:shadow-[0.7rem_0.9rem_0_rgba(22,48,94,0.14)]"
      style={{ boxShadow: "0.5rem 0.6rem 0 rgba(22,48,94,0.10)" }}
    >
      <div className="halftone pointer-events-none absolute inset-0 opacity-[0.05]" aria-hidden />
      {d.w > 0 && d.h > 0 && (
        <PixelatedCanvas
          src={motifAsset(slug, variant)}
          width={d.w}
          height={d.h}
          objectFit="contain"
          transparentBackground
          keyLuminance={210}
          keySaturation={0.28}
          cellSize={mobile ? 7 : 5}
          dotScale={0.82}
          shape="square"
          dropoutStrength={0.04}
          interactive={!mobile}
          distortionMode="repel"
          distortionStrength={20}
          distortionRadius={150}
          followSpeed={0.24}
          jitterStrength={0}
          jitterSpeed={0}
          tintColor={tint ?? "#16305E"}
          tintStrength={tint ? 0.5 : 0}
          maxFps={mobile ? 30 : 60}
          responsive
          className="absolute inset-0 h-full w-full"
        />
      )}
    </div>
  );
}
