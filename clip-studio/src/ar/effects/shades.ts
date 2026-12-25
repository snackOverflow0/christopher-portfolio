import { TubeGeometry, CatmullRomCurve3, Vector3, Group } from "three";
import { glossy, put, slab } from "./parts";
import type { Effect } from "./types";

const LENS: [number, number][] = [[-3, 1.75], [2.5, 1.95], [3.1, 1.2], [2.6, -1.2], [1.2, -2.3], [-1.5, -2.2], [-2.7, -0.9]];
const grow = (points: [number, number][], by: number) =>
  points.map(([x, y]) => [x + Math.sign(x) * by, y + Math.sign(y) * by] as [number, number]);

export const shades: Effect = {
  slug: "shades",
  name: "Cool Shades",
  group: "faces",
  colors: ["#1b1b22", "#5b6b8c"],
  needs: { face: true },
  catalog: { kind: "face_filter", fallback: "overlay", description: "Sunglasses that follow your face." },
  build({ head }) {
    const frame = glossy({ color: "#0c0c10" });
    const glass = glossy({ color: "#1a2233", metalness: 0.9, roughness: 0.05, transparent: true, opacity: 0.9, envMapIntensity: 1.8 });
    const glasses = new Group();
    glasses.position.set(0, 2.45, 0);
    glasses.rotation.x = -0.06;
    head.add(glasses);
    for (const side of [-1, 1]) {
      // Mirrored by scale, so the outer corner is always the one that sweeps up.
      const half = new Group();
      half.scale.x = side;
      half.position.set(side * 3.45, 0, 5.15);
      half.rotation.y = side * 0.13;
      put(half, slab(grow(LENS, 0.42), 0.34, 0.12, [LENS]), frame);
      put(half, slab(LENS, 0.06, 0.02), glass, { at: [0, 0, 0.12] });
      glasses.add(half);
      const arm = new CatmullRomCurve3([[6.75, 1.1, 4.7], [7.65, 1, 3.2], [8.15, 0.8, -1], [8.1, 0.4, -4.5], [7.8, -1.6, -6.4]].map(([x, y, z]) => new Vector3(side * x, y, z)));
      put(glasses, new TubeGeometry(arm, 40, 0.27, 10), frame);
    }
    const bridge = new CatmullRomCurve3([new Vector3(-1.05, 0.85, 5.5), new Vector3(0, 1.15, 6.05), new Vector3(1.05, 0.85, 5.5)]);
    put(glasses, new TubeGeometry(bridge, 16, 0.3, 10), frame);

    let bounce = 0;
    return {
      restart: () => { bounce = 1; },
      update({ dt, face }) {
        // They drop into place, and hop when the eyebrows go up.
        bounce = Math.max(0, bounce - dt * 2.2);
        glasses.position.y = 2.45 + bounce ** 2 * 5 + face.signals.browUp * 0.35;
      },
    };
  },
};
