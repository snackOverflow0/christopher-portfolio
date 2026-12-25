import { ConeGeometry, Group, LatheGeometry, SphereGeometry, Vector2, CatmullRomCurve3, TubeGeometry, Vector3, Color } from "three";
import { uvPoint } from "../canonicalFace";
import { fur, glossy, matte, put, Spring } from "./parts";
import type { Effect } from "./types";

export const cat: Effect = {
  slug: "cat",
  name: "Cat",
  hint: "Raise your eyebrows",
  group: "faces",
  colors: ["#3b3b46", "#f3a6b5"],
  needs: { face: true },
  catalog: { kind: "face_filter", fallback: "overlay", description: "Cat ears, whiskers and a nose. The ears move with your eyebrows." },
  makeupBlend: "normal",
  makeup(ctx, size) {
    // Whisker dots on the cheeks.
    ctx.fillStyle = "rgba(40,30,34,.85)";
    for (const [point, dir] of [[205, -1], [425, 1]] as const) {
      const [u, v] = uvPoint(point);
      for (const [dx, dy] of [[0.012, -0.012], [-0.004, 0.006], [0.018, 0.012]]) {
        ctx.beginPath();
        ctx.arc((u - dir * dx) * size, (v + dy) * size, size * 0.0042, 0, 7);
        ctx.fill();
      }
    }
  },
  build({ head }) {
    const coat = fur("#33333d");
    const inner = fur("#f0a3b3");
    const ears = [-1, 1].map((side) => {
      const ear = new Group();
      ear.position.set(side * 4.9, 9.6, -1.4);
      const outer = new ConeGeometry(3.3, 6.6, 40, 8);
      put(ear, outer, coat, { at: [0, 2.6, 0], size: [1, 1, 0.42] });
      put(ear, new ConeGeometry(1.9, 4.3, 32), inner, { at: [0, 1.9, 0.78], size: [1, 1, 0.34] });
      head.add(ear);
      return { ear, side, spring: new Spring(260, 14) };
    });
    put(head, new SphereGeometry(1, 24, 18), glossy({ color: "#e88095", roughness: 0.3 }), { at: [0, -0.35, 7.35], size: [0.95, 0.62, 0.5] });
    const hair = matte({ color: new Color("#f5f2ee"), roughness: 0.4 });
    for (const side of [-1, 1]) {
      for (const [y, tilt] of [[-1.3, 0.7], [-1.9, 0], [-2.5, -0.8]]) {
        const curve = new CatmullRomCurve3([new Vector3(side * 3.1, y, 5.1), new Vector3(side * 6, y + tilt * 0.6, 5.9), new Vector3(side * 9.4, y + tilt * 1.6 - 0.4, 5.1)]);
        put(head, new TubeGeometry(curve, 20, 0.055, 6), hair);
      }
    }
    let nextFlick = 1.5;
    let flick = 0;
    return {
      update({ face, dt, time }) {
        if (time > nextFlick) {
          flick = 1;
          nextFlick = time + 1.8 + (Math.sin(time * 91) + 1) * 1.6;
        }
        flick = Math.max(0, flick - dt * 5);
        for (const { ear, side, spring } of ears) {
          const lift = spring.update(face.signals.browUp, dt);
          ear.rotation.set(0.05 - lift * 0.22, side * (0.28 + flick * 0.5), side * (-0.3 + lift * 0.26));
          ear.position.y = 9.6 + lift * 0.7;
        }
      },
    };
  },
};

export const bunny: Effect = {
  slug: "bunny",
  name: "Bunny",
  hint: "Shake your head",
  group: "faces",
  colors: ["#f4ece6", "#f0a8b8"],
  needs: { face: true },
  catalog: { kind: "face_filter", fallback: "overlay", description: "Long soft ears that swing when you move." },
  build({ head }) {
    const coat = fur("#efe6df");
    const inner = fur("#f3a9bb");
    // The lower part widens and stays open. The upper part carries on at the same width and closes.
    const lathe = (length: number, radius: (t: number) => number) =>
      new LatheGeometry(Array.from({ length: 20 }, (_, i) => new Vector2(Math.max(0.01, radius(i / 19)), (i / 19) * length)), 32);
    const lower = (width: number, length: number) => lathe(length, (t) => width * (0.62 + 0.38 * Math.sin((t * Math.PI) / 2)));
    const upper = (width: number, length: number) => lathe(length, (t) => width * Math.sqrt(1 - t ** 2.6));
    // Each ear is a chain of three parts, so it bends instead of turning like a stick.
    const ears = [-1, 1].map((side) => {
      const root = new Group();
      root.position.set(side * 3.1, 9.9, -2.4);
      head.add(root);
      const tip = new Group();
      tip.position.y = 6.4;
      put(root, lower(1.8, 6.5), coat, { size: [1, 1, 0.5] });
      put(root, lower(1.1, 5.9), inner, { at: [0, 0.6, 0.58], size: [1, 1, 0.32] });
      put(tip, new SphereGeometry(1.8, 28, 20), coat, { size: [1, 1, 0.5] });
      put(tip, upper(1.8, 7.4), coat, { size: [1, 1, 0.5] });
      put(tip, new SphereGeometry(1.1, 24, 16), inner, { at: [0, 0, 0.58], size: [1, 1, 0.32] });
      put(tip, upper(1.1, 5.9), inner, { at: [0, 0, 0.58], size: [1, 1, 0.32] });
      root.add(tip);
      return { root, tip, side, swing: new Spring(70, 5), nod: new Spring(70, 5), swing2: new Spring(45, 3.6), nod2: new Spring(45, 3.6) };
    });
    put(head, new SphereGeometry(1, 24, 18), glossy({ color: "#ef9db0", roughness: 0.35 }), { at: [0, -0.3, 7.35], size: [0.85, 0.58, 0.5] });
    for (const side of [-1, 1]) put(head, new SphereGeometry(1, 16, 12), matte({ color: "#fffdf8", roughness: 0.3 }), { at: [side * 0.52, -4.75, 5.45], size: [0.5, 0.78, 0.22] });

    let last: { yaw: number; pitch: number; roll: number } | null = null;
    return {
      restart: () => { last = null; },
      update({ face, dt }) {
        const { x, y, z, w } = face.quaternion;
        const now = {
          yaw: Math.atan2(2 * (w * y + x * z), 1 - 2 * (x * x + y * y)),
          pitch: Math.asin(Math.max(-1, Math.min(1, 2 * (w * x - y * z)))),
          roll: Math.atan2(2 * (w * z + x * y), 1 - 2 * (x * x + z * z)),
        };
        const speed = (a: number, b: number) => Math.max(-6, Math.min(6, (a - b) / dt));
        const side = last ? speed(now.roll, last.roll) + speed(now.yaw, last.yaw) * 0.6 : 0;
        const front = last ? speed(now.pitch, last.pitch) : 0;
        last = now;
        for (const ear of ears) {
          const sway = ear.swing.update(-side * 0.09 - now.roll * 0.45, dt);
          const nod = ear.nod.update(-front * 0.09 - now.pitch * 0.25, dt);
          ear.root.rotation.set(nod - 0.05, ear.side * 0.12, sway - ear.side * 0.13);
          ear.tip.rotation.set(ear.nod2.update(nod * 1.5, dt) + 0.16, 0, ear.swing2.update(sway * 1.5, dt) - ear.side * 0.07);
        }
      },
    };
  },
};
