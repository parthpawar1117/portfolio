import { describe, expect, it } from "vitest";
import { checkpoints, experiments, features, ventures, site } from "@/lib/content";

describe("content", () => {
  it("leads with the strongest GitHub work", () => {
    expect(experiments.slice(0, 3).map((e) => e.slug)).toEqual([
      "why-did-my-bag-move",
      "feereflex",
      "cybersentinel",
    ]);
  });

  it("gives every experiment a unique slug and run id, and real metrics", () => {
    expect(new Set(experiments.map((e) => e.slug)).size).toBe(experiments.length);
    expect(new Set(experiments.map((e) => e.run)).size).toBe(experiments.length);
    for (const e of experiments) {
      expect(e.metrics.length).toBeGreaterThanOrEqual(2);
      expect(e.notes.length).toBeGreaterThanOrEqual(3);
    }
  });

  it("orders checkpoints chronologically", () => {
    const years = checkpoints.map((c) => c.year);
    expect(years).toEqual([...years].sort((a, b) => a - b));
  });

  it("keeps feature importances in (0, 1], sorted descending", () => {
    const w = features.map((f) => f.weight);
    w.forEach((x) => expect(x).toBeGreaterThan(0));
    w.forEach((x) => expect(x).toBeLessThanOrEqual(1));
    expect(w).toEqual([...w].sort((a, b) => b - a));
  });

  it("links both ventures and the resume", () => {
    expect(ventures.every((v) => v.href?.startsWith("https://"))).toBe(true);
    expect(site.resume).toBe("/ParthPawar-Resume.pdf");
  });
});
