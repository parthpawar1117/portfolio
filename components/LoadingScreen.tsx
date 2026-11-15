"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { LoaderThree } from "@/components/ui/loader";
import { site } from "@/lib/content";

/* First-open loading screen (~2.6s), once per session. Covers the page on the
   very first paint — a bold lightning bolt fills with flame while the wordmark
   settles in beneath it. */
export function LoadingScreen() {
  const [show, setShow] = useState(true);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (sessionStorage.getItem("pp-loaded")) {
      setShow(false);
      return;
    }
    document.body.style.overflow = "hidden";
    const t = setTimeout(() => {
      setShow(false);
      sessionStorage.setItem("pp-loaded", "1");
      document.body.style.overflow = "";
    }, 2600);
    return () => {
      clearTimeout(t);
      document.body.style.overflow = "";
    };
  }, []);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="fixed inset-0 z-[200] grid place-items-center bg-paper"
        >
          <div className="grain pointer-events-none absolute inset-0" aria-hidden />
          <div className="relative flex flex-col items-center gap-8">
            <LoaderThree size={132} />
            <div className="overflow-hidden">
              <motion.span
                initial={{ y: "110%" }}
                animate={{ y: 0 }}
                transition={{ duration: 0.8, delay: 0.5, ease: [0.16, 1, 0.3, 1] }}
                className="block font-display text-3xl font-bold tracking-[-0.02em] text-ink-deep md:text-4xl"
              >
                {site.name}
              </motion.span>
            </div>
            <motion.span
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.9 }}
              className="label"
            >
              {site.eyebrow}
            </motion.span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
