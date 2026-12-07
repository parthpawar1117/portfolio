import { describe, expect, it } from "vitest";
import { decompose, grade, postureIndex, reflexFee, SCANNERS, wotsDigits } from "@/lib/sim";

describe("reflexFee (FeeReflex hook formula)", () => {
  it("charges the base fee when the gap is below base", () => {
    expect(reflexFee(0)).toBeCloseTo(0.003);
    expect(reflexFee(0.002)).toBeCloseTo(0.003);
  });

  it("charges base + 60% of the gap above base", () => {
    expect(reflexFee(0.013)).toBeCloseTo(0.003 + 0.6 * 0.01);
  });

  it("caps at 5%", () => {
    expect(reflexFee(0.5)).toBeCloseTo(0.05);
  });
});

describe("postureIndex (CyberSentinel)", () => {
  it("is 100 when every scanner passes and 0 when all fail", () => {
    const all = (v: number) => Object.fromEntries(SCANNERS.map((s) => [s.key, v]));
    expect(postureIndex(all(100))).toBe(100);
    expect(postureIndex(all(0))).toBe(0);
  });

  it("weights TLS more heavily than recon", () => {
    const base = Object.fromEntries(SCANNERS.map((s) => [s.key, 100]));
    const tlsFail = postureIndex({ ...base, tls: 0 });
    const reconFail = postureIndex({ ...base, recon: 0 });
    expect(tlsFail).toBeLessThan(reconFail);
  });

  it("maps scores to letter grades", () => {
    expect(grade(95)).toBe("A");
    expect(grade(85)).toBe("B");
    expect(grade(72)).toBe("C");
    expect(grade(61)).toBe("D");
    expect(grade(20)).toBe("F");
  });
});

describe("decompose (Why Did My Bag Move?)", () => {
  it("splits a coin move into market, sector and residual that sum exactly", () => {
    const d = decompose({ coin: -0.062, market: -0.03, sector: -0.045, beta: 1.2 });
    expect(d.market).toBeCloseTo(-0.036);
    expect(d.sector).toBeCloseTo(-0.015);
    expect(d.market + d.sector + d.residual).toBeCloseTo(-0.062, 10);
  });
});

describe("wotsDigits (QuantumVault, w = 16)", () => {
  it("appends a 3-digit base-16 checksum of (15 − d) to the 64 message digits", () => {
    const zeros = wotsDigits(Array(64).fill(0)); // checksum 64·15 = 960 = 0x3C0
    expect(zeros).toHaveLength(67);
    expect(zeros.slice(64)).toEqual([3, 12, 0]);
    expect(wotsDigits(Array(64).fill(15)).slice(64)).toEqual([0, 0, 0]);
  });
});
