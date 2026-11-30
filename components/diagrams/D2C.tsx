"use client";

import LiveCanvas, { type DrawFn } from "@/components/live/LiveCanvas";
import { rng } from "@/lib/curve";
import { C, rgba } from "@/lib/palette";
import { simTag, text } from "./draw";

/* Campus D2C — a hostel block of rooms. Orders pop up in rooms, a runner
   leaves the store, walks the corridor and delivers; the room ticks green.
   Every order is fulfilled (100%), and the month counter climbs past 100
   before a new month starts. Volumes match the real ones; timing is simulated. */

const FLOORS = 5;
const ROOMS = 8;
const MONTH = 16; // seconds per simulated month
const PER_MONTH = 112;

const create = (): DrawFn => {
  const r = rng(100);
  type Order = { room: number; born: number; picked: number };
  const orders: Order[] = [];
  const glow = new Float32Array(FLOORS * ROOMS);
  let next = 0;
  let month = 0;
  let placed = 0;
  let delivered = 0;

  return (f) => {
    const { ctx, w, h, t, dt } = f;
    simTag(f, "simulated timing · real volumes");

    const m = Math.floor(t / MONTH);
    if (m !== month) {
      month = m;
      placed = 0;
      delivered = 0;
    }
    if (t >= next && placed < PER_MONTH) {
      next = t + MONTH / PER_MONTH;
      orders.push({ room: Math.floor(r() * FLOORS * ROOMS), born: t, picked: t + 0.2 });
      placed++;
    }

    const gx = w * 0.3;
    const gw = w - gx - 16;
    const gy = 34;
    const gh = h - 74;
    const rw = gw / ROOMS;
    const rh = gh / FLOORS;
    const store = [gx - 60, gy + gh];
    const roomXY = (k: number) => {
      const fl = Math.floor(k / ROOMS);
      const rm = k % ROOMS;
      return [gx + rm * rw + rw / 2, gy + (FLOORS - 1 - fl) * rh + rh / 2];
    };

    // building
    for (let k = 0; k < FLOORS * ROOMS; k++) {
      const [x, y] = roomXY(k);
      glow[k] = Math.max(0, glow[k] - dt * 0.7);
      const pending = orders.some((o) => o.room === k);
      ctx.fillStyle = pending ? rgba(C.amber, 0.25) : glow[k] > 0 ? rgba(C.green, 0.15 + glow[k] * 0.45) : rgba(C.text, 0.03);
      ctx.strokeStyle = pending ? C.amber : glow[k] > 0 ? C.green : C.line2;
      ctx.fillRect(x - rw / 2 + 3, y - rh / 2 + 3, rw - 6, rh - 6);
      ctx.strokeRect(x - rw / 2 + 3, y - rh / 2 + 3, rw - 6, rh - 6);
      if (glow[k] > 0.4) text(f, "✓", x, y + 4, { size: 11, color: C.green, align: "center" });
    }
    for (let fl = 0; fl < FLOORS; fl++) text(f, `F${fl + 1}`, gx - 8, gy + (FLOORS - 1 - fl) * rh + rh / 2 + 3, { size: 9, color: C.mute, align: "right" });

    // store
    ctx.fillStyle = C.signal;
    ctx.fillRect(store[0] - 16, store[1] - 22, 32, 22);
    text(f, "store", store[0], store[1] + 14, { size: 9, color: C.signal, align: "center" });

    // runners: store → corridor (x of room, ground) → up to room
    const TRAVEL = 1.6;
    for (let k = orders.length - 1; k >= 0; k--) {
      const o = orders[k];
      const q = (t - o.picked) / TRAVEL;
      if (q >= 1) {
        glow[o.room] = 1;
        delivered++;
        orders.splice(k, 1);
        continue;
      }
      if (q < 0) continue;
      const [tx, ty] = roomXY(o.room);
      let x;
      let y;
      if (q < 0.5) {
        x = store[0] + (tx - store[0]) * (q / 0.5);
        y = store[1] - 4;
      } else {
        x = tx;
        y = store[1] - 4 + (ty - store[1] + 4) * ((q - 0.5) / 0.5);
      }
      ctx.fillStyle = C.cyan;
      ctx.beginPath();
      ctx.arc(x, y, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // counters
    const fulfil = placed ? Math.round(((delivered + orders.length) / placed) * 100) : 100;
    text(f, "orders this month", 14, 48, { size: 9, color: C.mute });
    text(f, String(delivered), 14, 84, { size: 34, color: delivered >= 100 ? C.green : C.text, weight: 700 });
    text(f, delivered >= 100 ? "100+ ✓" : `of ${PER_MONTH}`, 14, 102, { size: 10, color: delivered >= 100 ? C.green : C.mute });
    text(f, "fulfilment", 14, 136, { size: 9, color: C.mute });
    text(f, `${fulfil}%`, 14, 160, { size: 20, color: C.green, weight: 700 });
    text(f, `month ${month + 1}`, 14, h - 12, { size: 9, color: C.mute });
    ctx.fillStyle = C.line;
    ctx.fillRect(14, h - 30, gx - 90, 4);
    ctx.fillStyle = C.signal;
    ctx.fillRect(14, h - 30, (gx - 90) * ((t % MONTH) / MONTH), 4);
  };
};

export default function D2C() {
  return (
    <LiveCanvas
      create={create}
      warm={6}
      label="Live diagram: orders appear in hostel rooms, runners carry them from the store, and rooms tick green on delivery; the monthly counter passes 100 with full fulfilment."
      style={{ height: 300 }}
    />
  );
}
