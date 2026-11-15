/* Topic-specific animated marks, one per project. Composed to fill the frame
   (not a lonely icon in the middle). Pure SVG + CSS keyframes. */

const INK = "var(--color-ink)";
const FLAME = "var(--color-flame)";
const PAPER = "var(--color-paper-soft)";

const svgProps = {
  viewBox: "0 0 400 200",
  className: "h-full w-full",
  preserveAspectRatio: "xMidYMid meet",
  style: { overflow: "hidden" as const },
} as const;

function Pipeline() {
  return (
    <svg {...svgProps} role="img" aria-label="deployment topology">
      {/* edges */}
      <g stroke={INK} strokeWidth="2.5" opacity="0.3" fill="none">
        <path d="M60 100 H165" />
        <path d="M195 100 C 250 100 250 55 320 55" />
        <path d="M195 100 H320" />
        <path d="M195 100 C 250 100 250 145 320 145" />
      </g>
      {/* source + build */}
      <circle cx="60" cy="100" r="16" fill={INK} />
      <circle cx="60" cy="100" r="6" fill={PAPER} />
      <circle cx="180" cy="100" r="20" fill={INK} />
      <circle cx="180" cy="100" r="7" fill={FLAME} />
      {/* runtime services */}
      {[
        [320, 55],
        [320, 100],
        [320, 145],
      ].map(([x, y], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r="13" fill={PAPER} stroke={INK} strokeWidth="2.5" />
          <circle cx={x} cy={y} r="4.5" fill={i === 1 ? FLAME : INK} />
        </g>
      ))}
      {/* travelling deploy pulse */}
      <circle
        cx="60"
        cy="100"
        r="5.5"
        fill={FLAME}
        style={{
          transformBox: "view-box",
          transformOrigin: "center",
          animation: "motifTravel 2.6s cubic-bezier(0.5,0,0.5,1) infinite",
        }}
      />
    </svg>
  );
}

function Waveform() {
  const count = 23;
  const mid = (count - 1) / 2;
  const bars = Array.from({ length: count });
  return (
    <svg {...svgProps} role="img" aria-label="voice waveform">
      {bars.map((_, i) => {
        const t = i / (count - 1);
        const env = Math.sin(t * Math.PI); // symmetric envelope, taller in the middle
        const step = Math.abs(i - mid); // mirror-symmetric detail
        const h = 26 + env * 128 * (0.72 + 0.28 * (step % 3) / 2);
        return (
          <rect
            key={i}
            className="motif-el"
            x={14 + i * 16.4}
            y={100 - h / 2}
            width="8"
            height={h}
            rx="4"
            fill={step % 3 === 0 ? FLAME : INK}
            style={{
              transformOrigin: "center",
              animation: `motifBar ${1 + (step % 4) * 0.16}s ease-in-out infinite`,
              animationDelay: `${(step % 6) * 0.08}s`,
            }}
          />
        );
      })}
    </svg>
  );
}

function ZeroTrust() {
  // everything is centred on the origin (200,100) and symmetric about it
  return (
    <svg {...svgProps} role="img" aria-label="zero-trust perimeter">
      <g transform="translate(200,100)">
        {/* static outer perimeter + evenly spaced ticks */}
        <circle r="82" fill="none" stroke={INK} strokeWidth="1.5" opacity="0.16" />
        {Array.from({ length: 12 }).map((_, i) => {
          const a = (i / 12) * Math.PI * 2;
          return <circle key={i} cx={Math.cos(a) * 82} cy={Math.sin(a) * 82} r="2.6" fill={INK} opacity="0.4" />;
        })}
        {/* concentric pulse rings, centred on the shield */}
        {[0, 1, 2].map((i) => (
          <circle
            key={i}
            className="motif-el"
            r="44"
            fill="none"
            stroke={FLAME}
            strokeWidth="2.5"
            style={{ animation: "motifRing 3s ease-out infinite", animationDelay: `${i}s` }}
          />
        ))}
        {/* shield — vertically centred bounding box (-60..60) */}
        <path
          d="M0 -60 L48 -42 V4 C48 38 26 54 0 62 C-26 54 -48 38 -48 4 V-42 Z"
          fill={INK}
        />
        {/* padlock, centred in the shield body */}
        <path d="M-11 -4 v-11 a11 11 0 0 1 22 0 v11" fill="none" stroke={PAPER} strokeWidth="5" />
        <rect x="-17" y="-4" width="34" height="30" rx="6" fill={PAPER} />
        <circle cx="0" cy="8" r="4" fill={FLAME} />
        <rect x="-2.5" y="10" width="5" height="10" rx="2.5" fill={FLAME} />
      </g>
    </svg>
  );
}

