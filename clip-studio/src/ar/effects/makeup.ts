// Makeup is painted on a square picture that MediaPipe's face map wraps around the face.
import { uvPoint } from "../canonicalFace";
import { EYE_LEFT, EYE_RIGHT, LIPS_INNER, LIPS_OUTER } from "../landmarks";
import type { Effect } from "./types";

type Ctx = CanvasRenderingContext2D;

function soft(ctx: Ctx, size: number, u: number, v: number, radius: number, color: string, alpha: number, stretch = 1, turn = 0) {
  ctx.save();
  ctx.translate(u * size, v * size);
  ctx.rotate(turn);
  ctx.scale(stretch, 1);
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, radius * size);
  const rgb = color.match(/\w\w/g)!.map((h) => parseInt(h, 16)).join(",");
  g.addColorStop(0, `rgba(${rgb},${alpha})`);
  g.addColorStop(0.55, `rgba(${rgb},${alpha * 0.45})`);
  g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = g;
  ctx.fillRect(-radius * size, -radius * size, radius * 2 * size, radius * 2 * size);
  ctx.restore();
}

function outline(ctx: Ctx, size: number, points: number[], close = true) {
  const p = points.map((i) => uvPoint(i).map((n) => n * size));
  ctx.beginPath();
  ctx.moveTo((p[0][0] + p[p.length - 1][0]) / 2, (p[0][1] + p[p.length - 1][1]) / 2);
  p.forEach((q, i) => {
    const n = p[(i + 1) % p.length];
    ctx.quadraticCurveTo(q[0], q[1], (q[0] + n[0]) / 2, (q[1] + n[1]) / 2);
  });
  if (close) ctx.closePath();
}

function lips(ctx: Ctx, size: number, color: string, alpha: number, edge = 3) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.filter = `blur(${edge * (size / 1024)}px)`;
  ctx.fillStyle = color;
  outline(ctx, size, LIPS_OUTER);
  ctx.fill();
  ctx.restore();
  // Nothing on the teeth.
  ctx.save();
  ctx.globalCompositeOperation = "destination-out";
  outline(ctx, size, LIPS_INNER);
  ctx.fill();
  ctx.restore();
}

/** Color above the eyes that stays out of the eyes themselves. */
function lids(ctx: Ctx, size: number, color: string, alpha: number, reach = 0.075) {
  for (const [top, turn] of [[159, 0.16], [386, -0.16]] as const) {
    const [u, v] = uvPoint(top);
    soft(ctx, size, u, v - 0.012, reach, color, alpha, 1.35, turn);
  }
}

function clearEyes(ctx: Ctx, size: number) {
  ctx.save();
  ctx.globalCompositeOperation = "destination-out";
  for (const eye of [EYE_RIGHT, EYE_LEFT]) {
    outline(ctx, size, eye);
    ctx.fill();
  }
  ctx.restore();
}

/** A tapered line along the upper lashes that ends in a wing. */
function liner(ctx: Ctx, size: number, color: string, width: number, wing: number) {
  const upper = [[133, 173, 157, 158, 159, 160, 161, 246, 33], [362, 398, 384, 385, 386, 387, 388, 466, 263]];
  ctx.fillStyle = color;
  upper.forEach((points, side) => {
    const dir = side === 0 ? -1 : 1;
    const p = points.map((i) => uvPoint(i).map((n) => n * size));
    const [ox, oy] = p[p.length - 1];
    ctx.beginPath();
    ctx.moveTo(p[0][0], p[0][1]);
    for (const [x, y] of p.slice(1)) ctx.lineTo(x, y);
    ctx.lineTo(ox + dir * wing * size, oy - wing * 0.62 * size);
    p.slice(1).reverse().forEach(([x, y], i, all) => {
      const t = 1 - i / all.length;
      ctx.lineTo(x, y - width * size * (0.25 + 0.75 * t));
    });
    ctx.closePath();
    ctx.fill();
  });
}

const both = (right: number, left: number, draw: (u: number, v: number, dir: number) => void) => {
  draw(...uvPoint(right), -1);
  draw(...uvPoint(left), 1);
};

