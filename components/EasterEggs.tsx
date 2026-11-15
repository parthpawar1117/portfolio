"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";

/* Site-wide easter eggs for the people who poke:
   - a styled console greeting (devs open the console first)
   - the Konami code
   - typing "sudo" or "ping" anywhere
   Each fires a small mono toast + a one-shot flame flash. */
export function EasterEggs() {
  const [toast, setToast] = useState<string | null>(null);
  const [flash, setFlash] = useState(false);

  useEffect(() => {
    console.log(
      "%c  Parth Pawar  ",
      "background:#16305E;color:#F7E7C8;font-weight:700;font-size:16px;padding:6px 10px;border-radius:6px",
    );
    console.log(
      "%cPoking around? Good instinct. Say hi → parthpawarsnap11@gmail.com",
      "color:#E8451C;font-size:12px",
    );
    console.log("%cp.s. the Konami code works. and try typing 'sudo'.", "color:#8794b4;font-size:11px");

    const fire = (msg: string) => {
      setToast(msg);
      setFlash(true);
      window.clearTimeout((fire as unknown as { t?: number }).t);
      (fire as unknown as { t?: number }).t = window.setTimeout(() => {
        setToast(null);
        setFlash(false);
      }, 3200);
    };

    const konami = [
      "arrowup", "arrowup", "arrowdown", "arrowdown",
      "arrowleft", "arrowright", "arrowleft", "arrowright", "b", "a",
    ];
    let ki = 0;
    let buf = "";

    const onKey = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      // konami
      if (k === konami[ki]) {
        ki++;
        if (ki === konami.length) {
          ki = 0;
          fire("System nominal. You found the backdoor.");
        }
      } else {
        ki = k === konami[0] ? 1 : 0;
      }
      // typed words
      if (k.length === 1) {
        buf = (buf + k).slice(-8);
        if (buf.endsWith("sudo")) fire("You already have root here.");
        else if (buf.endsWith("ping")) fire("pong. 0% packet loss.");
        else if (buf.endsWith("parth")) fire("That's me. Hi.");
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <>
      <AnimatePresence>
        {flash && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 0.18, 0] }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.7, ease: "easeOut" }}
            className="pointer-events-none fixed inset-0 z-[290] bg-flame"
          />
        )}
      </AnimatePresence>
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 24 }}
            transition={{ type: "spring", stiffness: 300, damping: 24 }}
            className="fixed bottom-6 left-1/2 z-[300] -translate-x-1/2 rounded-full border border-ink/15 bg-paper-soft px-6 py-3 font-mono text-sm text-ink shadow-[0_10px_40px_rgba(22,48,94,0.18)]"
          >
            <span className="mr-2 text-flame">&#9679;</span>
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
