/** Canvas-side copy of the theme tokens in globals.css. */
export const C = {
  bg: "#06080c",
  panel: "#0b0f16",
  line: "#1b2330",
  line2: "#273244",
  text: "#ebe7de",
  text2: "#a7aebb",
  mute: "#677180",
  signal: "#ff5a1f",
  blue: "#4d7cff",
  cyan: "#39d5ff",
  green: "#3dff9a",
  amber: "#ffc53d",
} as const;

export const rgba = (hex: string, a: number) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
};
