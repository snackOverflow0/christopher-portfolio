import {
  BoxGeometry, CanvasTexture, ConeGeometry, DoubleSide, Group, LatheGeometry, RepeatWrapping, SphereGeometry, SRGBColorSpace,
  TorusGeometry, Vector2, CatmullRomCurve3, TubeGeometry, Vector3, CylinderGeometry, MeshStandardMaterial, Color,
} from "three";
import { glossy, gold, matte, put, seeded, slab, Spring } from "./parts";
import type { Effect } from "./types";

/** Thin strips of woven palm leaf, drawn once. */
function weave() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 256;
  const ctx = canvas.getContext("2d")!;
  const random = seeded(4);
  const cell = 32;
  for (let y = 0; y < 256; y += cell) {
    for (let x = 0; x < 256; x += cell) {
      const across = (x / cell + y / cell) % 2 === 0;
      const light = 58 + random() * 10;
      const shade = ctx.createLinearGradient(x, y, across ? x : x + cell, across ? y + cell : y);
      shade.addColorStop(0, `hsl(36 52% ${light - 20}%)`);
      shade.addColorStop(0.5, `hsl(38 56% ${light}%)`);
      shade.addColorStop(1, `hsl(34 50% ${light - 22}%)`);
      ctx.fillStyle = shade;
      ctx.fillRect(x, y, cell, cell);
    }
  }
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.wrapS = texture.wrapT = RepeatWrapping;
  texture.repeat.set(16, 5);
  texture.anisotropy = 4;
  return texture;
}

export const salakot: Effect = {
  slug: "salakot",
  name: "Salakot",
  group: "faces",
  colors: ["#d2a35a", "#6b3f1d"],
  needs: { face: true },
  catalog: { kind: "face_filter", fallback: "overlay", description: "The wide woven hat of the Philippines." },
  build({ head }) {
    const hat = new Group();
    head.add(hat);
    const outline = [[0, 6.4], [1, 6.2], [2.4, 5.6], [4.4, 4.5], [7, 3.1], [10, 1.6], [12.8, 0.35], [14.4, -0.35], [14.6, -0.65]].map(([r, y]) => new Vector2(r, y));
    put(hat, new LatheGeometry(outline, 96), matte({ map: weave(), roughness: 0.75, side: DoubleSide }));
    const wood = matte({ color: "#5d3418", roughness: 0.55 });
    put(hat, new TorusGeometry(14.5, 0.3, 10, 96), wood, { at: [0, -0.55, 0], turn: [Math.PI / 2, 0, 0] });
    put(hat, new TorusGeometry(7.4, 0.14, 8, 72), wood, { at: [0, 2.95, 0], turn: [Math.PI / 2, 0, 0] });
    put(hat, new CylinderGeometry(0.9, 1.5, 0.7, 32), gold(), { at: [0, 6.4, 0] });
    put(hat, new ConeGeometry(0.5, 1.9, 24), gold(), { at: [0, 7.5, 0] });
    put(hat, new SphereGeometry(0.42, 16, 12), gold(), { at: [0, 6.95, 0] });
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      put(hat, slab([[-0.55, 0], [0, 1.5], [0.55, 0], [0, -0.7]], 0.08, 0.03), gold({ roughness: 0.35 }), {
        at: [Math.cos(a) * 11.2, 1.15, Math.sin(a) * 11.2], turn: [-Math.PI / 2 + 0.46, 0, -a - Math.PI / 2],
      });
    }
    const cord = matte({ color: "#8d2b22", roughness: 0.8 });
    const straps = [-1, 1].map((side) => {
      const curve = new CatmullRomCurve3([[8.2, 8, -2.6], [8.3, 2, -2.2], [7.4, -5, -0.6], [4.4, -9.4, 1.6], [0, -11.2, 2.6]].map(([x, y, z]) => new Vector3(side * x, y, z)));
      return put(head, new TubeGeometry(curve, 48, 0.16, 8), cord);
    });
    void straps;
    const tilt = new Spring(60, 6);
    return {
      update({ face, dt }) {
        const lag = tilt.update(-face.signals.browUp * 0.12, dt);
        hat.position.set(0, 7.7 + face.signals.browUp * 0.4, -3);
        hat.rotation.x = 0.03 + lag;
      },
    };
  },
};

