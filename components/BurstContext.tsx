"use client";

import { createContext, useContext, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { useScroll, useMotionValueEvent } from "motion/react";

/* Shared "burst" state, HOME PAGE ONLY. Once the user scrolls past the hero the
   photo pops into particles and the pixel field takes over. On every other
   route burst stays false, so the particle background never appears there. */
const BurstCtx = createContext<{ burst: boolean }>({ burst: false });
export const useBurst = () => useContext(BurstCtx);

export function BurstProvider({ children }: { children: React.ReactNode }) {
  const [burst, setBurst] = useState(false);
  const pathname = usePathname();
  const isHome = pathname === "/";
  const enter = useRef(700);
  const exit = useRef(560);
  const { scrollY } = useScroll();

  useEffect(() => {
    const h = window.innerHeight;
    enter.current = h * 0.55;
    exit.current = h * 0.38;
  }, []);

  // leaving the home page always clears the burst
  useEffect(() => {
    if (!isHome) setBurst(false);
  }, [isHome]);

  useMotionValueEvent(scrollY, "change", (y) => {
    if (!isHome) return;
    setBurst((prev) => {
      if (!prev && y > enter.current) return true;
      if (prev && y < exit.current) return false;
      return prev;
    });
  });

  return (
    <BurstCtx.Provider value={{ burst: isHome && burst }}>{children}</BurstCtx.Provider>
  );
}
