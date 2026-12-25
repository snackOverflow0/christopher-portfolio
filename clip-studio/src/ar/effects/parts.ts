// Small building blocks shared by the 3D effects.
import {
  AddEquation, CustomBlending, DoubleSide, ExtrudeGeometry, type Group, Mesh, MeshPhysicalMaterial, type MeshPhysicalMaterialParameters,
  MeshStandardMaterial, type MeshStandardMaterialParameters, OneFactor, Shape, ZeroFactor, type BufferGeometry, type Material,
} from "three";

export const matte = (options: MeshStandardMaterialParameters) => new MeshStandardMaterial({ roughness: 0.6, ...options });
export const glossy = (options: MeshPhysicalMaterialParameters) => new MeshPhysicalMaterial({ roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.08, ...options });
export const gold = (options: MeshStandardMaterialParameters = {}) => new MeshStandardMaterial({ color: "#e8b13c", metalness: 1, roughness: 0.22, ...options });
export const fur = (color: string) => new MeshPhysicalMaterial({ color, roughness: 0.95, sheen: 0.35, sheenRoughness: 0.6, sheenColor: "#ffffff", side: DoubleSide });

/** Adds light to the picture instead of covering it. Used for sparks, fire and beams. */
export const LIGHT_BLEND = {
  blending: CustomBlending, blendEquation: AddEquation, blendSrc: OneFactor, blendDst: OneFactor, blendSrcAlpha: ZeroFactor, blendDstAlpha: OneFactor,
  transparent: true, depthWrite: false,
} as const;

type Place = { at?: [number, number, number]; turn?: [number, number, number]; size?: number | [number, number, number] };

export function put(parent: Group, geometry: BufferGeometry, material: Material, { at, turn, size }: Place = {}) {
  const mesh = new Mesh(geometry, material);
  if (at) mesh.position.set(...at);
  if (turn) mesh.rotation.set(...turn);
  if (size !== undefined) typeof size === "number" ? mesh.scale.setScalar(size) : mesh.scale.set(...size);
  parent.add(mesh);
  return mesh;
}

/** A flat outline with thickness and soft edges. Points go round the outline. */
export function slab(points: [number, number][], depth: number, bevel = 0.1, holes: [number, number][][] = []) {
  const trace = (list: [number, number][]) => {
    const shape = new Shape();
    // Curves through the middle of each side, so corners come out round.
    const mid = (a: [number, number], b: [number, number]) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2] as const;
    shape.moveTo(...mid(list[list.length - 1], list[0]));
    list.forEach((p, i) => shape.quadraticCurveTo(p[0], p[1], ...mid(p, list[(i + 1) % list.length])));
    return shape;
  };
  const shape = trace(points);
  shape.holes = holes.map(trace);
  return new ExtrudeGeometry(shape, { depth, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 3, curveSegments: 10 });
}

/** The same random numbers every time, so effects look the same in tests and pictures. */
export function seeded(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A value on a spring: it overshoots and settles, which makes ears and hangings feel real. */
export class Spring {
  value = 0;
  private speed = 0;
  constructor(private readonly stiffness = 120, private readonly damping = 9) {}

  update(target: number, dt: number) {
    for (let left = Math.min(dt, 0.1); left > 0; left -= 1 / 120) {
      const step = Math.min(left, 1 / 120);
      this.speed += ((target - this.value) * this.stiffness - this.speed * this.damping) * step;
      this.value += this.speed * step;
    }
    return this.value;
  }

  reset(value = 0) {
    this.value = value;
    this.speed = 0;
  }
}