export const blush: Effect = {
  slug: "blush",
  name: "Soft Blush",
  group: "makeup",
  colors: ["#ffd1d6", "#ff8fab"],
  needs: { face: true },
  grade: { brightness: 1.03, warmth: 0.1 },
  catalog: { kind: "face_filter", fallback: "color_grade", description: "Rosy cheeks and a warm glow." },
  makeup(ctx, size) {
    both(50, 280, (u, v, dir) => soft(ctx, size, u + dir * 0.012, v - 0.012, 0.13, "#ff6f8e", 0.62, 1.25, dir * -0.45));
    soft(ctx, size, 0.5, 0.52, 0.055, "#ff8a8a", 0.28);
    lids(ctx, size, "#f5a08f", 0.34);
    lips(ctx, size, "#e8697f", 0.62);
    clearEyes(ctx, size);
  },
};

export const glam: Effect = {
  slug: "red-lip",
  name: "Red Lip",
  group: "makeup",
  colors: ["#b3122b", "#2a1418"],
  needs: { face: true },
  grade: { contrast: 1.05, saturation: 1.04 },
  catalog: { kind: "face_filter", fallback: "color_grade", description: "Classic red lips and winged eyeliner." },
  makeup(ctx, size) {
    both(50, 280, (u, v, dir) => soft(ctx, size, u + dir * 0.02, v - 0.005, 0.12, "#c9705f", 0.42, 1.4, dir * -0.6));
    lids(ctx, size, "#8a5a4a", 0.5);
    liner(ctx, size, "rgba(14,8,10,.95)", 0.0115, 0.034);
    clearEyes(ctx, size);
    lips(ctx, size, "#b80f2c", 0.92, 2);
  },
};

export const fiesta: Effect = {
  slug: "fiesta",
  name: "Fiesta",
  group: "makeup",
  colors: ["#ffd23f", "#1d9bf0"],
  needs: { face: true },
  makeupBlend: "normal",
  grade: { saturation: 1.15, contrast: 1.03 },
  catalog: { kind: "face_filter", fallback: "color_grade", description: "Festival face paint with dots and gold." },
  makeup(ctx, size) {
    lids(ctx, size, "#12b5cb", 0.75, 0.07);
    clearEyes(ctx, size);
    const dot = (u: number, v: number, r: number, color: string) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(u * size, v * size, r * size, 0, 7);
      ctx.fill();
    };
    // Rows of dots that follow the eyebrow and the cheekbone, mirrored on both sides.
    const row = (points: [number, number][], colors: string[], r: number) => {
      for (const flip of [0, 1]) {
        points.forEach(([x, y], i) => {
          const u = flip ? 1 - x : x;
          const t = 1 - (Math.abs(i - (points.length - 1) / 2) / points.length) * 0.9;
          dot(u, y, r * t * 1.55, "rgba(20,16,30,.35)");
          dot(u, y, r * t * 1.3, "#fff8e7");
          dot(u, y, r * t, colors[i % colors.length]);
        });
      }
    };
    const line = (from: [number, number], bend: [number, number], to: [number, number], n: number): [number, number][] =>
      Array.from({ length: n }, (_, i) => {
        const t = i / (n - 1);
        const q = (a: number, b: number, c: number) => (1 - t) ** 2 * a + 2 * (1 - t) * t * b + t * t * c;
        return [q(from[0], bend[0], to[0]), q(from[1], bend[1], to[1])];
      });
    row(line([0.42, 0.225], [0.33, 0.175], [0.19, 0.265], 8), ["#ef2f4f", "#ffd23f"], 0.0125);
    row(line([0.17, 0.41], [0.22, 0.505], [0.37, 0.505], 8), ["#1d9bf0", "#ffd23f", "#ef2f4f"], 0.0135);
    row(line([0.2, 0.48], [0.24, 0.56], [0.345, 0.565], 6), ["#ffd23f"], 0.0085);
    // A sun on the forehead.
    for (let i = 0; i < 8; i++) {
      ctx.save();
      ctx.translate(0.5 * size, 0.185 * size);
      ctx.rotate((i / 8) * Math.PI * 2);
      ctx.fillStyle = "#ffd23f";
      ctx.strokeStyle = "rgba(120,70,0,.5)";
      ctx.lineWidth = size * 0.0016;
      ctx.beginPath();
      ctx.moveTo(-0.0085 * size, -0.026 * size);
      ctx.lineTo(0, -0.053 * size);
      ctx.lineTo(0.0085 * size, -0.026 * size);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    dot(0.5, 0.185, 0.023, "rgba(120,70,0,.5)");
    dot(0.5, 0.185, 0.021, "#ffd23f");
    lips(ctx, size, "#d81e4a", 0.8, 2);
  },
};

