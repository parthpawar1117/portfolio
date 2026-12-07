import { describe, expect, it } from "vitest";
import { INKS, inkWeights, sampleHalftone } from "@/lib/halftone";

function image(w: number, h: number, f: (x: number, y: number) => readonly number[]) {
  const data = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const [r, g, b] = f(x, y);
      const i = (y * w + x) * 4;
      data[i] = r;
      data[i + 1] = g;
      data[i + 2] = b;
      data[i + 3] = 255;
    }
  }
  return data;
}

describe("inkWeights", () => {
  it("recovers pure inks", () => {
    expect(inkWeights(INKS.navy)[0]).toBeCloseTo(1, 1);
    expect(inkWeights(INKS.orange)[1]).toBeCloseTo(1, 1);
    expect(inkWeights(INKS.paper)[2]).toBeCloseTo(1, 1);
  });

  it("splits a 50/50 navy–paper mix and always sums to 1", () => {
    const mixC = INKS.navy.map((v, i) => (v + INKS.paper[i]) / 2);
    const [n, o, p] = inkWeights(mixC);
    expect(n).toBeCloseTo(0.5, 1);
    expect(p).toBeCloseTo(0.5, 1);
    expect(n + o + p).toBeCloseTo(1, 6);
    expect(o).toBeGreaterThanOrEqual(0);
  });
});

describe("sampleHalftone", () => {
  // 100x100 paper; a navy ring (x,y in 20..80) with a paper hole (40..60) and an orange dot.
  const W = 100;
  const data = image(W, W, (x, y) => {
    const ring = x >= 20 && x < 80 && y >= 20 && y < 80;
    const hole = x >= 40 && x < 60 && y >= 40 && y < 60;
    if (ring && !hole) return x >= 70 && y >= 70 ? INKS.orange : INKS.navy;
    return INKS.paper;
  });
  const g = sampleHalftone(data, W, W, 20, 0); // 5 px cells, no dropout

  it("removes edge-connected paper but keeps paper enclosed by the subject", () => {
    // ring = 12x12 cells minus 4x4 hole = 128 ink cells + 16 enclosed paper cells
    expect(g.cells).toHaveLength(144);
    expect(g.cells.filter((c) => c.p > 0.8)).toHaveLength(16);
  });

  it("normalises positions to the subject's bounding box", () => {
    expect(Math.min(...g.cells.map((c) => c.x))).toBeCloseTo(0);
    expect(Math.max(...g.cells.map((c) => c.x))).toBeLessThan(1);
    expect(g.aspect).toBeCloseTo(1);
    expect(g.cols).toBe(12);
  });

  it("keeps ink identity per cell", () => {
    expect(g.cells.filter((c) => c.o > 0.8).length).toBeGreaterThan(0);
    expect(g.cells.filter((c) => c.n > 0.8).length).toBeGreaterThan(100);
  });

  it("is deterministic, including dropout", () => {
    const a = sampleHalftone(data, W, W, 20, 0.5);
    const b = sampleHalftone(data, W, W, 20, 0.5);
    expect(a.cells.map((c) => c.drop)).toEqual(b.cells.map((c) => c.drop));
    expect(a.cells.some((c) => c.drop)).toBe(true);
  });
});
