import { Color, Vector3 } from "three";
import type { FaceState } from "../faceState";
import { Trigger } from "../signals";
import { Confetti, Sparks } from "./particles";
import { seeded } from "./parts";
import type { Effect } from "./types";

/** Where the mouth is in front of the camera, and which way it points. */
function mouthOf(face: FaceState) {
  const p = face.points;
  const at = (i: number) => new Vector3(p[i * 3], p[i * 3 + 1], p[i * 3 + 2]);
  return { from: at(13).add(at(14)).multiplyScalar(0.5), forward: new Vector3(0, -0.08, 1).applyQuaternion(face.quaternion).normalize() };
}

export const confetti: Effect = {
  slug: "confetti",
  name: "Confetti Pop",
  hint: "Open your mouth",
  group: "faces",
  colors: ["#ffd166", "#ef476f"],
  needs: { face: true },
  catalog: { kind: "overlay", fallback: "overlay", description: "Open your mouth to shoot confetti." },
  build({ world }) {
    const papers = new Confetti(260, ["#ef476f", "#ffd166", "#06d6a0", "#4cc9f0", "#b388ff", "#ff9f1c"]);
    world.add(papers.mesh);
    const pop = new Trigger(0.4, 0.2);
    return {
      restart: () => papers.clear(),
      update({ face, dt }) {
        if (pop.update(face.signals.mouthOpen)) {
          const { from, forward } = mouthOf(face);
          papers.burst(from, forward.add(new Vector3(0, 0.45, 0)).normalize(), 85, 62);
        }
        papers.update(dt);
      },
    };
  },
};

export const dragon: Effect = {
  slug: "dragon-breath",
  name: "Dragon Breath",
  hint: "Open your mouth",
  group: "faces",
  colors: ["#ff7a18", "#5b1206"],
  needs: { face: true },
  glow: 0.8,
  grade: { shadowTint: [0.03, 0, -0.01], contrast: 1.05 },
  catalog: { kind: "overlay", fallback: "color_grade", description: "Open your mouth to breathe fire." },
  build({ world }) {
    const fire = new Sparks(420, false);
    world.add(fire.points);
    const random = seeded(3);
    const r = () => random() * 2 - 1;
    const [hot, warm, cool] = [new Color(3.2, 2.3, 1), new Color(2.6, 0.85, 0.1), new Color(0.9, 0.1, 0.02)];
    let owed = 0;
    return {
      restart: () => fire.clear(),
      update({ face, dt }) {
        const power = face.signals.mouthOpen;
        if (power > 0.25) {
          const { from, forward } = mouthOf(face);
          owed += dt * 330 * power;
          for (; owed >= 1; owed--) {
            const speed = 34 + random() * 26;
            fire.add({
              x: from.x + r() * 0.8, y: from.y + r() * 0.5, z: from.z + 0.5,
              vx: forward.x * speed + r() * 6, vy: forward.y * speed + r() * 5 - 3, vz: forward.z * speed * 0.55 + r() * 4,
              size: 2.4 + random() * 2.4, bright: 0.5 + random() * 0.4, life: 0.42 + random() * 0.4, color: hot.clone(),
            });
          }
        }
        fire.update(dt, (s, step) => {
          const t = s.age / s.life;
          s.vy += 42 * step;
          s.size += 9 * step;
          s.color.copy(t < 0.35 ? hot : warm).lerp(t < 0.35 ? warm : cool, t < 0.35 ? t / 0.35 : (t - 0.35) / 0.65);
        }, (t) => Math.min(1, t * 8) * (1 - t) ** 1.4 * 0.55);
      },
    };
  },
};

export const sparkles: Effect = {
  slug: "sparkles",
  name: "Sparkles",
  hint: "Smile",
  group: "faces",
  colors: ["#fff1b8", "#b388ff"],
  needs: { face: true },
  glow: 0.5,
  grade: { brightness: 1.03, saturation: 1.05 },
  catalog: { kind: "overlay", fallback: "overlay", description: "Floating sparkles around you. Smile for more." },
  build({ world }) {
    const stars = new Sparks(150, true);
    world.add(stars.points);
    const random = seeded(5);
    const r = () => random() * 2 - 1;
    const colors = [new Color(1.8, 1.5, 0.9), new Color(1.7, 1.1, 1.6), new Color(1.1, 1.5, 1.9), new Color(1.8, 1.8, 1.8)];
    let owed = 0;
    return {
      restart: () => stars.clear(),
      update({ face, dt }) {
        owed += dt * (30 + face.signals.smile * 80);
        for (; owed >= 1; owed--) {
          const angle = random() * Math.PI * 2;
          const far = 9.5 + random() * 8;
          stars.add({
            x: face.position.x + Math.cos(angle) * far, y: face.position.y + Math.sin(angle) * far * 1.15 + 1, z: face.position.z + r() * 8,
            vx: r() * 1.6, vy: 1 + random() * 2.4, vz: 0, size: 1 + random() ** 2.5 * 2.6, bright: 0.75, life: 0.9 + random() * 1.1, color: colors[Math.floor(random() * 4)].clone(),
          });
        }
        stars.update(dt, () => {}, (t) => Math.sin(Math.PI * t) ** 1.5 * (0.7 + 0.3 * Math.sin(t * 40)));
      },
    };
  },
};

