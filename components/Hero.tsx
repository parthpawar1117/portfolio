"use client";

import { useEffect, useRef } from "react";
import { agglomerate, cutTree, dendrogramLayout, type Dendrogram } from "@/lib/cluster";
import { clusters, site } from "@/lib/content";
import { sampleHalftone } from "@/lib/halftone";
import styles from "./Hero.module.css";

/* ----------------------------------------------------------------------------
   Fig. 1 — the subject as a halftone pixel portrait, made exactly like the
   previous portfolio's (5 px cells sampled from the duotone print, gradient
   dropout, soft cursor push), recoloured for the dark page. Scroll drives
   three phases:
     intro   (0 → .12)  the portrait; cells part softly around the cursor
     cluster (.12 → .55) dendrogram built merge by merge; cut at k = 3
     explode (.55 → .85) the three clusters separate like an exploded-view
                          diagram, each boxed, labelled and linked to its card
   ---------------------------------------------------------------------------- */

type Box = { x0: number; y0: number; x1: number; y1: number };
type Model = {
  n: number;
  aspect: number;
  cell: number;
  xs: Float32Array;
  ys: Float32Array;
  /** draw groups: [cluster][ink-mix bucket] → cell indices */
  groups: number[][][];
  palette: number[][];
  boxes: Box[];
  share: number[];
  reps: number[];
  repLabel: number[];
  dendro: Dendrogram;
  nodeLabel: number[];
  cut: number;
};

const REPS = 140;
const CLUSTER_RGB = [
  [57, 213, 255], //  ENGINEER cyan
  [255, 90, 31], //   BUILDER orange
  [61, 255, 154], //  FOUNDER green
];
const CLUSTER_HEX = ["#39d5ff", "#ff5a1f", "#3dff9a"];
// The print's three inks, with navy lifted just enough to read on the dark
// page. Each cell's navy/orange/paper mix is quantised to sixths → 28 colours.
const NAVY = [34, 62, 132];
const ORANGE = [236, 76, 32];
const PAPER = [244, 229, 198];
const Q = 6;
const BUCKETS = (Q + 1) * (Q + 1);
const BUCKET_RGB = Array.from({ length: BUCKETS }, (_, b) => {
  const qn = Math.floor(b / (Q + 1));
  const qo = b % (Q + 1);
  const qp = Math.max(0, Q - qn - qo);
  return [0, 1, 2].map((i) => (qn * NAVY[i] + qo * ORANGE[i] + qp * PAPER[i]) / Math.max(Q, qn + qo + qp));
});
const CELL_PX = 5; // same cell size as the previous portfolio
const SRC = "/img/hero-portrait.png";
const LINE = "rgba(235,231,222,0.55)";

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const mixArr = (a: number[], b: number[], t: number) => a.map((v, i) => v + (b[i] - v) * t);
const css = (c: number[]) => `rgb(${c.map((v) => Math.round(v)).join(",")})`;

function pixels(img: CanvasImageSource, sx: number, sy: number, sw: number, sh: number, dw: number, dh: number) {
  const c = document.createElement("canvas");
  c.width = dw;
  c.height = dh;
  const x = c.getContext("2d", { willReadFrequently: true })!;
  x.drawImage(img, sx, sy, sw, sh, 0, 0, dw, dh);
  return x.getImageData(0, 0, dw, dh);
}

/** Portrait height on screen for a viewport (shared by sampling and drawing). */
function portraitHeight(W: number, H: number, aspect: number) {
  return W >= 900 ? H * 0.84 : Math.min(H * 0.44, (W * 0.86) / aspect);
}

