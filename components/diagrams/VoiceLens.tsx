"use client";

import LiveCanvas, { type DrawFn } from "@/components/live/LiveCanvas";
import { rng } from "@/lib/curve";
import { C, rgba } from "@/lib/palette";
import { clamp, simTag, text } from "./draw";

/* VoiceLens — a Telegram message travels to the VoiceLens server; a voice note
   is transcribed by Whisper on the GPU (0.17–0.25 s measured) and shown on the
   G2's 576×288 green display. The user holds and speaks; the reply goes out
   in the sender's format after a 5 s undo countdown. Messages are simulated. */

const MSGS = [
  { from: "Rahul", kind: "voice" as const, body: "Are you coming to the lab at 5?", reply: "Yes, I'll be there with both." },
  { from: "Ananya", kind: "text" as const, body: "Can you send the slides tonight?", reply: "Sure, sending them by nine." },
];
// phases (seconds): travel, transcribe, show, speak, countdown, sent
const T = { travel: 1.4, asr: 0.9, show: 2.2, speak: 1.8, count: 5, sent: 1.4 };
const TOTAL = Object.values(T).reduce((a, b) => a + b, 0);

const create = (): DrawFn => {
  const r = rng(23);
  let latency = 0.21;
  let lastIdx = -1;

  return (f) => {
    const { ctx, w, h, t } = f;
    simTag(f, "simulated messages · measured latency");
    const idx = Math.floor(t / TOTAL) % MSGS.length;
    const m = MSGS[idx];
    if (idx !== lastIdx) {
      lastIdx = idx;
      latency = 0.17 + r() * 0.08;
    }
    let k = t % TOTAL;
    const phase = (Object.keys(T) as (keyof typeof T)[]).find((p) => (k < T[p] ? true : ((k -= T[p]), false))) ?? "sent";
    const pk = k / T[phase];

    const cy = 92;
    const tgX = 20;
    const srvX = w * 0.36;
    const g2W = Math.min(260, w * 0.4);
    const g2X = w - g2W - 14;
    const g2H = g2W / 2;
    const g2Y = 34;

    // nodes
    const box = (x: number, label: string, sub: string, on: boolean) => {
      ctx.strokeStyle = on ? C.cyan : C.line2;
      ctx.fillStyle = on ? rgba(C.cyan, 0.08) : C.panel;
      ctx.fillRect(x, cy - 22, 104, 44);
      ctx.strokeRect(x, cy - 22, 104, 44);
      text(f, label, x + 52, cy - 3, { size: 10, color: C.text, align: "center", weight: 700 });
      text(f, sub, x + 52, cy + 12, { size: 9, color: C.mute, align: "center" });
    };
    box(tgX, "Telegram", m.from, phase === "travel" || phase === "sent");
    const asrOn = phase === "asr";
    box(srvX, m.kind === "voice" ? "Whisper · GPU" : "VoiceLens", asrOn && m.kind === "voice" ? `${latency.toFixed(2)} s` : "server", asrOn);

    // wires
    ctx.strokeStyle = C.line2;
    ctx.beginPath();
    ctx.moveTo(tgX + 104, cy);
    ctx.lineTo(srvX, cy);
    ctx.moveTo(srvX + 104, cy);
    ctx.lineTo(g2X, cy);
    ctx.stroke();

    // packet in flight
    const packet = (x: number, label: string, color: string) => {
      ctx.fillStyle = color;
      ctx.fillRect(x - 26, cy - 9, 52, 18);
      text(f, label, x, cy + 4, { size: 9, color: C.bg, align: "center", weight: 700 });
    };
    if (phase === "travel") packet(tgX + 104 + (srvX - tgX - 104) * pk, m.kind === "voice" ? "🎤 0:04" : "text", C.cyan);
    if (phase === "asr") packet(srvX + 104 + (g2X - srvX - 104) * pk, "text", C.green);
    if (phase === "sent") packet(srvX - (srvX - tgX - 104) * pk, m.kind === "voice" ? "🎤 voice" : "text", C.signal);

    // G2 display
    ctx.fillStyle = "#020603";
    ctx.fillRect(g2X, g2Y, g2W, g2H);
    ctx.strokeStyle = rgba(C.green, 0.5);
    ctx.strokeRect(g2X, g2Y, g2W, g2H);
    text(f, "G2 display · 576×288", g2X + g2W, g2Y + g2H + 13, { size: 9, color: C.mute, align: "right" });
    const line = (s: string, i: number, color: string = C.green) =>
      text(f, s, g2X + 10, g2Y + 18 + i * 14, { size: 10, color });
    const shown = phase === "show" || phase === "speak" || phase === "count" || phase === "sent";
    if (shown) {
      line(m.from, 0);
      const chars = phase === "show" ? Math.floor(clamp(pk * 2) * m.body.length) : m.body.length;
      const body = m.body.slice(0, chars);
      // wrap on word boundaries, never mid-word
      const cut = m.body.lastIndexOf(" ", 30);
      line(body.slice(0, cut), 1, C.text);
      if (body.length > cut) line(body.slice(cut + 1), 2, C.text);
    }
    if (phase === "speak") {
      line("Recording... release to send", 4, C.amber);
      ctx.strokeStyle = C.amber;
      ctx.beginPath();
      for (let i = 0; i < 40; i++) {
        const a = Math.sin(t * 18 + i * 0.9) * Math.sin(i * 0.3) * 8;
        ctx.lineTo(g2X + 10 + i * ((g2W - 20) / 40), g2Y + g2H - 16 + a);
      }
      ctx.stroke();
    }
    if (phase === "count") {
      line(`You said: "${m.reply.slice(0, 20)}..."`, 3, C.text2);
      const left = Math.ceil(T.count - k);
      line(`Sending ${m.kind === "voice" ? "voice note" : "text"} in ${left}`, 4);
      line("dbl-tap: cancel", 5, C.mute);
    }
    if (phase === "sent") line(`Sent as ${m.kind === "voice" ? "voice note" : "text"} ✓`, 4);

    // rule strip
    text(f, `they sent ${m.kind === "voice" ? "a voice note" : "text"} → reply goes out as ${m.kind === "voice" ? "a voice note in your voice" : "text"}`, 20, h - 34, {
      size: 10,
      color: C.text2,
    });
    text(f, "voice note → text 0.17–0.25 s on GPU · 5 s undo on every send", 20, h - 14, { size: 10, color: C.text, weight: 700 });
  };
};

export default function VoiceLens() {
  return (
    <LiveCanvas
      create={create}
      warm={1}
      label="Live diagram of VoiceLens: a Telegram voice note goes to the server, is transcribed by Whisper on the GPU in about 0.2 seconds and appears as text on the G2 glasses display. The user holds and speaks a reply, which is sent after a 5 second undo countdown in the same format the sender used."
      style={{ height: 240 }}
    />
  );
}
