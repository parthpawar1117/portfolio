"use client";

import { motion, useReducedMotion, type Variants } from "motion/react";

/* Masked word-rise reveal (React Bits "Split Text" family). One observer on the
   parent drives a staggered rise of the words, so it fires reliably in view. */

const ease = [0.16, 1, 0.3, 1] as const;

export function SplitText({
  text,
  className,
  delay = 0,
  stagger = 0.06,
  duration = 0.8,
  inView = false,
  as: Tag = "span",
}: {
  text: string;
  className?: string;
  delay?: number;
  stagger?: number;
  duration?: number;
  inView?: boolean;
  as?: "span" | "h1" | "h2" | "h3";
}) {
  const reduce = useReducedMotion();
  const words = text.split(" ");
  const Comp = Tag as React.ElementType;

  if (reduce) return <Comp className={className}>{text}</Comp>;

  const container: Variants = {
    hidden: {},
    visible: { transition: { staggerChildren: stagger, delayChildren: delay } },
  };
  const word: Variants = {
    hidden: { y: "115%" },
    visible: { y: "0%", transition: { duration, ease } },
  };

  const trigger = inView
    ? { whileInView: "visible" as const, viewport: { once: true, amount: 0.35 } }
    : { animate: "visible" as const };

  return (
    <Comp className={className}>
      <motion.span
        aria-label={text}
        variants={container}
        initial="hidden"
        {...trigger}
        style={{ display: "inline" }}
      >
        {words.map((w, i) => (
          <span
            key={i}
            aria-hidden
            className="inline-block overflow-hidden pb-[0.14em] align-top"
            style={{ marginBottom: "-0.14em" }}
          >
            <motion.span className="inline-block" variants={word}>
              {w}
              {i < words.length - 1 ? " " : ""}
            </motion.span>
          </span>
        ))}
      </motion.span>
    </Comp>
  );
}