function buildModel(img: HTMLImageElement, viewW: number, viewH: number): Model {
  // Pass 1: find the subject in the full print.
  const full = pixels(img, 0, 0, img.naturalWidth, img.naturalHeight, img.naturalWidth, img.naturalHeight);
  const { bbox } = sampleHalftone(full.data, full.width, full.height, 128, 0);
  // Pass 2: redraw just the subject at on-screen size and sample 5 px cells,
  // exactly like the previous portfolio's canvas did.
  const dh = Math.max(200, Math.round(portraitHeight(viewW, viewH, bbox.w / bbox.h)));
  const dw = Math.round((dh * bbox.w) / bbox.h);
  const px = pixels(img, bbox.x, bbox.y, bbox.w, bbox.h, dw, dh);
  const ht = sampleHalftone(px.data, dw, dh, Math.round(dw / CELL_PX), 0.12);
  // On the old cream page a dropped cell showed paper; here it would show
  // black, so dropout only applies where the cell isn't mostly paper.
  const live = ht.cells.filter((c) => !c.drop || c.p > 0.45);
  const n = live.length;
  const cols = ht.cols;
  const aspect = ht.aspect;
  const cellY = aspect / cols;
  const xs = new Float32Array(n);
  const ys = new Float32Array(n);
  const bucket = new Uint8Array(n);
  live.forEach((c, i) => {
    xs[i] = c.x + 0.5 / cols;
    ys[i] = c.y + cellY / 2;
    const qn = Math.round(c.n * Q);
    const qo = Math.min(Q - qn, Math.round(c.o * Q));
    bucket[i] = qn * (Q + 1) + qo;
  });

  // Cluster 140 evenly spaced representatives with average linkage.
  const stride = n / REPS;
  const reps = Array.from({ length: REPS }, (_, i) => Math.floor(i * stride + stride / 2));
  const merges = agglomerate(reps.map((i) => [xs[i] * aspect, ys[i]] as const));
  const raw = cutTree(merges, REPS, 3);

  const label0 = new Uint8Array(n);
  for (let i = 0; i < n; i++) {
    let best = Infinity;
    for (let r = 0; r < REPS; r++) {
      const j = reps[r];
      const d = ((xs[i] - xs[j]) * aspect) ** 2 + (ys[i] - ys[j]) ** 2;
      if (d < best) {
        best = d;
        label0[i] = raw[r];
      }
    }
  }

  // Order clusters top → bottom: ENGINEER (head), BUILDER, FOUNDER.
  const meanY = [0, 0, 0];
  const count = [0, 0, 0];
  for (let i = 0; i < n; i++) {
    meanY[label0[i]] += ys[i];
    count[label0[i]]++;
  }
  const rank = [0, 1, 2].sort((a, b) => meanY[a] / Math.max(1, count[a]) - meanY[b] / Math.max(1, count[b]));
  const remap = new Map(rank.map((c, i) => [c, i]));
  const label = label0.map((c) => remap.get(c)!);
  const repLabel = raw.map((c) => remap.get(c)!);

  const groups: number[][][] = [0, 1, 2].map(() => Array.from({ length: BUCKETS }, () => []));
  const boxes: Box[] = [0, 1, 2].map(() => ({ x0: 1, y0: 1, x1: 0, y1: 0 }));
  const share = [0, 0, 0];
  for (let i = 0; i < n; i++) {
    const c = label[i];
    groups[c][bucket[i]].push(i);
    const b = boxes[c];
    b.x0 = Math.min(b.x0, xs[i]);
    b.x1 = Math.max(b.x1, xs[i]);
    b.y0 = Math.min(b.y0, ys[i]);
    b.y1 = Math.max(b.y1, ys[i]);
    share[c]++;
  }

  const dendro = dendrogramLayout(merges, REPS);
  const firstLeaf: number[] = [];
  merges.forEach((m, i) => {
    firstLeaf[i] = m.a < REPS ? m.a : firstLeaf[m.a - REPS];
  });
  const nodeLabel = firstLeaf.map((leaf) => repLabel[leaf]);
  const maxH = merges[merges.length - 1].height;
  const cut = (merges[REPS - 4].height + merges[REPS - 3].height) / 2 / maxH;

  return {
    n,
    aspect,
    cell: 1 / cols,
    xs,
    ys,
    groups,
    palette: BUCKET_RGB,
    boxes,
    share: share.map((s) => s / n),
    reps,
    repLabel,
    dendro,
    nodeLabel,
    cut,
  };
}

