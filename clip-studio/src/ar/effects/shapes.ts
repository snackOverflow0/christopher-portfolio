// Funny mirrors. These are made to look silly on purpose. There is no "slim face" or "better face"
// here, because beauty changes to the face can make people feel worse about their own.
import { SphereGeometry, CatmullRomCurve3, TubeGeometry, Vector3, Group } from "three";
import { EYE_LEFT, EYE_RIGHT, POINT } from "../landmarks";
import { glossy, put, Spring } from "./parts";
import type { Effect } from "./types";

const eyeRight = [EYE_RIGHT[0], EYE_RIGHT[8]];
const eyeLeft = [EYE_LEFT[0], EYE_LEFT[8]];

export const bigEyes: Effect = {
  slug: "big-eyes",
  name: "Big Eyes",
  group: "shape",
  colors: ["#9be7ff", "#ffffff"],
  needs: { face: true },
  catalog: { kind: "face_filter", fallback: "none", description: "Cartoon eyes, a tiny nose and a tiny mouth." },
  shape(ruler) {
    const size = ruler.size;
    const [m, n] = [ruler.middle(POINT.lipTop, POINT.lipBottom), ruler.at(POINT.noseTip)];
    return [
      ...[eyeRight, eyeLeft].map((eye) => {
        const [x, y] = ruler.middle(...eye);
        return { x, y, radius: size * 0.42, grow: 0.55 };
      }),
      { x: n[0], y: n[1], radius: size * 0.34, grow: -0.35 },
      { x: m[0], y: m[1], radius: size * 0.46, grow: -0.42 },
    ];
  },
};

export const chipmunk: Effect = {
  slug: "chipmunk",
  name: "Chipmunk",
  hint: "Smile",
  group: "shape",
  colors: ["#d99a5b", "#fbe3c0"],
  needs: { face: true },
  catalog: { kind: "face_filter", fallback: "none", description: "Cheeks full of snacks. They grow when you smile." },
  shape(ruler, face, time) {
    const size = ruler.size;
    const chew = Math.sin(time * 9) * 0.05 * (1 - face.signals.mouthOpen);
    const grow = 0.42 + face.signals.smile * 0.16;
    return ([[205, 1], [425, -1]] as const).map(([point, dir]) => {
      const [x, y] = ruler.at(point);
      return { x, y: y + size * 0.1, radius: size * 0.55, grow: grow + chew * dir, slideX: 0, slideY: size * 0.03 };
    });
  },
};

export const bigMouth: Effect = {
  slug: "big-mouth",
  name: "Big Mouth",
  hint: "Talk or sing",
  group: "shape",
  colors: ["#ff6b6b", "#7a1022"],
  needs: { face: true },
  catalog: { kind: "face_filter", fallback: "none", description: "A huge mouth. Good for singing." },
  shape(ruler, face) {
    const size = ruler.size;
    const [x, y] = ruler.middle(POINT.mouthRight, POINT.mouthLeft, POINT.lipTop, POINT.lipBottom);
    const eyes = [eyeRight, eyeLeft].map((eye) => {
      const [ex, ey] = ruler.middle(...eye);
      return { x: ex, y: ey, radius: size * 0.34, grow: -0.3 };
    });
    return [...eyes, { x, y, radius: size * (0.72 + face.signals.mouthOpen * 0.18), grow: 0.52 }];
  },
};

export const alien: Effect = {
  slug: "alien",
  name: "Alien",
  hint: "Nod your head",
  group: "shape",
  colors: ["#7cf29a", "#1c5b3a"],
  needs: { face: true },
  glow: 0.4,
  makeupBlend: "multiply",
  catalog: { kind: "face_filter", fallback: "color_grade", description: "Green skin, huge eyes and wobbly antennas." },
  makeup(ctx, size) {
    ctx.filter = `blur(${size * 0.035}px)`;
    ctx.fillStyle = "rgba(116,236,140,.92)";
    ctx.beginPath();
    ctx.ellipse(size * 0.5, size * 0.5, size * 0.41, size * 0.43, 0, 0, 7);
    ctx.fill();
  },
  build({ head }) {
    const skin = glossy({ color: "#63d98a", roughness: 0.4 });
    const tip = glossy({ color: "#d6ff5c", emissive: "#a8e000", emissiveIntensity: 1.4 });
    const stalks = [-1, 1].map((side) => {
      const stalk = new Group();
      stalk.position.set(side * 3.2, 10, -1.5);
      const curve = new CatmullRomCurve3([new Vector3(0, -1, 0), new Vector3(side * 0.5, 3, 0.2), new Vector3(side * 1.7, 6.4, 0.9)]);
      put(stalk, new TubeGeometry(curve, 24, 0.27, 10), skin);
      put(stalk, new SphereGeometry(0.95, 24, 18), tip, { at: [side * 1.8, 6.9, 1] });
      head.add(stalk);
      return { stalk, side, x: new Spring(70, 3.4), z: new Spring(70, 3.4) };
    });
    let [lastX, lastY] = [0, 0];
    return {
      update({ face, dt }) {
        const push = (now: number, before: number) => Math.max(-0.6, Math.min(0.6, ((before - now) / dt) * 0.02));
        const [px, py] = [push(face.position.x, lastX), push(face.position.y, lastY)];
        [lastX, lastY] = [face.position.x, face.position.y];
        for (const { stalk, side, x, z } of stalks) stalk.rotation.set(x.update(py, dt), 0, z.update(-px, dt) - side * 0.05);
      },
    };
  },
  shape(ruler) {
    const size = ruler.size;
    const [fx, fy] = ruler.at(POINT.foreheadMid);
    const [mx, my] = ruler.middle(POINT.lipTop, POINT.lipBottom);
    const [cx, cy] = ruler.at(POINT.chin);
    return [
      ...[eyeRight, eyeLeft].map((eye) => {
        const [x, y] = ruler.middle(...eye);
        return { x, y, radius: size * 0.44, grow: 0.52 };
      }),
      { x: fx, y: fy, radius: size * 0.95, grow: 0.22 },
      { x: mx, y: my, radius: size * 0.42, grow: -0.4 },
      { x: cx, y: cy, radius: size * 0.7, grow: -0.32 },
    ];
  },
};
