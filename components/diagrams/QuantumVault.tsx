"use client";

import LiveCanvas, { type DrawFn } from "@/components/live/LiveCanvas";
import { rng } from "@/lib/curve";
import { wotsDigits } from "@/lib/sim";
import { C, rgba } from "@/lib/palette";
import { ease, simTag, text } from "./draw";

/* QuantumVault — a Winternitz (w = 16) one-time signature checked the way the
   covenant checks it. The message digest gives 64 base-16 digits plus 3
   checksum digits = 67 chains. The signature reveals each chain at height d;
   the verifier hashes it 16 − d more times, folds the 67 ends into a root and
   compares it with the vault's NFT commitment, then the key rotates.
   Op cost uses the formula measured on the BCH_2026_05 VM: 1.55M + 1,361·h. */

const W = 16;
const N = 64;
const CHAINS = N + 3;
const CYCLE = 9;

const create = (): DrawFn => {
  const r = rng(2026);
  let digits: number[] = [];
  let key = 41;
  let lastCycle = -1;

  return (f) => {
    const { ctx, w, h, t } = f;
    simTag(f, "random message · measured cost formula");
    const cyc = Math.floor(t / CYCLE);
    if (cyc !== lastCycle) {
      lastCycle = cyc;
      if (cyc > 0) key++;
      digits = wotsDigits(Array.from({ length: N }, () => Math.floor(r() * W)));
    }
    const k = t % CYCLE;
    const verify = ease((k - 1.2) / 3.6); // hashing up the chains
    const fold = ease((k - 5.0) / 1.2);
    const done = k > 6.4;

    const left = 14;
    const top = 30;
    const colW = (w - left * 2) / CHAINS;
    const cell = Math.min(7, (h - 110) / W);
    const yOf = (s: number) => top + (W - s) * cell;

    let hashes = 0;
    digits.forEach((d, i) => {
      const x = left + i * colW;
      const reached = d + (W - d) * verify;
      hashes += Math.round(reached) - d;
      for (let s = 0; s < W; s++) {
        let color = rgba(C.line2, 0.6);
        if (s < d) color = rgba(C.text2, 0.12);
        if (s === d) color = i >= N ? C.amber : C.cyan; // revealed by the signature
        else if (s > d && s < reached) color = rgba(C.green, 0.75);
        ctx.fillStyle = color;
        ctx.fillRect(x + 0.5, yOf(s + 1) + 0.5, Math.max(1, colW - 1.5), cell - 1.5);
      }
      // chain end (public key piece)
      ctx.fillStyle = reached >= W - 0.01 ? C.green : C.line2;
      ctx.fillRect(x + 0.5, yOf(W + 1) - 2, Math.max(1, colW - 1.5), 3);
    });

    // fold into the root
    const baseY = yOf(0) + 22;
    if (fold > 0) {
      ctx.strokeStyle = rgba(C.green, 0.35 * fold);
      const rx = w / 2;
      for (let i = 0; i < CHAINS; i += 3) {
        ctx.beginPath();
        ctx.moveTo(left + i * colW + colW / 2, yOf(W + 1) - 2);
        ctx.lineTo(rx, top - 12);
        ctx.stroke();
      }
      text(f, done ? `root = commitment(key #${key}) ✓` : "acc = sha256(acc ‖ pkᵢ) …", rx, top - 16, {
        size: 10,
        color: done ? C.green : C.text2,
        align: "center",
        weight: 700,
      });
    }

    const cost = 1.55e6 + 1361 * hashes;
    text(f, "revealed by signature", left, baseY, { size: 9, color: C.cyan });
    text(f, "checksum chains", left + 140, baseY, { size: 9, color: C.amber });
    text(f, "hashed by the covenant", left + 250, baseY, { size: 9, color: C.green });
    text(f, `chain hashes h = ${hashes}`, left, baseY + 22, { size: 11, color: C.text, weight: 700 });
    text(f, `op cost ≈ 1.55M + 1,361·h = ${(cost / 1e6).toFixed(2)}M`, left + 190, baseY + 22, { size: 11, color: C.text });
    text(f, done ? `spend accepted → vault rotates to key #${key + 1}` : `67 chains · w = 16 · key #${key}`, w - left, baseY + 22, {
      size: 10,
      color: done ? C.signal : C.mute,
      align: "right",
    });
  };
};

export default function QuantumVault() {
  return (
    <LiveCanvas
      create={create}
      warm={2}
      label="Live diagram of a Winternitz one-time signature being verified by the QuantumVault covenant: 67 hash chains, each revealed at a height set by the message, are hashed up to their ends, folded into a root and compared with the vault's commitment. The operation cost is computed with the measured formula 1.55 million plus 1,361 per chain hash, and the vault then rotates to a fresh key."
      style={{ height: 250 }}
    />
  );
}
