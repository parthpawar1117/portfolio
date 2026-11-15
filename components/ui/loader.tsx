"use client";

import { motion } from "motion/react";

/* Lightning loader — a bold bolt that draws its outline, then floods with flame,
   on a soft pulsing loop. Themed to the risograph palette. */
export const LoaderThree = ({ size = 120 }: { size?: number }) => {
  return (
    <motion.svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="text-flame"
      initial={{ scale: 0.96 }}
      animate={{ scale: [0.96, 1.04, 0.96] }}
      transition={{ duration: 1.6, ease: "easeInOut", repeat: Infinity }}
      style={{ filter: "drop-shadow(0.14rem 0.16rem 0 rgba(22,48,94,0.22))" }}
    >
      <motion.path
        d="M13 3l0 7l6 0l-8 11l0 -7l-6 0l8 -11"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
        initial={{ pathLength: 0, fill: "rgba(232,69,28,0)" }}
        animate={{
          pathLength: [0, 1, 1],
          fill: ["rgba(232,69,28,0)", "rgba(232,69,28,0)", "rgba(232,69,28,1)"],
        }}
        transition={{
          duration: 1.6,
          ease: "easeInOut",
          times: [0, 0.6, 1],
          repeat: Infinity,
          repeatType: "loop",
        }}
      />
    </motion.svg>
  );
};