function Graph() {
  // radially symmetric: a hub with an evenly-spaced ring
  const cx = 200;
  const cy = 100;
  const R = 74;
  const ring = Array.from({ length: 8 }, (_, k) => {
    const a = (k / 8) * Math.PI * 2 - Math.PI / 2;
    return [cx + Math.cos(a) * R, cy + Math.sin(a) * R] as const;
  });
  return (
    <svg {...svgProps} role="img" aria-label="knowledge graph">
      <g stroke={INK} strokeWidth="1.6" opacity="0.25">
        {ring.map(([x, y], k) => (
          <line key={`h${k}`} x1={cx} y1={cy} x2={x} y2={y} />
        ))}
        {ring.map(([x, y], k) => {
          const [nx, ny] = ring[(k + 1) % ring.length];
          return <line key={`p${k}`} x1={x} y1={y} x2={nx} y2={ny} />;
        })}
      </g>
      {ring.map(([x, y], k) => (
        <circle
          key={k}
          className="motif-el"
          cx={x}
          cy={y}
          r={k % 2 === 0 ? 8 : 6}
          fill={k % 2 === 0 ? INK : FLAME}
          style={{ transformOrigin: "center", animation: "motifPulse 2.6s ease-in-out infinite", animationDelay: `${(k % 4) * 0.3}s` }}
        />
      ))}
      <circle cx={cx} cy={cy} r="13" fill={FLAME} />
      <circle cx={cx} cy={cy} r="5.5" fill={PAPER} />
    </svg>
  );
}

function Dag() {
  const nodes: [number, number, boolean][] = [
    [40, 100, false],
    [150, 55, false],
    [150, 145, false],
    [260, 100, false],
    [360, 100, true],
  ];
  const arrows = [
    [0, 1], [0, 2], [1, 3], [2, 3], [3, 4],
  ];
  return (
    <svg {...svgProps} role="img" aria-label="workflow DAG">
      <defs>
        <marker id="mv-arrow" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
          <path d="M0 0 L6 3 L0 6 z" fill={INK} opacity="0.55" />
        </marker>
      </defs>
      {arrows.map(([a, b], i) => (
        <line
          key={i}
          x1={nodes[a][0] + 22}
          y1={nodes[a][1]}
          x2={nodes[b][0] - 24}
          y2={nodes[b][1]}
          stroke={INK}
          strokeWidth="2"
          opacity="0.4"
          markerEnd="url(#mv-arrow)"
        />
      ))}
      {nodes.map(([x, y, flame], i) => (
        <g key={i}>
          <rect x={x - 22} y={y - 20} width="44" height="40" rx="9" fill={flame ? FLAME : PAPER} stroke={INK} strokeWidth="2.5" />
          <circle
            className="motif-el"
            cx={x}
            cy={y}
            r="6"
            fill={flame ? PAPER : INK}
            style={{ transformOrigin: "center", animation: "motifPulse 2.3s ease-in-out infinite", animationDelay: `${i * 0.35}s` }}
          />
        </g>
      ))}
    </svg>
  );
}

function Health() {
  const d = "M0 120 H60 L86 120 L104 54 L128 176 L150 120 H210 L236 120 L254 74 L276 168 L296 120 H360 L386 120 H400";
  return (
    <svg {...svgProps} role="img" aria-label="health sparkline">
      {/* grid */}
      <g stroke={INK} strokeWidth="1" opacity="0.1">
        {[40, 80, 120, 160].map((y) => (
          <line key={y} x1="0" y1={y} x2="400" y2={y} />
        ))}
      </g>
      <line x1="0" y1="120" x2="400" y2="120" stroke={INK} strokeWidth="1.5" opacity="0.25" />
      <path
        d={d}
        fill="none"
        stroke={FLAME}
        strokeWidth="3.5"
        strokeLinejoin="round"
        strokeLinecap="round"
        strokeDasharray="900"
        style={{ animation: "motifDraw 3.2s ease-in-out infinite" }}
      />
      <circle cx="104" cy="54" r="5" fill={INK} />
      <circle cx="254" cy="74" r="5" fill={INK} />
    </svg>
  );
}

