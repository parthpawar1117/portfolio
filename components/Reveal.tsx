"use client";

import { useEffect, useRef, type ElementType, type ReactNode, type CSSProperties } from "react";

/**
 * Marks its element data-in="true" the first time it scrolls into view.
 * The CSS in globals.css (and section styles) decides what that animates.
 */
export default function Reveal({
  as: Tag = "div",
  id,
  children,
  className,
  index = 0,
  threshold = 0.2,
  style,
}: {
  as?: ElementType;
  id?: string;
  children: ReactNode;
  className?: string;
  index?: number;
  threshold?: number;
  style?: CSSProperties;
}) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.dataset.in = "true";
          io.disconnect();
        }
      },
      { threshold },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [threshold]);

  return (
    <Tag ref={ref} id={id} data-reveal="" className={className} style={{ ...style, "--i": index } as CSSProperties}>
      {children}
    </Tag>
  );
}
