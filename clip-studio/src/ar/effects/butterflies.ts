import { BufferAttribute, BufferGeometry, CanvasTexture, CapsuleGeometry, DoubleSide, Group, Mesh, MeshStandardMaterial, SRGBColorSpace, Vector3 } from "three";
import { matte, put, seeded } from "./parts";
import type { Effect } from "./types";

function wingPicture([inner, outer]: [string, string]) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 256;
  const ctx = canvas.getContext("2d")!;
  // The body is at the left edge. A big upper wing and a smaller lower wing.
  const wing = (inset: number) => {
    ctx.beginPath();
    ctx.moveTo(4 + inset, 128);
    ctx.bezierCurveTo(40, 20 + inset, 170, -6 + inset, 246 - inset, 26 + inset);
    ctx.bezierCurveTo(252 - inset, 90, 170, 128 - inset, 96, 134);
    ctx.bezierCurveTo(190 - inset, 140 + inset, 214 - inset, 200, 168, 238 - inset);
    ctx.bezierCurveTo(100, 254 - inset, 30, 190, 4 + inset, 132);
    ctx.closePath();
  };
  wing(0);
  ctx.fillStyle = "#17121f";
  ctx.fill();
  wing(12);
  const g = ctx.createRadialGradient(10, 128, 10, 60, 120, 210);
  g.addColorStop(0, inner);
  g.addColorStop(1, outer);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.save();
  ctx.clip();
  ctx.strokeStyle = "rgba(23,18,31,.75)";
  ctx.lineWidth = 4;
  for (const [x, y] of [[230, 30], [236, 80], [170, 110], [190, 170], [160, 230], [90, 230], [120, 10]]) {
    ctx.beginPath();
    ctx.moveTo(6, 130);
    ctx.quadraticCurveTo(x * 0.5, y * 0.5 + 60, x, y);
    ctx.stroke();
  }
  ctx.restore();
  ctx.fillStyle = "#fff";
  for (const [x, y, r] of [[226, 34, 5], [236, 60, 4], [206, 24, 4], [182, 214, 4], [160, 232, 4]]) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, 7);
    ctx.fill();
  }
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

/** A square with one edge on the body, so turning it flaps the wing. */
function wingShape(side: number) {
  const geometry = new BufferGeometry();
  const s = side * 2.6;
  geometry.setAttribute("position", new BufferAttribute(new Float32Array([0, -1.3, 0, s, -1.3, 0, s, 1.3, 0, 0, 1.3, 0]), 3));
  geometry.setAttribute("uv", new BufferAttribute(new Float32Array([0, 0, 1, 0, 1, 1, 0, 1]), 2));
  geometry.setIndex([0, 1, 2, 0, 2, 3]);
  geometry.computeVertexNormals();
  return geometry;
}

const COLORS: [string, string][] = [["#ffe08a", "#ff7a3d"], ["#a8f0ff", "#3b6cff"], ["#ffd0ec", "#d94fd5"]];

export const butterflies: Effect = {
  slug: "butterflies",
  name: "Butterflies",
  hint: "Hold still and one will land",
  group: "faces",
  colors: ["#3b6cff", "#ff7a3d"],
  needs: { face: true },
  catalog: { kind: "face_filter", fallback: "overlay", description: "Butterflies fly around your head, and one lands on your nose." },
  build({ head }) {
    const random = seeded(21);
    const flock = Array.from({ length: 7 }, (_, i) => {
      const bug = new Group();
      const material = new MeshStandardMaterial({ map: wingPicture(COLORS[i % 3]), alphaTest: 0.5, side: DoubleSide, roughness: 0.55 });
      const wings = [-1, 1].map((side) => {
        const wing = new Mesh(wingShape(side), material);
        bug.add(wing);
        return wing;
      });
      put(bug, new CapsuleGeometry(0.13, 1.5, 4, 10), matte({ color: "#17121f" }));
      bug.scale.setScalar(1 + random() * 0.6);
      head.add(bug);
      return { bug, wings, phase: random() * 6.28, speed: 0.55 + random() * 0.5, wide: 11 + random() * 4, high: 1 + random() * 8, beat: 13 + random() * 6, settled: 0 };
    });
    const nose = new Vector3(0.15, 0.55, 7.75);
    let still = 0;
    const before = new Vector3();
    return {
      restart: () => { still = 0; },
      update({ face, dt, time }) {
        still = before.distanceTo(face.position) / dt < 9 ? still + dt : 0;
        before.copy(face.position);
        flock.forEach((b, i) => {
          const a = time * b.speed + b.phase;
          const path = new Vector3(Math.cos(a) * b.wide, b.high + Math.sin(a * 1.7 + b.phase) * 3, Math.sin(a) * (b.wide - 1) - 3);
          const landing = i === 0 && still > 2.2;
          b.settled += ((landing ? 1 : 0) - b.settled) * Math.min(1, dt * (landing ? 1.6 : 5));
          b.bug.position.lerpVectors(path, nose, b.settled);
          const heading = Math.atan2(-Math.sin(a) * b.wide, Math.cos(a) * (b.wide - 1));
          b.bug.rotation.set(-1.05 + b.settled * 0.35, heading * (1 - b.settled), Math.sin(a * 2) * 0.25 * (1 - b.settled), "YXZ");
          const flap = b.settled > 0.9 ? 0.5 + Math.sin(time * 2.2) * 0.45 : Math.sin(time * b.beat + b.phase) * 0.95 + 0.15;
          b.wings[0].rotation.y = flap;
          b.wings[1].rotation.y = -flap;
        });
      },
    };
  },
};
