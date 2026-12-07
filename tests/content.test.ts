import { describe, expect, it } from "vitest";
import { checkpoints, experiments, features, ventures, site } from "@/lib/content";

describe("content", () => {
  it("leads with this week's four builds, then the earlier strongest work", () => {
    expect(experiments.slice(0, 7).map((e) => e.slug)).toEqual([
      "crypto-red-list",
      "voicelens",
      "wardpulse",
      "quantumvault",
      "featherweight-locks",
      "why-did-my-bag-move",
      "feereflex",
    ]);
  });

  it("gives every new build a source repo, and a live demo where one exists", () => {
    const bySlug = Object.fromEntries(experiments.map((e) => [e.slug, e]));
    for (const slug of ["crypto-red-list", "voicelens", "wardpulse", "quantumvault", "featherweight-locks"]) {
      expect(bySlug[slug].repo).toMatch(/^https:\/\/github\.com\/parthpawar1117\//);
    }
    expect(bySlug["crypto-red-list"].site).toBe("https://crypto-red-list.vercel.app");
    expect(bySlug["voicelens"].site).toBe("https://landing-six-rho-51.vercel.app");
    expect(bySlug["wardpulse"].site).toBe("https://wardpulse-cyan.vercel.app");
    expect(bySlug["quantumvault"].site).toBe("https://parthpawar1117.github.io/quantumvault/");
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
