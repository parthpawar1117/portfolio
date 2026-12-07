/* Real formulas behind the live project diagrams. The diagrams animate
   simulated inputs, but the math they run is the projects' actual math. */

/** FeeReflex: arbitrage-direction swaps pay base + 60% × (gap − base), capped at 5%. */
export function reflexFee(gap: number, base = 0.003, k = 0.6, cap = 0.05): number {
  if (gap <= base) return base;
  return Math.min(cap, base + k * (gap - base));
}

/** CyberSentinel's six scanners and their weights in the posture index. */
export const SCANNERS = [
  { key: "tls", label: "TLS", weight: 0.25 },
  { key: "headers", label: "Headers", weight: 0.2 },
  { key: "cookies", label: "Cookies", weight: 0.15 },
  { key: "cors", label: "CORS", weight: 0.15 },
  { key: "email", label: "SPF/DMARC", weight: 0.15 },
  { key: "recon", label: "Recon", weight: 0.1 },
] as const;

export type ScannerKey = (typeof SCANNERS)[number]["key"];

/** Weighted Security Posture Index, 0..100. */
export function postureIndex(scores: Partial<Record<string, number>>): number {
  let sum = 0;
  let w = 0;
  for (const s of SCANNERS) {
    sum += (scores[s.key] ?? 0) * s.weight;
    w += s.weight;
  }
  return Math.round(sum / w);
}

export function grade(score: number): "A" | "B" | "C" | "D" | "F" {
  if (score >= 90) return "A";
  if (score >= 80) return "B";
  if (score >= 70) return "C";
  if (score >= 60) return "D";
  return "F";
}

/** Why Did My Bag Move?: market = β×M, sector = S − M, residual = the rest. */
export function decompose({ coin, market, sector, beta }: { coin: number; market: number; sector: number; beta: number }) {
  const m = beta * market;
  const s = sector - market;
  return { market: m, sector: s, residual: coin - m - s };
}

/* --- QuantumVault: Winternitz (w = 16) digits ----------------------------- */
const WOTS_W = 16;
/** 64 message digits (0–15) plus the 3-digit base-16 checksum Σ(15 − d), max 960 < 16³. */
export function wotsDigits(msg: number[]): number[] {
  const sum = msg.reduce((a, d) => a + (WOTS_W - 1 - d), 0);
  return [...msg, (sum >> 8) & 15, (sum >> 4) & 15, sum & 15];
}
