"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { motion, useReducedMotion } from "motion/react";
import { useBurst } from "./BurstContext";

const PixelBlast = dynamic(() => import("@/components/ui/pixel-blast"), { ssr: false });

/* Home page only — mounting this used to be gated on `burst` via
   AnimatePresence, which meant a fresh WebGLRenderer + shader compile on
   *every* burst transition, not just the first. It now mounts once per
   home-page visit (a beat after load, once the browser is actually idle —
   never competing with other pages, since it fully unmounts off "/") and
   `burst` just toggles opacity and a `visible` flag that pauses its render
   loop instead of tearing the whole thing down. The shader itself also
   compiles off the main thread now (see compileAsync in pixel-blast.tsx),
   so even a fresh compile on return-visits to "/" doesn't stall anything.
   Desktop + fine-pointer only. */
export function PixelField() {
  const { burst } = useBurst();
  const reduce = useReducedMotion();
  const pathname = usePathname();
  const isHome = pathname === "/";
  const [ok, setOk] = useState(false);
  const [warm, setWarm] = useState(false);

  useEffect(() => {
    const coarse = window.matchMedia("(pointer: coarse)").matches;
    setOk(!reduce && !coarse);
  }, [reduce]);

  useEffect(() => {
    setWarm(false);
    if (!ok || !isHome) return;
    type IdleWindow = Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    const w = window as IdleWindow;
    if (w.requestIdleCallback) {
      const id = w.requestIdleCallback(() => setWarm(true), { timeout: 1200 });
      return () => w.cancelIdleCallback?.(id);
    }
    const id = window.setTimeout(() => setWarm(true), 600);
    return () => window.clearTimeout(id);
  }, [ok, isHome]);

  if (!ok || !isHome || !warm) return null;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 1.12 }}
      animate={burst ? { opacity: 0.62, scale: 1 } : { opacity: 0, scale: 1.12 }}
      transition={{ duration: 0.6, delay: burst ? 0.15 : 0, ease: [0.16, 1, 0.3, 1] }}
      className="pointer-events-none fixed inset-0 z-[-1]"
    >
      <PixelBlast
        variant="circle"
        pixelSize={6}
        color="#E8451C"
        patternScale={3}
        patternDensity={1}
        enableRipples={false}
        speed={0.45}
        edgeFade={0.2}
        transparent
        visible={burst}
      />
    </motion.div>
  );
}
