import { CylinderGeometry, DoubleSide, Group, IcosahedronGeometry, SphereGeometry, TorusGeometry, LatheGeometry, Vector2 } from "three";
import { glossy, gold, matte, put, Spring } from "./parts";
import type { Effect } from "./types";

export const crown: Effect = {
  slug: "crown",
  name: "Golden Crown",
  group: "faces",
  colors: ["#e8b13c", "#8a2340"],
  needs: { face: true },
  glow: 0.25,
  catalog: { kind: "face_filter", fallback: "overlay", description: "A crown that sits on your head." },
  build({ head }) {
    const all = new Group();
    all.position.set(0, 9.4, -2.6);
    all.rotation.x = -0.16;
    head.add(all);

    const metal = gold({ side: DoubleSide });
    const radius = 7.1;
    const points = 8;
    // The wall rises and falls to make the points.
    const wall = new CylinderGeometry(radius * 1.07, radius, 4.6, 128, 12, true);
    const position = wall.getAttribute("position");
    for (let i = 0; i < position.count; i++) {
      const [x, y, z] = [position.getX(i), position.getY(i), position.getZ(i)];
      const wave = Math.abs(((((Math.atan2(z, x) / (Math.PI * 2)) * points) % 1) + 1.5) % 1 - 0.5) * 2;
      const up = (y + 2.3) / 4.6;
      const lean = 1 + up * 0.05;
      position.setXYZ(i, x * lean, -2.3 + up * (2.1 + 3.4 * wave ** 1.5), z * lean);
    }
    wall.computeVertexNormals();
    put(all, wall, metal);
    for (const y of [-2.3, -1.1]) put(all, new TorusGeometry(radius + 0.06, 0.26, 12, 96), metal, { at: [0, y, 0], turn: [Math.PI / 2, 0, 0] });

    const stones = [glossy({ color: "#c2183f", emissive: "#4d0014" }), glossy({ color: "#1d5fd0", emissive: "#04184d" }), glossy({ color: "#12965a", emissive: "#003319" })];
    for (let i = 0; i < points; i++) {
      const a = ((i + 0.5) / points) * Math.PI * 2;
      put(all, new SphereGeometry(0.42, 20, 14), metal, { at: [Math.cos(a) * radius * 1.12, 3.4, Math.sin(a) * radius * 1.12] });
      const b = (i / points) * Math.PI * 2;
      put(all, new IcosahedronGeometry(0.62, 1), stones[i % 3], { at: [Math.cos(b) * (radius + 0.2), -1.7, Math.sin(b) * (radius + 0.2)], turn: [0, -b, 0], size: [0.6, 1, 1] });
    }
    const cap = [0, 1.5, 3, 4.5, 6, 6.8].map((r, i) => new Vector2(r, 2.3 - i * i * 0.15));
    put(all, new LatheGeometry(cap, 48), matte({ color: "#7a1230", roughness: 0.9, side: DoubleSide }), { at: [0, -0.4, 0] });

    const drop = new Spring(90, 8);
    drop.reset(9);
    return {
      restart: () => drop.reset(9),
      update({ dt }) { all.position.y = 9.4 + drop.update(0, dt); },
    };
  },
};