function MaskAnim() {
  // AdvanceMask: dusty air drifts in from both sides, gets pulled into the
  // filter vent where the brushless fan spins, and clean air pulses back out.
  // The whole mask "breathes" gently. Centred on (200,100).
  const left = [62, 88, 114, 140];
  const right = [74, 100, 126, 152];
  const blades = Array.from({ length: 5 });
  return (
    <svg {...svgProps} role="img" aria-label="AdvanceMask filtering the air">
      {/* incoming dusty air, left + right */}
      {left.map((y, i) => (
        <circle
          key={`l${i}`}
          cx="18"
          cy={y}
          r={i % 2 ? 3 : 4}
          fill={INK}
          opacity="0.55"
          style={{ animation: "maskInL 2.6s ease-in infinite", animationDelay: `${i * 0.55}s` }}
        />
      ))}
      {right.map((y, i) => (
        <circle
          key={`r${i}`}
          cx="382"
          cy={y}
          r={i % 2 ? 4 : 3}
          fill={INK}
          opacity="0.55"
          style={{ animation: "maskInR 2.6s ease-in infinite", animationDelay: `${i * 0.55 + 0.3}s` }}
        />
      ))}

      {/* breathing mask */}
      <g style={{ transformBox: "view-box", transformOrigin: "200px 100px", animation: "maskBreath 3.2s ease-in-out infinite" }}>
        {/* straps */}
        <g stroke={INK} strokeWidth="4" fill="none" strokeLinecap="round">
          <path d="M134 74 C 110 66 100 60 92 52" />
          <path d="M134 126 C 110 134 100 140 92 148" />
          <path d="M266 74 C 290 66 300 60 308 52" />
          <path d="M266 126 C 290 134 300 140 308 148" />
        </g>
        {/* body */}
        <path
          d="M132 72 C132 46 166 36 200 36 C234 36 268 46 268 72 L268 122 C268 152 236 168 200 168 C164 168 132 152 132 122 Z"
          fill={INK}
        />
        {/* pleats */}
        <g stroke={PAPER} strokeWidth="2" opacity="0.22" strokeLinecap="round">
          <path d="M146 62 C 170 54 230 54 254 62" fill="none" />
          <path d="M144 146 C 170 156 230 156 256 146" fill="none" />
        </g>
        {/* filter vent */}
        <circle cx="200" cy="104" r="30" fill={FLAME} />
        <circle cx="200" cy="104" r="22" fill={PAPER} />
        <g transform="translate(200,104)">
          <g
            className="motif-el"
            style={{ transformBox: "fill-box", transformOrigin: "center", animation: "motifSpin 1.6s linear infinite" }}
          >
            {/* invisible ring keeps the spin centred on the hub */}
            <circle r="20" fill="none" />
            {blades.map((_, i) => (
              <path
                key={i}
                d="M0 0 C 4 -7 13 -14 19 -10 C 15 -5 8 -2 0 0 Z"
                fill={INK}
                transform={`rotate(${(i / blades.length) * 360})`}
              />
            ))}
          </g>
          <circle r="4.5" fill={FLAME} />
        </g>
      </g>

      {/* clean air pulsing out of the vent */}
      <g transform="translate(200,104)">
        {[0, 1, 2].map((i) => (
          <circle
            key={i}
            className="motif-el"
            r="34"
            fill="none"
            stroke={FLAME}
            strokeWidth="2"
            style={{ animation: "motifRing 2.4s ease-out infinite", animationDelay: `${i * 0.8}s` }}
          />
        ))}
      </g>
    </svg>
  );
}

const MOTIFS: Record<string, () => React.JSX.Element> = {
  zyphron: Pipeline,
  "eeg-analysis": Waveform,
  "totp-authenticator": ZeroTrust,
  advancemask: MaskAnim,
  campusfix: Dag,
  libraiq: Health,
  graph: Graph,
};

export function ProjectMotif({ slug, className = "" }: { slug: string; className?: string }) {
  const Motif = MOTIFS[slug] ?? Pipeline;
  return (
    <div
      className={`relative overflow-hidden rounded-[16px] bg-paper-soft ${className}`}
      style={{ boxShadow: "0.5rem 0.6rem 0 rgba(22,48,94,0.12)" }}
    >
      <div className="halftone pointer-events-none absolute inset-0 opacity-[0.06]" aria-hidden />
      {/* the SVG scales to fit BOTH dimensions (meet), so short banners never
          clip the motif — it always sits fully inside the paper window */}
      <div className="absolute inset-0 flex items-center justify-center p-5 md:p-8">
        <Motif />
      </div>
    </div>
  );
}
