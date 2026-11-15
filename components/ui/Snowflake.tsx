/* Parth's mark — an orange snowflake. Inherits currentColor unless overridden. */
export function Snowflake({
  size = 26,
  className = "",
}: {
  size?: number;
  className?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden
      className={className}
    >
      <g stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
        <line x1="12" y1="2.5" x2="12" y2="21.5" />
        <line x1="3.77" y1="7.25" x2="20.23" y2="16.75" />
        <line x1="20.23" y1="7.25" x2="3.77" y2="16.75" />
        <path d="M12 2.5 l-1.9 2 M12 2.5 l1.9 2" />
        <path d="M12 21.5 l-1.9 -2 M12 21.5 l1.9 -2" />
        <path d="M20.23 7.25 l-2.7 -0.3 M20.23 7.25 l-0.3 2.7" />
        <path d="M3.77 16.75 l2.7 0.3 M3.77 16.75 l0.3 -2.7" />
        <path d="M3.77 7.25 l2.7 -0.3 M3.77 7.25 l0.3 2.7" />
        <path d="M20.23 16.75 l-2.7 0.3 M20.23 16.75 l-0.3 -2.7" />
      </g>
    </svg>
  );
}
