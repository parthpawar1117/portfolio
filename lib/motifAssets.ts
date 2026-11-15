/* Bold, filled topic assets per project, returned as SVG data URIs so they can
   be fed through the same PixelatedCanvas as the hero portrait (pixelated,
   background-keyed, cursor-interactive). Two variants each = two "screenshots".
   Every composition is centred and balanced on the 800x500 field (centre
   400,250) so it pixelates into a clean, symmetric mark. */

const N = "#16305E"; // navy
const F = "#E8451C"; // flame
const C = "#F7E7C8"; // cream

const CX = 400;
const CY = 250;

function wrap(inner: string) {
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 800 500'>${inner}</svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

/* symmetric equaliser — heights mirror around the centre bar */
function bars() {
  const half = [130, 200, 288, 176, 320, 236, 372];
  const heights = [...half, 440, ...half.slice().reverse()]; // 15 bars
  const n = heights.length;
  const pitch = 46;
  const bw = 26;
  const total = n * pitch - (pitch - bw);
  const startX = CX - total / 2;
  const mid = (n - 1) / 2;
  let s = "";
  heights.forEach((h, i) => {
    const x = startX + i * pitch;
    const y = CY - h / 2;
    const fill = Math.abs(i - mid) % 3 === 0 ? F : N;
    s += `<rect x='${x}' y='${y}' width='${bw}' height='${h}' rx='13' fill='${fill}'/>`;
  });
  return s;
}

/* radially-symmetric knowledge graph: hub + evenly spaced ring */
function graph() {
  const R = 160;
  const ring = Array.from({ length: 6 }, (_, k) => {
    const a = (k / 6) * Math.PI * 2 - Math.PI / 2;
    return [CX + Math.cos(a) * R, CY + Math.sin(a) * R];
  });
  let s = `<g stroke='${N}' stroke-width='7' opacity='0.4'>`;
  ring.forEach(([x, y]) => {
    s += `<line x1='${CX}' y1='${CY}' x2='${x.toFixed(1)}' y2='${y.toFixed(1)}'/>`;
  });
  // ring perimeter
  ring.forEach(([x, y], k) => {
    const [nx, ny] = ring[(k + 1) % 6];
    s += `<line x1='${x.toFixed(1)}' y1='${y.toFixed(1)}' x2='${nx.toFixed(1)}' y2='${ny.toFixed(1)}'/>`;
  });
  s += "</g>";
  ring.forEach(([x, y], k) => {
    s += `<circle cx='${x.toFixed(1)}' cy='${y.toFixed(1)}' r='${k % 2 === 0 ? 24 : 20}' fill='${k % 2 === 0 ? N : F}'/>`;
  });
  s += `<circle cx='${CX}' cy='${CY}' r='38' fill='${F}'/><circle cx='${CX}' cy='${CY}' r='15' fill='${C}'/>`;
  return s;
}

/* concentric nearest-neighbour search — centred rings + matched points */
function retrieval() {
  let s = "";
  [70, 120, 170].forEach((r, i) => {
    s += `<circle cx='${CX}' cy='${CY}' r='${r}' fill='none' stroke='${N}' stroke-width='${i === 0 ? 0 : 6}' opacity='${0.55 - i * 0.15}'/>`;
  });
  // eight symmetric candidate points, two highlighted (mirrored)
  Array.from({ length: 8 }).forEach((_, k) => {
    const a = (k / 8) * Math.PI * 2 - Math.PI / 2;
    const rr = k % 2 === 0 ? 120 : 170;
    const x = CX + Math.cos(a) * rr;
    const y = CY + Math.sin(a) * rr;
    const hot = k === 2 || k === 6;
    s += `<circle cx='${x.toFixed(1)}' cy='${y.toFixed(1)}' r='${hot ? 22 : 15}' fill='${hot ? F : N}'/>`;
  });
  s += `<circle cx='${CX}' cy='${CY}' r='34' fill='${F}'/><circle cx='${CX}' cy='${CY}' r='13' fill='${C}'/>`;
  return s;
}

const ASSETS: Record<string, [string, string]> = {
  zyphron: [
    // terminal (centred window)
    `<rect x='200' y='90' width='400' height='320' rx='24' fill='${N}'/>
     <circle cx='244' cy='132' r='11' fill='${F}'/><circle cx='282' cy='132' r='11' fill='${C}'/><circle cx='320' cy='132' r='11' fill='${C}'/>
     <rect x='244' y='190' width='150' height='20' rx='10' fill='${F}'/>
     <rect x='244' y='236' width='312' height='16' rx='8' fill='${C}'/>
     <rect x='244' y='276' width='250' height='16' rx='8' fill='${C}'/>
     <rect x='244' y='316' width='300' height='16' rx='8' fill='${C}'/>`,
    // deploy stack + bolt (centred column)
    `<path d='M400 44 l50 66 h-32 v34 h-36 v-34 h-32 z' fill='${F}'/>
     <rect x='300' y='176' width='200' height='72' rx='16' fill='${N}'/>
     <rect x='280' y='268' width='240' height='72' rx='16' fill='${F}'/>
     <rect x='320' y='360' width='160' height='72' rx='16' fill='${N}'/>`,
  ],
  "eeg-analysis": [
    bars(),
    // head with an EEG trace and electrode points (centred)
    `<ellipse cx='400' cy='250' rx='150' ry='170' fill='${N}'/>
     <path d='M290 250 h40 l20 -50 l30 100 l25 -80 l20 50 l25 -20 h60' fill='none' stroke='${F}' stroke-width='16' stroke-linecap='round' stroke-linejoin='round'/>
     <circle cx='400' cy='110' r='14' fill='${C}'/><circle cx='300' cy='170' r='12' fill='${C}'/><circle cx='500' cy='170' r='12' fill='${C}'/>
     <circle cx='300' cy='330' r='12' fill='${C}'/><circle cx='500' cy='330' r='12' fill='${C}'/><circle cx='400' cy='390' r='14' fill='${C}'/>`,
  ],
  "totp-authenticator": [
    // padlock (centred)
    `<rect x='290' y='220' width='220' height='190' rx='28' fill='${N}'/>
     <path d='M330 220 v-46 a70 70 0 0 1 140 0 v46' fill='none' stroke='${N}' stroke-width='36'/>
     <circle cx='400' cy='300' r='30' fill='${F}'/>
     <rect x='386' y='300' width='28' height='66' rx='14' fill='${F}'/>`,
    // shield + check (centred)
    `<path d='M400 68 L558 128 V268 C558 348 488 398 400 428 C312 398 242 348 242 268 V128 Z' fill='${N}'/>
     <path d='M356 250 l34 36 l74 -82' fill='none' stroke='${F}' stroke-width='26' stroke-linecap='round' stroke-linejoin='round'/>`,
  ],
  advancemask: [
    // mask with a filter vent (centred)
    `<path d='M220 200 C220 130 300 110 400 110 C500 110 580 130 580 200 L580 300 C580 380 490 420 400 420 C310 420 220 380 220 300 Z' fill='${N}'/>
     <line x1='120' y1='200' x2='220' y2='220' stroke='${N}' stroke-width='14' stroke-linecap='round'/>
     <line x1='680' y1='200' x2='580' y2='220' stroke='${N}' stroke-width='14' stroke-linecap='round'/>
     <circle cx='400' cy='270' r='78' fill='${F}'/><circle cx='400' cy='270' r='50' fill='${C}'/><circle cx='400' cy='270' r='18' fill='${F}'/>`,
    retrieval(),
  ],
  graph: [graph(), retrieval()],
  campusfix: [
    // DAG (symmetric diamond)
    `<g stroke='${N}' stroke-width='8' opacity='0.5'>
       <line x1='250' y1='250' x2='360' y2='140'/>
       <line x1='250' y1='250' x2='360' y2='360'/>
       <line x1='440' y1='140' x2='550' y2='250'/>
       <line x1='440' y1='360' x2='550' y2='250'/>
     </g>
     <rect x='150' y='205' width='150' height='90' rx='16' fill='${N}'/>
     <rect x='325' y='95' width='150' height='90' rx='16' fill='${N}'/>
     <rect x='325' y='315' width='150' height='90' rx='16' fill='${N}'/>
     <rect x='500' y='205' width='150' height='90' rx='16' fill='${F}'/>`,
    // branch (symmetric)
    `<g stroke='${N}' stroke-width='10' fill='none' opacity='0.5'>
       <path d='M206 250 C300 250 340 150 384 145'/>
       <path d='M206 250 C300 250 340 350 384 355'/>
       <path d='M416 145 C500 150 540 250 594 250'/>
       <path d='M416 355 C500 350 540 250 594 250'/>
     </g>
     <circle cx='170' cy='250' r='36' fill='${N}'/>
     <circle cx='400' cy='145' r='36' fill='${F}'/>
     <circle cx='400' cy='355' r='36' fill='${N}'/>
     <circle cx='630' cy='250' r='36' fill='${N}'/>`,
  ],
  libraiq: [
    // book stack (centred)
    `<rect x='250' y='330' width='300' height='70' rx='12' fill='${N}'/>
     <rect x='280' y='250' width='250' height='70' rx='12' fill='${F}'/>
     <rect x='265' y='170' width='280' height='70' rx='12' fill='${N}'/>
     <rect x='300' y='96' width='200' height='64' rx='12' fill='${F}'/>
     <line x1='300' y1='365' x2='500' y2='365' stroke='${C}' stroke-width='8' stroke-linecap='round'/>
     <line x1='315' y1='205' x2='495' y2='205' stroke='${C}' stroke-width='8' stroke-linecap='round'/>`,
    // dashboard bars (symmetric heights, centred)
    `<line x1='140' y1='120' x2='660' y2='120' stroke='${F}' stroke-width='6' opacity='0.5'/>
     <rect x='150' y='300' width='70' height='110' rx='10' fill='${N}'/>
     <rect x='260' y='240' width='70' height='170' rx='10' fill='${N}'/>
     <rect x='370' y='180' width='70' height='230' rx='10' fill='${F}'/>
     <rect x='480' y='240' width='70' height='170' rx='10' fill='${N}'/>
     <rect x='590' y='300' width='70' height='110' rx='10' fill='${N}'/>`,
  ],
};

export function motifAsset(slug: string, variant: 0 | 1 = 0): string {
  const pair = ASSETS[slug] ?? ASSETS.zyphron;
  return wrap(pair[variant]);
}
