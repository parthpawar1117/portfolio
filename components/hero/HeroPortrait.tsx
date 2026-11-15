"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { PixelatedCanvas } from "@/components/ui/pixelated-canvas";

/* Pixelated portrait, cream keyed out. The image itself stays put — only the
   grains nearest the cursor push away (repel). Mobile stays static/crisp. */
export function HeroPortrait({
  src = "/hero-portrait.png",
  paused = false,
}: {
  src?: string;
  paused?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [dims, setDims] = useState({ w: 0, h: 0 });
  const [mobile, setMobile] = useState(false);
  const [reduceState, setReduceState] = useState(false);
  const reduce = useReducedMotion();

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const mq = window.matchMedia("(max-width: 767px)");
    const rm = window.matchMedia("(prefers-reduced-motion: reduce)");
    setMobile(mq.matches);
    setReduceState(rm.matches);
    const onMq = () => setMobile(mq.matches);
    mq.addEventListener("change", onMq);
    const ro = new ResizeObserver(() => {
      const r = el.getBoundingClientRect();
      setDims({ w: Math.round(r.width), h: Math.round(r.height) });
    });
    ro.observe(el);
    return () => {
      ro.disconnect();
      mq.removeEventListener("change", onMq);
    };
  }, []);

  const still = mobile || reduce || reduceState;

  return (
    <div ref={ref} className="h-full w-full">
      {dims.w > 0 && dims.h > 0 && (
        <PixelatedCanvas
          src={src}
          width={dims.w}
          height={dims.h}
          objectFit="cover"
          cropLeft={mobile ? 0.176 : 0}
          transparentBackground
          tintStrength={0}
          cellSize={mobile ? 7 : 5}
          dotScale={0.82}
          shape="square"
          dropoutStrength={0.12}
          interactive={!still}
          distortionMode="repel"
          distortionStrength={24}
          distortionRadius={190}
          followSpeed={0.28}
          jitterStrength={0}
          jitterSpeed={0}
          maxFps={mobile ? 30 : 60}
          responsive
          paused={paused}
          className="h-full w-full"
        />
      )}
    </div>
  );
}
