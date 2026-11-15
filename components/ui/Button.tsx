"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { Magnetic } from "./Magnetic";

/* Tactile pill button. Solid = navy fill / paper text (contrast-safe).
   Ghost = navy outline. Spring hover, physical press on :active. */

const spring = { type: "spring" as const, stiffness: 400, damping: 22 };

type Props = {
  href: string;
  children: React.ReactNode;
  variant?: "solid" | "ghost";
  external?: boolean;
};

export function Button({ href, children, variant = "solid", external }: Props) {
  const base =
    "group relative inline-flex items-center gap-2.5 rounded-full px-6 py-3.5 text-[0.95rem] font-medium transition-all duration-300 will-change-transform";
  // flame stays a graphic accent (offset misprint shadow / border), never a
  // small-text fill — navy fills keep AA contrast bulletproof.
  const styles =
    variant === "solid"
      ? "bg-ink text-paper-soft shadow-[0.18rem_0.24rem_0_rgba(22,48,94,0.18)] hover:bg-ink-deep hover:shadow-[0.4rem_0.5rem_0_var(--color-flame)]"
      : "border border-ink/25 text-ink hover:border-flame";

  const inner = (
    <motion.span
      whileHover={{ y: -2 }}
      whileTap={{ scale: 0.97, y: 0 }}
      transition={spring}
      className={`${base} ${styles}`}
    >
      {children}
      <svg
        width="15"
        height="15"
        viewBox="0 0 16 16"
        fill="none"
        className="transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-1"
        aria-hidden
      >
        <path
          d="M3 8h9M8 4l4 4-4 4"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </motion.span>
  );

  return (
    <Magnetic strength={0.4} className="inline-block">
      {external ? (
        <a href={href} target="_blank" rel="noopener noreferrer">
          {inner}
        </a>
      ) : (
        <Link href={href}>{inner}</Link>
      )}
    </Magnetic>
  );
}
