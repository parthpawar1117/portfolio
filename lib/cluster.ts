/* ============================================================================
   Agglomerative hierarchical clustering, average linkage (UPGMA), from scratch.
   The same idea behind the EEG project, here run on the portrait's points.

   Output follows scipy's linkage convention: leaves are 0..n-1 and merge i
   creates node n + i. Average linkage is monotone, so merge heights never
   decrease, which is what lets the dendrogram be drawn bottom-up.
   ============================================================================ */

export type Pt = readonly [number, number];
export type Merge = { a: number; b: number; height: number; size: number };

export function agglomerate(points: readonly Pt[]): Merge[] {
  const n = points.length;
  if (n < 2) return [];

  // Full pairwise distance matrix (n is ~150 in the hero, so n² is tiny).
  const D = new Float64Array(n * n);
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      const d = Math.hypot(points[i][0] - points[j][0], points[i][1] - points[j][1]);
      D[i * n + j] = d;
      D[j * n + i] = d;
    }
  }

  const id = Array.from({ length: n }, (_, i) => i); // slot -> current node id
  const size = new Array<number>(n).fill(1);
  const active = new Array<boolean>(n).fill(true);
  const merges: Merge[] = [];

  for (let step = 0; step < n - 1; step++) {
    // Closest pair of active clusters.
    let bi = -1;
    let bj = -1;
    let best = Infinity;
    for (let i = 0; i < n; i++) {
      if (!active[i]) continue;
      for (let j = i + 1; j < n; j++) {
        if (!active[j]) continue;
        const d = D[i * n + j];
        if (d < best) {
          best = d;
          bi = i;
          bj = j;
        }
      }
    }

    const si = size[bi];
    const sj = size[bj];
    merges.push({ a: id[bi], b: id[bj], height: best, size: si + sj });

    // Lance–Williams update for average linkage: the merged cluster's distance
    // to k is the size-weighted mean of its parts' distances to k.
    for (let k = 0; k < n; k++) {
      if (!active[k] || k === bi || k === bj) continue;
      const d = (si * D[bi * n + k] + sj * D[bj * n + k]) / (si + sj);
      D[bi * n + k] = d;
      D[k * n + bi] = d;
    }
    active[bj] = false;
    id[bi] = n + step;
    size[bi] = si + sj;
  }
  return merges;
}

/** Labels 0..k-1 for each leaf after applying the first n - k merges. */
export function cutTree(merges: readonly Merge[], n: number, k: number): number[] {
  const parent = new Map<number, number>();
  const find = (x: number): number => {
    let r = x;
    while (parent.has(r)) r = parent.get(r)!;
    return r;
  };
  const steps = Math.max(0, Math.min(merges.length, n - k));
  for (let i = 0; i < steps; i++) {
    parent.set(find(merges[i].a), n + i);
    parent.set(find(merges[i].b), n + i);
  }
  const relabel = new Map<number, number>();
  return Array.from({ length: n }, (_, leaf) => {
    const root = find(leaf);
    if (!relabel.has(root)) relabel.set(root, relabel.size);
    return relabel.get(root)!;
  });
}

export type DendroNode = { a: number; b: number; x: number; y: number };
export type Dendrogram = {
  /** Leaves left-to-right so that every cluster is contiguous. */
  order: number[];
  /** Leaf x position in [0,1], indexed by leaf id. */
  leafX: number[];
  /** Internal nodes in merge order (node id = n + index); y = height / max. */
  nodes: DendroNode[];
};

export function dendrogramLayout(merges: readonly Merge[], n: number): Dendrogram {
  if (n === 0) return { order: [], leafX: [], nodes: [] };
  const order: number[] = [];
  if (merges.length === 0) {
    return { order: [0], leafX: [0.5], nodes: [] };
  }

  // Iterative DFS from the root keeps leaf order contiguous per cluster.
  const stack = [n + merges.length - 1];
  while (stack.length) {
    const node = stack.pop()!;
    if (node < n) {
      order.push(node);
    } else {
      const m = merges[node - n];
      stack.push(m.b, m.a); // a is visited first
    }
  }

  const leafX = new Array<number>(n);
  order.forEach((leaf, pos) => {
    leafX[leaf] = n === 1 ? 0.5 : pos / (n - 1);
  });

  const maxH = merges[merges.length - 1].height || 1;
  const nodes: DendroNode[] = [];
  const xOf = (node: number) => (node < n ? leafX[node] : nodes[node - n].x);
  merges.forEach((m) => {
    nodes.push({ a: m.a, b: m.b, x: (xOf(m.a) + xOf(m.b)) / 2, y: m.height / maxH });
  });
  return { order, leafX, nodes };
}
