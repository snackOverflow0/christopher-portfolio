import {
  CanvasTexture, CatmullRomCurve3, Color, CylinderGeometry, DoubleSide, Group, Mesh, MeshBasicMaterial, MeshStandardMaterial, PlaneGeometry,
  SRGBColorSpace, TorusGeometry, TubeGeometry, Vector3,
} from "three";
import { glossy, LIGHT_BLEND, matte, put } from "./parts";
import type { Effect } from "./types";

export const visor: Effect = {
  slug: "neon-visor",
  name: "Neon Visor",
  group: "faces",
  colors: ["#00e5ff", "#ff2bd6"],
  needs: { face: true },
  glow: 0.9,
  grade: { contrast: 1.08, saturation: 1.12, shadowTint: [0.03, 0, 0.07] },
  catalog: { kind: "face_filter", fallback: "color_grade", description: "A glowing visor from the future." },
  build({ head }) {
    const canvas = document.createElement("canvas");
    canvas.width = 1024;
    canvas.height = 192;
    const ctx = canvas.getContext("2d")!;
    const screen = new CanvasTexture(canvas);
    screen.colorSpace = SRGBColorSpace;

    const all = new Group();
    all.position.set(0, 2.55, 0);
    head.add(all);
    // A curved band around the eyes: part of a cylinder that opens toward the back.
    const arc = 2.5;
    const start = Math.PI - arc / 2 + Math.PI;
    const band = new CylinderGeometry(8.15, 7.95, 3.9, 96, 1, true, start, arc);
    const shell = put(all, band, glossy({ color: "#05070d", transparent: true, opacity: 0.86, metalness: 0.6, roughness: 0.08, side: DoubleSide }), { at: [0, 0, -1.7], size: [1, 1, 1] });
    const lights = new Mesh(band, new MeshBasicMaterial({ map: screen, side: DoubleSide, ...LIGHT_BLEND }));
    lights.position.copy(shell.position);
    lights.scale.set(1.006, 0.98, 1.006);
    all.add(lights);

    const edge = (y: number, r: number, color: string) => {
      const curve = new CatmullRomCurve3(Array.from({ length: 40 }, (_, i) => {
        const a = start + (i / 39) * arc;
        return new Vector3(Math.sin(a) * r, y, Math.cos(a) * r - 1.7);
      }));
      return put(all, new TubeGeometry(curve, 96, 0.13, 8), new MeshStandardMaterial({ color: "#000", emissive: new Color(color), emissiveIntensity: 2.6 }));
    };
    const top = edge(1.97, 8.18, "#00e5ff");
    const bottom = edge(-1.97, 7.98, "#ff2bd6");
    for (const side of [-1, 1]) {
      const arm = new CatmullRomCurve3([[7.75, 0, 0.8], [8.3, 0, -2], [8.1, -0.6, -6]].map(([x, y, z]) => new Vector3(side * x, y, z)));
      put(all, new TubeGeometry(arm, 24, 0.75, 12), glossy({ color: "#0b0e18" }), { size: [1, 1, 1] });
    }

    let since = 1;
    return {
      update({ face, dt, time }) {
        since += dt;
        if (since < 1 / 20) return;
        since = 0;
        const { smile, mouthOpen, blinkLeft, blinkRight } = face.signals;
        ctx.fillStyle = "#000";
        ctx.fillRect(0, 0, 1024, 192);
        // A sound-wave bar that grows with the mouth, and two eyes that blink and smile.
        for (let i = 0; i < 64; i++) {
          const near = 1 - Math.abs(i - 31.5) / 32;
          const h = 6 + near * (18 + mouthOpen * 90) * (0.45 + 0.55 * Math.abs(Math.sin(time * 6 + i * 0.7)));
          ctx.fillStyle = `hsl(${185 + (i / 64) * 125} 100% 60% / .32)`;
          ctx.fillRect(i * 16 + 3, 186 - h, 10, h);
        }
        ctx.lineCap = "round";
        ctx.lineWidth = 13;
        ctx.strokeStyle = "#7df9ff";
        ctx.shadowColor = "#00e5ff";
        ctx.shadowBlur = 22;
        for (const [x, blink] of [[352, blinkRight], [672, blinkLeft]] as const) {
          ctx.beginPath();
          if (smile > 0.4) ctx.arc(x, 104, 36, Math.PI * 1.15, Math.PI * 1.85);
          else ctx.ellipse(x, 84, 32, Math.max(2, 34 * (1 - blink)), 0, 0, 7);
          ctx.stroke();
        }
        ctx.shadowBlur = 0;
        screen.needsUpdate = true;
        const beat = 2.3 + Math.sin(time * 4) * 0.7;
        (top.material as MeshStandardMaterial).emissiveIntensity = beat;
        (bottom.material as MeshStandardMaterial).emissiveIntensity = 4.6 - beat;
      },
    };
  },
};

