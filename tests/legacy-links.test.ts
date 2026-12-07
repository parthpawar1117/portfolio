import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { experiments } from "@/lib/content";

/* The previous portfolio lived at this same URL. Links to it are on LinkedIn,
   GitHub and applications, so every old path and anchor must still land on
   something real in the new site. */

const config = JSON.parse(readFileSync("vercel.json", "utf8")) as {
  redirects?: { source: string; destination: string; permanent?: boolean }[];
};
const page = readFileSync("app/page.tsx", "utf8");

/** Case-study slugs the previous portfolio served at /work/<slug>. */
const OLD_WORK = ["eeg-analysis", "campusfix", "totp-authenticator", "libraiq", "advancemask"];
/** In-page anchors the previous portfolio used. */
const OLD_ANCHORS = ["about", "work", "stack", "contact"];

function redirectFor(path: string) {
  for (const r of config.redirects ?? []) {
    const m = path.match(new RegExp(`^${r.source.replace(/:slug/, "([^/]+)")}$`));
    if (m) return r.destination.replace(":slug", m[1] ?? "");
  }
  return null;
}

describe("links to the previous portfolio", () => {
  it("redirect every old case study to its project, or to the tracker", () => {
    const anchors = new Set([...experiments.map((e) => e.slug), "experiments"]);
    for (const slug of OLD_WORK) {
      const to = redirectFor(`/work/${slug}`);
      expect(to, slug).toMatch(/^\/#/);
      expect(anchors.has(to!.slice(2)), `${slug} → ${to}`).toBe(true);
    }
  });

  it("gives every experiment an anchor the redirects can land on", () => {
    expect(readFileSync("components/Experiments.tsx", "utf8")).toMatch(/id=\{e\.slug\}/);
  });

  it("keeps the old in-page anchors working", () => {
    for (const a of OLD_ANCHORS) expect(page, a).toContain(`id="${a}"`);
  });

  it("serves llms.txt for the new site", () => {
    const llms = readFileSync("public/llms.txt", "utf8");
    expect(llms).toMatch(/^# Parth Pawar/);
    expect(llms).toContain("Crypto Red List");
  });
});
