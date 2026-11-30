import { describe, expect, it } from "vitest";
import { lossCurve, toPath } from "@/lib/curve";

describe("lossCurve", () => {
  it("is deterministic for a seed", () => {
    expect(lossCurve(50, 7)).toEqual(lossCurve(50, 7));
  });

  it("returns n values in (0, 1] that trend downward", () => {
    const v = lossCurve(80, 3);
    expect(v).toHaveLength(80);
    v.forEach((x) => {
      expect(x).toBeGreaterThan(0);
      expect(x).toBeLessThanOrEqual(1);
    });
    const head = v.slice(0, 10).reduce((a, b) => a + b) / 10;
    const tail = v.slice(-10).reduce((a, b) => a + b) / 10;
    expect(head).toBeGreaterThan(tail * 2);
  });
});

describe("toPath", () => {
  it("draws a polyline across the full width, high loss near the top", () => {
    const d = toPath([1, 0.5, 0], 200, 100);
    expect(d).toBe("M0.0,0.0 L100.0,50.0 L200.0,100.0");
  });

  it("returns an empty path for no data", () => {
    expect(toPath([], 10, 10)).toBe("");
  });
});
