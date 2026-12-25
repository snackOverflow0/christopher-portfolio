// Points of light, confetti and flames. One draw call for each kind.
import {
  BoxGeometry, BufferAttribute, BufferGeometry, Color, DynamicDrawUsage, InstancedMesh, Matrix4, MeshStandardMaterial, Points, Quaternion,
  ShaderMaterial, Vector3, Euler,
} from "three";
import { LIGHT_BLEND, seeded } from "./parts";

const VERTEX = /* glsl */ `
  attribute vec3 tint;
  attribute vec2 look;      // size in centimetres, brightness
  uniform float uHeight;
  varying vec3 vTint;
  varying float vBright;
  void main() {
    vec4 at = modelViewMatrix * vec4(position, 1.0);
    vTint = tint;
    vBright = look.y;
    gl_Position = projectionMatrix * at;
    gl_PointSize = max(1.0, look.x * projectionMatrix[1][1] * uHeight * 0.5 / max(1.0, -at.z));
  }
`;
const FRAGMENT = /* glsl */ `
  varying vec3 vTint;
  varying float vBright;
  uniform float uStar;
  void main() {
    vec2 p = gl_PointCoord * 2.0 - 1.0;
    float r = length(p);
    float soft = pow(max(0.0, 1.0 - r), 2.2);
    float star = max(0.0, 1.0 - abs(p.x * p.y) * 26.0) * max(0.0, 1.0 - r) + soft * 0.8;
    gl_FragColor = vec4(vTint * mix(soft, star, uStar) * vBright, 0.0);
  }
`;

export type Spark = { x: number; y: number; z: number; vx: number; vy: number; vz: number; size: number; bright: number; age: number; life: number; color: Color };

export class Sparks {
  readonly points: Points;
  readonly list: Spark[];
  private readonly geometry = new BufferGeometry();
  private next = 0;

  constructor(count: number, star: boolean) {
    this.list = Array.from({ length: count }, () => ({ x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, size: 0, bright: 0, age: 1, life: 0, color: new Color() }));
    for (const [name, size] of [["position", 3], ["tint", 3], ["look", 2]] as const) {
      const attribute = new BufferAttribute(new Float32Array(count * size), size);
      attribute.setUsage(DynamicDrawUsage);
      this.geometry.setAttribute(name, attribute);
    }
    const material = new ShaderMaterial({ vertexShader: VERTEX, fragmentShader: FRAGMENT, uniforms: { uHeight: { value: 1280 }, uStar: { value: star ? 1 : 0 } }, ...LIGHT_BLEND });
    this.points = new Points(this.geometry, material);
    this.points.frustumCulled = false;
    this.points.onBeforeRender = (renderer) => { material.uniforms.uHeight.value = renderer.getRenderTarget()?.height ?? renderer.domElement.height; };
  }

  add(spark: Omit<Spark, "age">) {
    Object.assign(this.list[this.next], spark, { age: 0 });
    this.next = (this.next + 1) % this.list.length;
  }

  clear() {
    for (const spark of this.list) spark.life = 0;
  }

  /** shine returns how bright a spark is, from its age as 0 to 1. */
  update(dt: number, move: (spark: Spark, dt: number) => void, shine: (t: number) => number) {
    const position = this.geometry.getAttribute("position") as BufferAttribute;
    const tint = this.geometry.getAttribute("tint") as BufferAttribute;
    const look = this.geometry.getAttribute("look") as BufferAttribute;
    this.list.forEach((s, i) => {
      s.age += dt;
      const alive = s.age < s.life;
      if (alive) {
        move(s, dt);
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.z += s.vz * dt;
      }
      position.setXYZ(i, s.x, s.y, s.z);
      tint.setXYZ(i, s.color.r, s.color.g, s.color.b);
      look.setXY(i, s.size, alive ? shine(s.age / s.life) * s.bright : 0);
    });
    position.needsUpdate = tint.needsUpdate = look.needsUpdate = true;
  }
}

type Paper = { at: Vector3; speed: Vector3; turn: Euler; spin: Vector3; age: number; life: number; size: number };

export class Confetti {
  readonly mesh: InstancedMesh;
  private readonly papers: Paper[];
  private next = 0;
  private readonly random = seeded(7);

  constructor(count: number, colors: string[]) {
    this.mesh = new InstancedMesh(new BoxGeometry(0.75, 0.45, 0.03), new MeshStandardMaterial({ roughness: 0.45, metalness: 0.15 }), count);
    this.mesh.instanceMatrix.setUsage(DynamicDrawUsage);
    this.mesh.frustumCulled = false;
    this.papers = Array.from({ length: count }, (_, i) => {
      this.mesh.setColorAt(i, new Color(colors[i % colors.length]));
      return { at: new Vector3(), speed: new Vector3(), turn: new Euler(), spin: new Vector3(), age: 1, life: 0, size: 1 };
    });
    this.update(0);
  }

  burst(from: Vector3, forward: Vector3, count: number, force: number) {
    const r = () => this.random() * 2 - 1;
    for (let i = 0; i < count; i++) {
      const p = this.papers[this.next];
      this.next = (this.next + 1) % this.papers.length;
      p.at.copy(from);
      p.speed.copy(forward).multiplyScalar(force * (0.5 + this.random() * 0.8)).add(new Vector3(r(), r() + 0.35, r() * 0.5).multiplyScalar(force * 0.42));
      p.turn.set(r() * 3, r() * 3, r() * 3);
      p.spin.set(r() * 14, r() * 14, r() * 9);
      p.age = 0;
      p.life = 1.8 + this.random() * 1.4;
      p.size = 0.7 + this.random() * 0.7;
    }
  }

  clear() {
    for (const p of this.papers) p.life = 0;
  }

  update(dt: number) {
    const [matrix, turn, size] = [new Matrix4(), new Quaternion(), new Vector3()];
    this.papers.forEach((p, i) => {
      p.age += dt;
      const alive = p.age < p.life;
      if (alive) {
        // Paper slows down quickly, then flutters down.
        p.speed.multiplyScalar(Math.exp(-2.1 * dt));
        p.speed.y -= 34 * dt;
        p.at.addScaledVector(p.speed, dt);
        p.at.x += Math.sin(p.age * 7 + i) * 2.4 * dt;
        p.turn.set(p.turn.x + p.spin.x * dt, p.turn.y + p.spin.y * dt, p.turn.z + p.spin.z * dt);
      }
      const s = alive ? p.size * Math.min(1, (p.life - p.age) * 3) : 0;
      this.mesh.setMatrixAt(i, matrix.compose(p.at, turn.setFromEuler(p.turn), size.setScalar(Math.max(1e-5, s))));
    });
    this.mesh.instanceMatrix.needsUpdate = true;
  }
}