export default function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const countRef = useRef<HTMLSpanElement>(null);
  const cardRefs = useRef<(HTMLLIElement | null)[]>([]);
  const shareRefs = useRef<(HTMLSpanElement | null)[]>([]);

  useEffect(() => {
    const section = sectionRef.current!;
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext("2d")!;
    const monoFam = getComputedStyle(document.documentElement).getPropertyValue("--font-mono").trim() || "monospace";

    let model: Model | null = null;
    let raf = 0;
    let W = 0;
    let H = 0;
    let visible = true;
    let dirty = true;
    let lastP = -1;
    // cursor push, as in the previous portfolio: eased pointer + Gaussian falloff
    const mouse = { x: -9999, y: -9999, inside: false };
    const eased = { x: -9999, y: -9999 };
    let activity = 0;
    const PUSH = 24;
    const SIGMA = 95;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = canvas.clientWidth;
      H = canvas.clientHeight;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      dirty = true;
    };

    const progress = () => {
      const r = section.getBoundingClientRect();
      return clamp(-r.top / Math.max(1, r.height - window.innerHeight));
    };

    const draw = () => {
      raf = requestAnimationFrame(draw);
      if (!model || !visible) return;
      const m = model;
      const p = progress();
      if (p !== lastP) dirty = true;
      lastP = p;
      if (eased.x < -9000) {
        eased.x = mouse.x;
        eased.y = mouse.y;
      }
      eased.x += (mouse.x - eased.x) * 0.28;
      eased.y += (mouse.y - eased.y) * 0.28;
      activity += ((mouse.inside ? 1 : 0) - activity) * 0.1;
      if (Math.abs(mouse.x - eased.x) + Math.abs(mouse.y - eased.y) > 0.5 || (activity > 0.003 && activity < 0.997)) dirty = true;
      if (!dirty) return; // nothing changed: skip the frame entirely
      dirty = false;

      const intro = 1 - smooth(0.06, 0.16, p);
      const dend = smooth(0.12, 0.5, p);
      const colorAmt = smooth(0.44, 0.54, p);
      const fly = smooth(0.55, 0.85, p);
      section.style.setProperty("--intro", intro.toFixed(3));
      section.style.setProperty("--dend", (dend * (1 - fly)).toFixed(3));
      section.style.setProperty("--fly", fly.toFixed(3));

      ctx.clearRect(0, 0, W, H);
      const wide = W >= 900;

      // --- geometry -----------------------------------------------------------
      const ph = portraitHeight(W, H, m.aspect);
      const pw = ph * m.aspect;
      const px0 = wide ? W * 0.7 - pw / 2 : (W - pw) / 2;
      const py0 = wide ? H * 0.1 : H * 0.08;
      const bx = W * 0.06;
      const bw = wide ? W * 0.38 : W * 0.88;
      const by1 = wide ? H * 0.8 : H * 0.94;
      const bh = wide ? H * 0.42 : H * 0.17;
      const cellPx = m.cell * pw;
      // exploded view: clusters pull apart vertically and shrink slightly
      const gap = ph * (wide ? 0.06 : 0.045);
      const scale = 1 - 0.24 * fly;
      const cx0 = px0 + pw / 2;
      const cy0 = py0 + ph / 2;
      const lift = (H * 0.53 - cy0) * fly; // centre the exploded stack in the viewport
      const tint = colorAmt * (0.32 - 0.12 * fly);
      const place = (vx: number, vy: number, c: number) => [
        cx0 + (px0 + vx * pw - cx0) * scale,
        cy0 + (py0 + vy * ph - cy0) * scale + (c - 1) * gap * fly + lift,
      ];

      // --- cells --------------------------------------------------------------
      const s = cellPx * 0.82 * scale; // dotScale 0.82, as before
      const twoSig2 = 2 * SIGMA * SIGMA;
      const act = activity;
      for (let c = 0; c < 3; c++) {
        for (let k = 0; k < m.groups[c].length; k++) {
          const g = m.groups[c][k];
          if (g.length === 0) continue;
          const base = m.palette[k];
          ctx.fillStyle = css(tint > 0 ? mixArr(base, CLUSTER_RGB[c], tint) : base);
          for (const i of g) {
            let [x, y] = place(m.xs[i], m.ys[i], c);
            if (act > 0.003) {
              const ddx = x - eased.x;
              const ddy = y - eased.y;
              const d2 = ddx * ddx + ddy * ddy;
              const inf = Math.exp(-d2 / twoSig2) * act;
              if (inf > 0.0005) {
                const d = Math.sqrt(d2) + 0.0001;
                x += (ddx / d) * PUSH * inf;
                y += (ddy / d) * PUSH * inf;
              }
            }
            ctx.fillRect(x - s / 2, y - s / 2, s, s);
          }
        }
      }

      // --- representatives ----------------------------------------------------
      const repA = dend * (1 - fly);
      if (repA > 0.01) {
        ctx.lineWidth = 1.25;
        m.reps.forEach((i, k) => {
          ctx.strokeStyle = colorAmt > 0 ? CLUSTER_HEX[m.repLabel[k]] : "#ebe7de";
          ctx.globalAlpha = repA;
          ctx.beginPath();
          ctx.arc(px0 + m.xs[i] * pw, py0 + m.ys[i] * ph, Math.max(3.5, cellPx * 1.6), 0, Math.PI * 2);
          ctx.stroke();
        });
        ctx.globalAlpha = 1;
      }

      // --- dendrogram -------------------------------------------------------
      const dA = dend * (1 - smooth(0, 0.5, fly));
      if (dA > 0.01) {
        const R = REPS;
        const pos = (id: number) =>
          id < R
            ? [bx + m.dendro.leafX[id] * bw, by1]
            : [bx + m.dendro.nodes[id - R].x * bw, by1 - m.dendro.nodes[id - R].y * bh];
        const built = dend * (R - 1);
        ctx.globalAlpha = dA;
        for (let k = 0; k < R; k++) {
          ctx.fillStyle = colorAmt > 0 ? CLUSTER_HEX[m.repLabel[k]] : "#ebe7de";
          ctx.fillRect(bx + m.dendro.leafX[k] * bw - 0.75, by1 + 2, 1.5, 6);
        }
        ctx.lineWidth = 1;
        for (let i = 0; i < Math.ceil(built); i++) {
          const part = clamp(built - i);
          const node = m.dendro.nodes[i];
          const [ax, ay] = pos(node.a);
          const [cx2, cy2] = pos(node.b);
          const ny = by1 - node.y * bh;
          ctx.strokeStyle = node.y < m.cut && colorAmt > 0 ? CLUSTER_HEX[m.nodeLabel[i]] : LINE;
          ctx.beginPath();
          ctx.moveTo(ax, ay);
          ctx.lineTo(ax, ay + (ny - ay) * part);
          if (part >= 1) {
            ctx.lineTo(cx2, ny);
            ctx.lineTo(cx2, cy2);
          }
          ctx.stroke();
        }
        if (colorAmt > 0.01) {
          const cy = by1 - m.cut * bh;
          ctx.globalAlpha = dA * colorAmt;
          ctx.strokeStyle = "#ff5a1f";
          ctx.setLineDash([5, 5]);
          ctx.beginPath();
          ctx.moveTo(bx - 8, cy);
          ctx.lineTo(bx + bw + 8, cy);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.fillStyle = "#ff5a1f";
          ctx.font = `12px ${monoFam}`;
          ctx.fillText("cut · k = 3", bx + bw - 80, cy - 8);
        }
        ctx.globalAlpha = 1;
      }

      // --- exploded view: detection boxes + leader lines ----------------------
      if (fly > 0.02) {
        const cr = canvas.getBoundingClientRect();
        ctx.font = `11px ${monoFam}`;
        ctx.globalAlpha = fly;
        for (let c = 0; c < 3; c++) {
          const b = m.boxes[c];
          const [bx0, by0] = place(b.x0, b.y0, c);
          const [bx1, byy] = place(b.x1, b.y1, c);
          const x0 = bx0 - 6;
          const x1 = bx1 + 6;
          const y0 = by0 - 4;
          const y1 = byy + 4;
          ctx.strokeStyle = CLUSTER_HEX[c];
          ctx.lineWidth = 2;
          const L = 14;
          ctx.beginPath();
          for (const [x, y, sx, sy] of [
            [x0, y0, 1, 1],
            [x1, y0, -1, 1],
            [x0, y1, 1, -1],
            [x1, y1, -1, -1],
          ]) {
            ctx.moveTo(x, y + sy * L);
            ctx.lineTo(x, y);
            ctx.lineTo(x + sx * L, y);
          }
          ctx.stroke();
          ctx.lineWidth = 1;
          const tag = `${clusters[c].label.toLowerCase()} · ${(m.share[c] * 100).toFixed(0)}%`;
          const tw = ctx.measureText(tag).width + 12;
          ctx.fillStyle = CLUSTER_HEX[c];
          ctx.fillRect(x1 + 8, y0, tw, 16);
          ctx.fillStyle = "#06080c";
          ctx.fillText(tag, x1 + 14, y0 + 12);

          // leader line: card → box
          const card = cardRefs.current[c];
          if (wide && card) {
            const r = card.getBoundingClientRect();
            const ax = r.right - cr.left + 10;
            const ay = r.top + r.height / 2 - cr.top;
            const ex = x0 - 4;
            const ey = (y0 + y1) / 2;
            const midX = ax + (ex - ax) * 0.5;
            ctx.strokeStyle = CLUSTER_HEX[c];
            ctx.setLineDash([3, 4]);
            ctx.beginPath();
            ctx.moveTo(ax, ay);
            ctx.lineTo(midX, ay);
            ctx.lineTo(midX, ey);
            ctx.lineTo(ex, ey);
            ctx.stroke();
            ctx.setLineDash([]);
            ctx.fillStyle = CLUSTER_HEX[c];
            ctx.beginPath();
            ctx.arc(ex, ey, 3, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        ctx.globalAlpha = 1;
      }
    };

    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      mouse.x = e.clientX - r.left;
      mouse.y = e.clientY - r.top;
      mouse.inside = mouse.x > -190 && mouse.y > -190 && mouse.x < r.width + 190 && mouse.y < r.height + 190;
      dirty = true;
    };
    const onLeave = () => {
      mouse.inside = false; // keep the last position so the push eases out
      dirty = true;
    };

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      dirty = true;
    });
    io.observe(section);
    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);

    let cancelled = false;
    const img = new Image();
    img.decoding = "async";
    img.src = SRC;
    img
      .decode()
      .then(() => {
        if (cancelled) return;
        model = buildModel(img, W, H);
        if (countRef.current) countRef.current.textContent = model.n.toLocaleString("en-IN");
        model.share.forEach((s, i) => {
          const el = shareRefs.current[i];
          if (el) el.textContent = `${(s * 100).toFixed(0)}% of cells`;
        });
        section.dataset.ready = "true";
        dirty = true;
      })
      .catch(() => {
        section.dataset.ready = "error";
      });
    raf = requestAnimationFrame(draw);

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <section ref={sectionRef} className={styles.hero} id="top" aria-labelledby="hero-title">
      <div className={styles.stage}>
        <canvas
          ref={canvasRef}
          className={styles.canvas}
          role="img"
          aria-label="Halftone pixel portrait of Parth made of thousands of square cells. As you scroll, the cells are clustered hierarchically into three groups, engineer, builder and founder, which separate into an exploded view."
        />

        <div className={`wrap ${styles.intro}`}>
          <p className="fig">
            <b>fig. 1</b> — the subject, as <span ref={countRef}>~7,000</span> halftone cells · {site.location} ·{" "}
            {site.coords}
          </p>
          <p className="live">model online · training</p>
          <h1 id="hero-title" className={styles.title}>
            Parth
            <br />
            <em>Pawar</em>
          </h1>
          <p className={styles.role}>{site.role}</p>
          <p className={styles.tagline}>{site.tagline}</p>
          <p className={`fig ${styles.hint}`}>
            <span className={styles.dot} /> scroll to run <b>agglomerative_clustering(me)</b>
          </p>
          <p className={`fig ${styles.loading}`}>loading portrait…</p>
        </div>

        <div className={styles.dendCaption}>
          <p className="fig">
            <b>fig. 2</b> — average-linkage dendrogram over 140 representative cells
          </p>
          <p className={styles.dendNote}>
            Agglomerative clustering, as in my from-scratch EEG research.
            <br />
            <em>Run on me.</em>
          </p>
        </div>

        <div className={styles.explode}>
          <p className="fig">
            <b>fig. 2b</b> — exploded view · k = 3
          </p>
          <ol className={styles.cards}>
            {clusters.map((c, i) => (
              <li
                key={c.label}
                ref={(el) => {
                  cardRefs.current[i] = el;
                }}
                className={styles.card}
              >
                <span className={styles.cardTop}>
                  <span className="fig">cluster {i}</span>
                  <span
                    className="fig"
                    ref={(el) => {
                      shareRefs.current[i] = el;
                    }}
                  />
                </span>
                <span className={styles.cardLabel}>{c.label}</span>
                <span className={styles.cardNote}>{c.note}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