export const headphones: Effect = {
  slug: "headphones",
  name: "DJ Headphones",
  hint: "Nod to the beat",
  group: "faces",
  colors: ["#23232b", "#ff4d6d"],
  needs: { face: true },
  glow: 0.7,
  catalog: { kind: "face_filter", fallback: "overlay", description: "Headphones with light rings that pulse when you nod." },
  build({ head }) {
    const shell = glossy({ color: "#1b1b22", roughness: 0.3 });
    const soft = matte({ color: "#0f0f13", roughness: 0.95 });
    const band = new CatmullRomCurve3(Array.from({ length: 24 }, (_, i) => {
      const a = (i / 23) * Math.PI;
      return new Vector3(Math.cos(a) * 9.2, 1.2 + Math.sin(a) * 11.2, -3.6);
    }));
    put(head, new TubeGeometry(band, 80, 0.62, 12), shell, { size: [1, 1, 1] });
    const padding = new CatmullRomCurve3(band.points.slice(5, 19).map((p) => new Vector3(p.x * 0.94, 1.2 + (p.y - 1.2) * 0.945, p.z)));
    put(head, new TubeGeometry(padding, 60, 0.75, 12), soft);
    const rings: MeshStandardMaterial[] = [];
    for (const side of [-1, 1]) {
      const cup = new Group();
      cup.position.set(side * 9, 0.6, -3.6);
      cup.rotation.z = -side * Math.PI / 2;
      head.add(cup);
      put(cup, new CylinderGeometry(3.3, 3.5, 1.7, 48), shell, { at: [0, 0.9, 0] });
      put(cup, new TorusGeometry(2.6, 0.85, 16, 48), soft, { at: [0, -0.35, 0], turn: [Math.PI / 2, 0, 0] });
      const glow = new MeshStandardMaterial({ color: "#000", emissive: new Color("#ff4d6d"), emissiveIntensity: 2 });
      rings.push(glow);
      put(cup, new TorusGeometry(2.35, 0.2, 12, 64), glow, { at: [0, 1.8, 0], turn: [Math.PI / 2, 0, 0] });
      put(cup, new CylinderGeometry(1.5, 1.5, 0.2, 40), glossy({ color: "#3a3a46", metalness: 0.9 }), { at: [0, 1.8, 0] });
    }
    let last = 0;
    let beat = 0;
    let hue = 0.97;
    return {
      update({ face, dt }) {
        const speed = Math.abs(face.position.y - last) / dt;
        last = face.position.y;
        if (speed > 9 && beat < 0.35) {
          beat = 1;
          hue = (hue + 0.17) % 1;
        }
        beat = Math.max(0, beat - dt * 2.4);
        for (const ring of rings) {
          ring.emissive.setHSL(hue, 1, 0.55);
          ring.emissiveIntensity = 1.1 + beat * 3.4;
        }
      },
    };
  },
};

export const halo: Effect = {
  slug: "halo",
  name: "Angel",
  group: "faces",
  colors: ["#fff3c4", "#a7c7ff"],
  needs: { face: true },
  glow: 0.55,
  grade: { brightness: 1.05, fade: 0.06, warmth: 0.12, saturation: 0.95 },
  catalog: { kind: "face_filter", fallback: "color_grade", description: "A floating halo and soft light." },
  build({ head }) {
    const ring = put(head, new TorusGeometry(5.6, 0.5, 20, 96), new MeshStandardMaterial({ color: "#5a4310", emissive: new Color("#ffd76a"), emissiveIntensity: 1.9, roughness: 0.3 }), { turn: [Math.PI / 2 - 0.12, 0, 0] });
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 128;
    const ctx = canvas.getContext("2d")!;
    // Light is added to the picture, so black means nothing.
    const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 64);
    g.addColorStop(0, "#7d6838");
    g.addColorStop(0.45, "#3b2f16");
    g.addColorStop(1, "#000000");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    const shine = new CanvasTexture(canvas);
    shine.colorSpace = SRGBColorSpace;
    const aura = put(head, new PlaneGeometry(46, 46), new MeshBasicMaterial({ map: shine, ...LIGHT_BLEND }), { at: [0, 5, -13] });
    return {
      update({ time }) {
        ring.position.set(0, 14.6 + Math.sin(time * 1.6) * 0.4, -3.6);
        (ring.material as MeshStandardMaterial).emissiveIntensity = 1.9 + Math.sin(time * 2.3) * 0.25;
        aura.scale.setScalar(1 + Math.sin(time * 1.1) * 0.04);
      },
    };
  },
};

