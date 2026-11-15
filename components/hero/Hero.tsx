"use client";

import { motion, useReducedMotion } from "motion/react";
import { HeroPortrait } from "./HeroPortrait";
import { Button } from "@/components/ui/Button";
import { SquigglyText } from "@/components/ui/squiggly-text";
import { useBurst } from "@/components/BurstContext";
import { site } from "@/lib/content";

const ease = [0.16, 1, 0.3, 1] as const;

export function Hero() {
  const reduce = useReducedMotion();
  const { burst } = useBurst();

  const fade = (delay: number) => ({
    initial: reduce ? false : { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.9, delay, ease },
  });

  return (
    <section id="top" className="relative min-h-[100dvh] w-full overflow-hidden">
      {/* DESKTOP portrait — PINNED to the viewport so it never scrolls with the
          page. Stays mounted for the life of the page and just fades on
          burst; unmounting it (the old AnimatePresence approach) re-ran its
          full pixelation setup — image decode, getImageData, per-cell
          sampling — on every single scroll up/down, which measured as the
          actual "reassemble" stutter under throttled-CPU testing. */}
      <motion.div
        initial={reduce ? false : { opacity: 0 }}
        animate={{ opacity: burst ? 0 : 1 }}
        transition={{ duration: burst ? 0.16 : 0.5, delay: burst ? 0 : 0.3, ease }}
        style={{ pointerEvents: burst ? "none" : undefined }}
        className="fixed inset-y-0 right-0 z-0 hidden h-[100dvh] w-[52%] md:block"
      >
        <HeroPortrait paused={burst} />
      </motion.div>

      <div className="relative z-10 mx-auto flex min-h-[100dvh] max-w-[1500px] flex-col justify-center px-6 pt-28 pb-12 sm:px-10 md:pt-24">
        <div className="mx-auto max-w-2xl text-center md:mx-0 md:text-left">
          <motion.p {...fade(0.15)} className="label mb-6 text-sm md:text-base">
            {site.eyebrow}
          </motion.p>

          <motion.h1
            initial={reduce ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.25, ease }}
            className="text-[clamp(4.5rem,19vw,9rem)] font-bold leading-[0.86] tracking-[-0.04em] text-ink-deep md:text-[clamp(4rem,15vw,13rem)]"
          >
            <SquigglyText as="div" scale={[3, 5]} stepDuration={90} className="block">
              {site.firstName}
            </SquigglyText>
            <SquigglyText as="div" scale={[3, 5]} stepDuration={90} className="block text-flame">
              {site.lastName}
            </SquigglyText>
          </motion.h1>

          <motion.p
            {...fade(0.6)}
            className="mx-auto mt-8 max-w-xl text-xl leading-relaxed text-ink-soft md:mx-0 md:text-2xl"
          >
            {site.tagline}
          </motion.p>

          <motion.div {...fade(0.75)} className="mt-10 flex flex-wrap items-center justify-center gap-5 md:justify-start">
            <Button href="/#work">See the work</Button>
            <span className="font-mono text-sm text-ink-faint">{site.role}</span>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