export const flowers: Effect = {
  slug: "flower-crown",
  name: "Flower Crown",
  group: "faces",
  colors: ["#f2789f", "#7fb069"],
  needs: { face: true },
  catalog: { kind: "face_filter", fallback: "overlay", description: "A ring of sampaguita, gumamela and leaves." },
  build({ head }) {
    const ring = new Group();
    ring.position.set(0, 8.1, -2.9);
    ring.rotation.x = -0.24;
    head.add(ring);
    const random = seeded(11);
    const [rx, rz] = [8.35, 8.9];
    const vine = new CatmullRomCurve3(Array.from({ length: 40 }, (_, i) => {
      const a = (i / 40) * Math.PI * 2;
      return new Vector3(Math.cos(a) * rx, Math.sin(i * 2.1) * 0.25, Math.sin(a) * rz);
    }), true);
    put(ring, new TubeGeometry(vine, 160, 0.26, 8, true), matte({ color: "#4f7a3a" }));

    const petal = slab([[0, 0], [0.62, 0.55], [0.5, 1.35], [0, 1.6], [-0.5, 1.35], [-0.62, 0.55]], 0.05, 0.04);
    const leaf = slab([[0, 0], [0.42, 0.8], [0, 2.1], [-0.42, 0.8]], 0.03, 0.03);
    const middle = matte({ color: "#f4c542" });
    const leafy = [matte({ color: "#5c9147", side: DoubleSide }), matte({ color: "#3f7334", side: DoubleSide })];
    const tints = ["#e8315f", "#f7a1bd", "#fff6ee", "#f6863c", "#fff6ee"].map((color) => matte({ color, roughness: 0.65, side: DoubleSide }));
    for (let i = 0; i < 20; i++) {
      const a = (i / 20) * Math.PI * 2;
      const bloom = new Group();
      const big = i % 2 === 0;
      bloom.position.set(Math.cos(a) * rx, (random() - 0.5) * 0.7 + (big ? 0.25 : 0), Math.sin(a) * rz);
      bloom.lookAt(Math.cos(a) * 30, 6 + random() * 7, Math.sin(a) * 30);
      const size = (big ? 1.15 : 0.72) * (0.9 + random() * 0.25);
      const color = tints[i % tints.length];
      for (let p = 0; p < 5; p++) {
        const holder = new Group();
        holder.rotation.z = (p / 5) * Math.PI * 2;
        put(holder, petal, color, { turn: [-0.35, 0, 0], size });
        bloom.add(holder);
      }
      put(bloom, new SphereGeometry(0.36 * size, 14, 10), middle, { at: [0, 0, 0.32] });
      for (const l of [-1, 1]) put(bloom, leaf, leafy[i % 2], { at: [l * 0.5, 0, -0.35], turn: [0.2, 0, l * (1.5 + random() * 0.6)], size: 0.95 });
      ring.add(bloom);
    }
    return {};
  },
};

export const party: Effect = {
  slug: "birthday",
  name: "Birthday",
  hint: "Open your mouth",
  group: "faces",
  colors: ["#ff5d8f", "#4cc9f0"],
  needs: { face: true },
  catalog: { kind: "face_filter", fallback: "overlay", description: "A birthday cake hat. Blow to put out the candles." },
  glow: 0.45,
  build({ head }) {
    const cake = new Group();
    cake.position.set(0, 10.2, -2.6);
    cake.rotation.x = -0.14;
    head.add(cake);
    const cream = glossy({ color: "#f3e3d3", roughness: 0.6, clearcoat: 0.2 });
    const pink = glossy({ color: "#ff8fb1", roughness: 0.45, clearcoat: 0.4 });
    put(cake, new CylinderGeometry(6, 6.2, 3.2, 64), cream, { at: [0, 1.2, 0] });
    put(cake, new CylinderGeometry(4, 4.1, 2.8, 64), pink, { at: [0, 4.2, 0] });
    put(cake, new CylinderGeometry(7.3, 7.3, 0.3, 64), gold({ roughness: 0.4 }), { at: [0, -0.5, 0] });
    for (const [n, r, y, m] of [[22, 6.05, 2.85, pink], [16, 4.05, 5.65, cream], [22, 6.2, -0.2, pink]] as const) {
      for (let i = 0; i < n; i++) put(cake, new SphereGeometry(0.52, 14, 10), m, { at: [Math.cos((i / n) * 6.283) * r, y, Math.sin((i / n) * 6.283) * r] });
    }
    const random = seeded(2);
    const sprinkle = new BoxGeometry(0.12, 0.45, 0.12);
    const colors = ["#4cc9f0", "#ffd166", "#06d6a0", "#ef476f"].map((color) => matte({ color }));
    for (let i = 0; i < 46; i++) {
      const a = random() * 6.283;
      put(cake, sprinkle, colors[i % 4], { at: [Math.cos(a) * 6.14, 0.3 + random() * 2, Math.sin(a) * 6.14], turn: [random() * 3, -a, random() * 3] });
    }
    const flames = [-2, 0, 2].map((x, i) => {
      put(cake, new CylinderGeometry(0.22, 0.22, 2.6, 16), matte({ color: ["#4cc9f0", "#ffd166", "#06d6a0"][i] }), { at: [x, 6.8, i === 1 ? 0.8 : 0] });
      const flame = put(cake, new SphereGeometry(0.42, 16, 14), new MeshStandardMaterial({ color: "#000000", emissive: new Color("#ffb13d"), emissiveIntensity: 2.4 }), { at: [x, 8.75, i === 1 ? 0.8 : 0] });
      return { flame, lit: 1 };
    });
    let out = 0;
    return {
      restart: () => { out = 0; },
      update({ face, dt, time }) {
        // Blowing looks like a round, slightly open mouth. The candles light again after a while.
        if (face.signals.pucker > 0.45 || face.signals.mouthOpen > 0.75) out = 3;
        out = Math.max(0, out - dt);
        flames.forEach((f, i) => {
          f.lit += ((out > 0 ? 0 : 1) - f.lit) * Math.min(1, dt * (out > 0 ? 9 - i * 2 : 3));
          const dance = 1 + Math.sin(time * 17 + i * 2) * 0.09 + Math.sin(time * 29 + i) * 0.06;
          f.flame.scale.set(f.lit * 0.9, f.lit * 1.9 * dance, f.lit * 0.9);
          f.flame.visible = f.lit > 0.03;
        });
      },
    };
  },
};

