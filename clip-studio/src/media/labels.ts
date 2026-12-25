// Draws text on the clip. The editor and the finished video use the same code, so they match.
import type { TextLabel } from "./clip";

export const LABEL_COLORS = ["#ffffff", "#111111", "#ff3b57", "#ffd23f", "#2fe6a7", "#3aa8ff", "#c77dff"];
export const LABEL_LIMIT = 80;
const FONT = '"Onest Variable", system-ui, sans-serif';

function lines(ctx: CanvasRenderingContext2D, text: string, room: number) {
  const out: string[] = [];
  for (const paragraph of text.split("\n")) {
    let line = "";
    for (const word of paragraph.split(" ")) {
      const longer = line ? `${line} ${word}` : word;
      if (line && ctx.measureText(longer).width > room) {
        out.push(line);
        line = word;
      } else line = longer;
    }
    out.push(line);
  }
  return out;
}

const isLight = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  return r * 0.299 + g * 0.587 + b * 0.114 > 150;
};

export type Box = { x: number; y: number; width: number; height: number };

/** Returns the space the text takes, in pixels, so it can be picked up with a finger. */
export function drawLabel(ctx: CanvasRenderingContext2D, label: TextLabel, width: number, height: number): Box {
  const size = width * 0.075 * label.size;
  ctx.save();
  ctx.font = `800 ${size}px ${FONT}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const rows = lines(ctx, label.text || " ", width * 0.86);
  const step = size * 1.24;
  const [cx, cy] = [label.x * width, label.y * height];
  const widest = Math.max(...rows.map((row) => ctx.measureText(row).width));
  const box = { x: cx - widest / 2 - size * 0.4, y: cy - (rows.length * step) / 2 - size * 0.15, width: widest + size * 0.8, height: rows.length * step + size * 0.3 };

  rows.forEach((row, i) => {
    const y = cy + (i - (rows.length - 1) / 2) * step;
    if (label.style === "box" && row) {
      const w = ctx.measureText(row).width + size * 0.7;
      ctx.fillStyle = label.color;
      ctx.beginPath();
      ctx.roundRect(cx - w / 2, y - step / 2 - size * 0.02, w, step + size * 0.04, size * 0.26);
      ctx.fill();
      ctx.fillStyle = isLight(label.color) ? "#111111" : "#ffffff";
      ctx.fillText(row, cx, y + size * 0.03);
    } else if (label.style === "neon") {
      ctx.shadowColor = label.color;
      ctx.fillStyle = "#ffffff";
      for (const blur of [0.9, 0.45, 0.2]) {
        ctx.shadowBlur = size * blur;
        ctx.fillText(row, cx, y);
      }
      ctx.shadowBlur = 0;
    } else {
      ctx.lineJoin = "round";
      ctx.lineWidth = size * 0.16;
      ctx.strokeStyle = isLight(label.color) ? "rgba(0,0,0,.55)" : "rgba(255,255,255,.75)";
      ctx.strokeText(row, cx, y);
      ctx.fillStyle = label.color;
      ctx.fillText(row, cx, y);
    }
  });
  ctx.restore();
  return box;
}