export const tiger: Effect = {
  slug: "tiger",
  name: "Tiger Paint",
  group: "makeup",
  colors: ["#ff8c1a", "#1a1208"],
  needs: { face: true },
  makeupBlend: "normal",
  grade: { contrast: 1.06, saturation: 1.1 },
  catalog: { kind: "face_filter", fallback: "color_grade", description: "Full tiger face paint." },
  makeup(ctx, size) {
    const s = (n: number) => n * size;
    ctx.save();
    ctx.filter = `blur(${size * 0.022}px)`;
    ctx.fillStyle = "rgba(255,134,22,.86)";
    ctx.beginPath();
    ctx.ellipse(s(0.5), s(0.46), s(0.36), s(0.39), 0, 0, 7);
    ctx.fill();
    ctx.fillStyle = "rgba(255,250,240,.94)";
    for (const u of [0.345, 0.655]) {
      ctx.beginPath();
      ctx.ellipse(s(u), s(0.3), s(0.062), s(0.032), 0, 0, 7);
      ctx.fill();
    }
    for (const u of [0.41, 0.59]) {
      ctx.beginPath();
      ctx.ellipse(s(u), s(0.665), s(0.115), s(0.085), 0, 0, 7);
      ctx.fill();
    }
    ctx.beginPath();
    ctx.ellipse(s(0.5), s(0.82), s(0.11), s(0.075), 0, 0, 7);
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = "rgba(18,12,8,.94)";
    const stripe = (x1: number, y1: number, bx: number, by: number, x2: number, y2: number, w: number) => {
      for (const f of [(u: number) => u, (u: number) => 1 - u]) {
        ctx.beginPath();
        ctx.moveTo(s(f(x1)), s(y1 - w));
        ctx.quadraticCurveTo(s(f(bx)), s(by - w * 0.6), s(f(x2)), s(y2));
        ctx.quadraticCurveTo(s(f(bx)), s(by + w * 0.9), s(f(x1)), s(y1 + w));
        ctx.closePath();
        ctx.fill();
      }
    };
    stripe(0.12, 0.33, 0.2, 0.29, 0.26, 0.31, 0.013);
    stripe(0.09, 0.46, 0.17, 0.44, 0.24, 0.47, 0.014);
    stripe(0.1, 0.57, 0.18, 0.56, 0.27, 0.6, 0.014);
    stripe(0.14, 0.68, 0.21, 0.66, 0.28, 0.69, 0.012);
    stripe(0.2, 0.78, 0.27, 0.755, 0.33, 0.77, 0.011);
    stripe(0.34, 0.13, 0.4, 0.17, 0.455, 0.165, 0.011);
    stripe(0.27, 0.19, 0.36, 0.225, 0.45, 0.215, 0.011);
    ctx.beginPath();
    ctx.moveTo(s(0.487), s(0.1));
    ctx.quadraticCurveTo(s(0.5), s(0.2), s(0.5), s(0.27));
    ctx.quadraticCurveTo(s(0.5), s(0.2), s(0.513), s(0.1));
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(s(0.5), s(0.56), s(0.052), s(0.034), 0, 0, 7);
    ctx.fill();
    ctx.fillRect(s(0.4965), s(0.58), s(0.007), s(0.07));
    for (const [u, v] of [[0.38, 0.64], [0.4, 0.665], [0.36, 0.672]]) for (const x of [u, 1 - u]) {
      ctx.beginPath();
      ctx.arc(s(x), s(v), s(0.0045), 0, 7);
      ctx.fill();
    }
    liner(ctx, size, "rgba(18,12,8,.95)", 0.012, 0.03);
    clearEyes(ctx, size);
    ctx.save();
    ctx.globalCompositeOperation = "destination-out";
    outline(ctx, size, LIPS_INNER);
    ctx.fill();
    ctx.restore();
  },
};
