import { describe, expect, it } from "vitest";
import { agglomerate, cutTree, dendrogramLayout, type Pt } from "@/lib/cluster";

const blob = (cx: number, cy: number, n: number): Pt[] =>
  Array.from({ length: n }, (_, i) => [cx + Math.cos(i) * 0.01, cy + Math.sin(i) * 0.01]);

describe("agglomerate (average linkage)", () => {
  const pts = [...blob(0, 0, 5), ...blob(1, 1, 5), ...blob(0, 1, 4)];
  const merges = agglomerate(pts);

  it("produces n - 1 merges ending in one cluster of size n", () => {
    expect(merges).toHaveLength(pts.length - 1);
    expect(merges.at(-1)!.size).toBe(pts.length);
  });

  it("has non-decreasing merge heights (average linkage is monotone)", () => {
    for (let i = 1; i < merges.length; i++) {
      expect(merges[i].height).toBeGreaterThanOrEqual(merges[i - 1].height - 1e-12);
    }
  });

  it("uses scipy-style ids: leaves 0..n-1, merge i creates node n + i", () => {
    const n = pts.length;
    merges.forEach((m, i) => {
      expect(m.a).toBeLessThan(n + i);
      expect(m.b).toBeLessThan(n + i);
    });
  });

  it("handles one point and empty input", () => {
    expect(agglomerate([[0, 0]])).toEqual([]);
    expect(agglomerate([])).toEqual([]);
  });
});

describe("cutTree", () => {
  const pts = [...blob(0, 0, 5), ...blob(1, 1, 5), ...blob(0, 1, 4)];
  const merges = agglomerate(pts);

  it("recovers three well separated blobs at k = 3", () => {
    const labels = cutTree(merges, pts.length, 3);
    expect(new Set(labels.slice(0, 5)).size).toBe(1);
    expect(new Set(labels.slice(5, 10)).size).toBe(1);
    expect(new Set(labels.slice(10)).size).toBe(1);
    expect(new Set(labels).size).toBe(3);
  });

  it("gives one label at k = 1 and n labels at k = n", () => {
    expect(new Set(cutTree(merges, pts.length, 1)).size).toBe(1);
    expect(new Set(cutTree(merges, pts.length, pts.length)).size).toBe(pts.length);
  });

  it("numbers labels 0..k-1", () => {
    const labels = cutTree(merges, pts.length, 3);
    expect([...new Set(labels)].sort()).toEqual([0, 1, 2]);
  });
});

describe("dendrogramLayout", () => {
  const pts = [...blob(0, 0, 3), ...blob(1, 1, 3)];
  const merges = agglomerate(pts);
  const layout = dendrogramLayout(merges, pts.length);

  it("orders every leaf exactly once", () => {
    expect([...layout.order].sort((a, b) => a - b)).toEqual([0, 1, 2, 3, 4, 5]);
  });

  it("keeps clusters contiguous in leaf order", () => {
    const first = layout.order.slice(0, 3).map((i) => (i < 3 ? "A" : "B"));
    expect(new Set(first).size).toBe(1);
  });

  it("places nodes in [0,1] with the root at height 1", () => {
    for (const node of layout.nodes) {
      expect(node.x).toBeGreaterThanOrEqual(0);
      expect(node.x).toBeLessThanOrEqual(1);
    }
    expect(layout.nodes.at(-1)!.y).toBeCloseTo(1);
  });
});
