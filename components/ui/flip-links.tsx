import React from "react";

/* Letter flip-up link. Inherits color (set text-* on the element or a parent). */
export const FlipLink = ({
  children,
  href,
  className = "",
  style,
  external = true,
}: {
  children: string;
  href: string;
  className?: string;
  style?: React.CSSProperties;
  external?: boolean;
}) => {
  return (
    <a
      href={href}
      target={external && !href.startsWith("mailto") ? "_blank" : undefined}
      rel={external ? "noopener noreferrer" : undefined}
      style={style}
      className={`group relative block overflow-hidden whitespace-nowrap font-display font-black uppercase leading-[0.85] ${className}`}
    >
      <div className="flex">
        {children.split("").map((letter, i) => (
          <span
            key={i}
            className="inline-block transition-transform duration-300 ease-in-out group-hover:-translate-y-[110%]"
            style={{ transitionDelay: `${i * 25}ms` }}
          >
            {letter === " " ? " " : letter}
          </span>
        ))}
      </div>
      <div className="absolute inset-0 flex text-flame">
        {children.split("").map((letter, i) => (
          <span
            key={i}
            className="inline-block translate-y-[110%] transition-transform duration-300 ease-in-out group-hover:translate-y-0"
            style={{ transitionDelay: `${i * 25}ms` }}
          >
            {letter === " " ? " " : letter}
          </span>
        ))}
      </div>
    </a>
  );
};
