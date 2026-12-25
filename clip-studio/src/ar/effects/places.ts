// Backgrounds, painted in code. The person is cut out by the segmentation model.
import { seeded } from "./parts";
import type { Effect } from "./types";

type Ctx = CanvasRenderingContext2D;

function sky(ctx: Ctx, w: number, h: number, stops: [number, string][]) {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  for (const [at, color] of stops) g.addColorStop(at, color);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
}

export const blurRoom: Effect = {
  slug: "blur",
  name: "Blur Room",
  group: "places",
  colors: ["#b9c2cc", "#76828e"],
  needs: { person: true },
  background: { kind: "blur" },
  catalog: { kind: "overlay", fallback: "none", description: "Keeps you sharp and hides the room behind you." },
};

export const sunset: Effect = {
  slug: "beach-sunset",
  name: "Sunset Beach",
  group: "places",
  colors: ["#ff9a5a", "#5b3b7a"],
  needs: { person: true },
  grade: { warmth: 0.28, contrast: 1.03 },
  catalog: { kind: "overlay", fallback: "color_grade", description: "A La Union sunset behind you." },
  background: {
    kind: "scene",
    paint(ctx, w, h) {
      sky(ctx, w, h, [[0, "#34285e"], [0.22, "#8a3f78"], [0.4, "#e8695a"], [0.54, "#ffb35c"], [0.6, "#ffe0a0"]]);
      const random = seeded(8);
      const sea = h * 0.6;
      const sun = ctx.createRadialGradient(w * 0.66, sea, 0, w * 0.66, sea, w * 0.6);
      sun.addColorStop(0, "rgba(255,246,214,1)");
      sun.addColorStop(0.17, "rgba(255,236,170,.95)");
      sun.addColorStop(0.2, "rgba(255,190,110,.5)");
      sun.addColorStop(1, "rgba(255,150,90,0)");
      ctx.fillStyle = sun;
      ctx.fillRect(0, 0, w, sea);
      ctx.save();
      ctx.filter = `blur(${w * 0.012}px)`;
      for (let i = 0; i < 26; i++) {
        ctx.fillStyle = `rgba(${200 + random() * 55},${90 + random() * 60},${110 + random() * 40},${0.16 + random() * 0.2})`;
        ctx.beginPath();
        ctx.ellipse(random() * w, h * (0.1 + random() * 0.4), w * (0.08 + random() * 0.24), h * (0.004 + random() * 0.011), 0, 0, 7);
        ctx.fill();
      }
      ctx.restore();
      const water = ctx.createLinearGradient(0, sea, 0, h * 0.88);
      water.addColorStop(0, "#f7a65f");
      water.addColorStop(0.25, "#a9587a");
      water.addColorStop(1, "#3c2c5e");
      ctx.fillStyle = water;
      ctx.fillRect(0, sea, w, h * 0.3);
      for (let i = 0; i < 240; i++) {
        const t = random() ** 1.6;
        const y = sea + t * h * 0.27;
        const spread = w * (0.05 + t * 0.5);
        const near = random() < 0.55;
        ctx.fillStyle = near ? `rgba(255,232,170,${0.55 * (1 - t) + 0.1})` : `rgba(60,34,80,${0.12 + t * 0.12})`;
        ctx.fillRect((near ? w * 0.66 : random() * w) + (random() - 0.5) * spread, y, w * (0.02 + random() * 0.09) * (0.4 + t), Math.max(1, h * 0.0022 * (0.5 + t)));
      }
      const sand = ctx.createLinearGradient(0, h * 0.86, 0, h);
      sand.addColorStop(0, "#8d5a5a");
      sand.addColorStop(1, "#4a2e3c");
      ctx.fillStyle = sand;
      ctx.beginPath();
      ctx.moveTo(0, h * 0.89);
      ctx.bezierCurveTo(w * 0.3, h * 0.855, w * 0.6, h * 0.9, w, h * 0.86);
      ctx.lineTo(w, h);
      ctx.lineTo(0, h);
      ctx.fill();
      // Coconut trees as dark shapes on the left.
      ctx.strokeStyle = ctx.fillStyle = "#1c1226";
      for (const [x, top, lean, size] of [[0.1, 0.27, 0.1, 1], [0.0, 0.38, 0.09, 0.8]] as const) {
        ctx.lineWidth = w * 0.02 * size;
        ctx.lineCap = "round";
        const [tx, ty] = [w * (x + lean), h * top];
        ctx.beginPath();
        ctx.moveTo(w * x, h * 0.92);
        ctx.quadraticCurveTo(w * x, h * (top + 0.25), tx, ty);
        ctx.stroke();
        for (let i = 0; i < 9; i++) {
          const a = -Math.PI * 1.12 + (i / 8) * Math.PI * 1.24;
          const l = w * 0.24 * size;
          const [ex, ey] = [tx + Math.cos(a) * l, ty + Math.sin(a) * l * 0.55 + l * 0.42];
          ctx.beginPath();
          ctx.moveTo(tx, ty);
          ctx.quadraticCurveTo(tx + Math.cos(a) * l * 0.62, ty + Math.sin(a) * l * 0.75, ex, ey);
          ctx.quadraticCurveTo(tx + Math.cos(a) * l * 0.5, ty + Math.sin(a) * l * 0.45, tx, ty + w * 0.012);
          ctx.fill();
        }
      }
    },
  },
};

export const space: Effect = {
  slug: "deep-space",
  name: "Deep Space",
  group: "places",
  colors: ["#2b1a5e", "#ff5fa2"],
  needs: { person: true },
  grade: { contrast: 1.07, saturation: 1.08, shadowTint: [0.015, 0, 0.05] },
  catalog: { kind: "overlay", fallback: "color_grade", description: "Stars, a nebula and a ringed planet behind you." },
  background: {
    kind: "scene",
    paint(ctx, w, h) {
      sky(ctx, w, h, [[0, "#070614"], [0.5, "#130d2e"], [1, "#05040d"]]);
      const random = seeded(14);
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      for (let i = 0; i < 60; i++) {
        const t = random();
        const [x, y] = [w * (t + (random() - 0.5) * 0.4), h * (0.75 - t * 0.6 + (random() - 0.5) * 0.26)];
        const r = w * (0.1 + random() * 0.3);
        const g = ctx.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0, `hsla(${[262, 318, 205][i % 3]} 85% 55% / ${0.035 + random() * 0.05})`);
        g.addColorStop(1, "transparent");
        ctx.fillStyle = g;
        ctx.fillRect(x - r, y - r, r * 2, r * 2);
      }
      for (let i = 0; i < 520; i++) {
        const big = random() > 0.96;
        ctx.fillStyle = `hsla(${200 + random() * 70} 80% 88% / ${0.3 + random() * 0.7})`;
        ctx.beginPath();
        ctx.arc(random() * w, random() * h, w * (big ? 0.0034 : 0.0005 + random() * 0.0013), 0, 7);
        ctx.fill();
      }
      ctx.restore();
      const [px, py, r] = [w * 0.79, h * 0.2, w * 0.15];
      const ring = (from: number, to: number) => {
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(-0.36);
        ctx.scale(1, 0.26);
        for (const [k, color] of [[1.5, "rgba(255,205,160,.75)"], [1.75, "rgba(226,150,190,.6)"], [1.95, "rgba(170,130,220,.45)"]] as const) {
          ctx.strokeStyle = color;
          ctx.lineWidth = r * 0.17;
          ctx.beginPath();
          ctx.arc(0, 0, r * k, from, to);
          ctx.stroke();
        }
        ctx.restore();
      };
      ring(Math.PI, Math.PI * 2);
      const body = ctx.createRadialGradient(px - r * 0.45, py - r * 0.45, r * 0.1, px, py, r * 1.05);
      body.addColorStop(0, "#ffd9b0");
      body.addColorStop(0.5, "#d8708f");
      body.addColorStop(1, "#2a1238");
      ctx.fillStyle = body;
      ctx.beginPath();
      ctx.arc(px, py, r, 0, 7);
      ctx.fill();
      ring(0, Math.PI);
    },
  },
};

export const neonCity: Effect = {
  slug: "night-city",
  name: "Night City",
  group: "places",
  colors: ["#ff2bd6", "#0b1b3d"],
  needs: { person: true },
  grade: { contrast: 1.08, saturation: 1.1, shadowTint: [0.03, 0, 0.06] },
  catalog: { kind: "overlay", fallback: "color_grade", description: "City lights at night." },
  background: {
    kind: "scene",
    paint(ctx, w, h) {
      sky(ctx, w, h, [[0, "#060a1f"], [0.55, "#2a1450"], [0.8, "#6b1d63"], [1, "#12081f"]]);
      const random = seeded(33);
      for (const [depth, base, tall] of [[0.35, 0.8, 0.44], [0.65, 0.88, 0.4], [1, 1, 0.36]] as const) {
        let x = -w * 0.05;
        while (x < w) {
          const bw = w * (0.09 + random() * 0.12) * (0.6 + depth * 0.5);
          const bh = h * tall * (0.45 + random() * 0.75);
          const y = h * base - bh;
          ctx.fillStyle = `hsl(${250 + random() * 30} 45% ${17 - depth * 11}%)`;
          ctx.fillRect(x, y, bw, h - y);
          const cell = w * 0.014 * (0.7 + depth * 0.6);
          for (let wy = y + cell; wy < h * base; wy += cell * 1.9) {
            for (let wx = x + cell * 0.7; wx < x + bw - cell; wx += cell * 1.6) {
              if (random() > 0.42) continue;
              ctx.fillStyle = `hsla(${[45, 190, 320, 45][Math.floor(random() * 4)]} 95% 68% / ${0.25 + random() * 0.65 * depth})`;
              ctx.fillRect(wx, wy, cell * 0.8, cell);
            }
          }
          if (random() > 0.55) {
            const color = ["#ff2bd6", "#00e5ff", "#ffd23f"][Math.floor(random() * 3)];
            ctx.save();
            ctx.shadowColor = ctx.fillStyle = color;
            ctx.shadowBlur = w * 0.04;
            ctx.fillRect(x + bw * 0.42, y + bh * 0.1, bw * 0.12, bh * (0.15 + random() * 0.2));
            ctx.restore();
          }
          x += bw * (1 + random() * 0.12);
        }
      }
      // Out-of-focus street lights in front.
      ctx.globalCompositeOperation = "lighter";
      for (let i = 0; i < 34; i++) {
        const [x, y, r] = [random() * w, h * (0.6 + random() * 0.4), w * (0.02 + random() * 0.055)];
        ctx.fillStyle = `hsla(${[320, 190, 40][i % 3]} 100% 60% / ${0.06 + random() * 0.13})`;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, 7);
        ctx.fill();
      }
    },
  },
};
