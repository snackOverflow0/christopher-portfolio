// A drawn 3D head. It stands in for a person in the effect pictures, in the demo mode for computers
// without a camera, and in the tests, where its exact pose is known.
import {
  AmbientLight, BufferAttribute, BufferGeometry, CanvasTexture, Color, CylinderGeometry, DirectionalLight,
  Group, Mesh, MeshStandardMaterial, PerspectiveCamera, Scene, SphereGeometry, SRGBColorSpace, WebGLRenderer,
} from "three";
import { faceIndex, facePosition, faceUv, uvPoint } from "../ar/canonicalFace";
import { BROW_LEFT, BROW_RIGHT, EYE_LEFT, EYE_RIGHT, LIPS_INNER, LIPS_OUTER } from "../ar/landmarks";

const SKIN = "#c98f6b";
const HAIR = "#2a1c17";

type Expression = { mouth: number; blink: number };

function trace(ctx: CanvasRenderingContext2D, points: number[], size: number, squash = 1) {
  const uv = points.map(uvPoint);
  const cy = uv.reduce((sum, p) => sum + p[1], 0) / uv.length;
  ctx.beginPath();
  for (const [u, v] of uv) ctx.lineTo(u * size, (cy + (v - cy) * squash) * size);
  ctx.closePath();
}

function paintFace(ctx: CanvasRenderingContext2D, size: number, { mouth, blink }: Expression) {
  ctx.fillStyle = SKIN;
  ctx.fillRect(0, 0, size, size);

  const glow = (i: number, radius: number, color: string) => {
    const [u, v] = uvPoint(i);
    const g = ctx.createRadialGradient(u * size, v * size, 0, u * size, v * size, radius * size);
    g.addColorStop(0, color);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
  };
  glow(50, 0.13, "rgba(196,92,74,.35)");
  glow(280, 0.13, "rgba(196,92,74,.35)");
  glow(4, 0.06, "rgba(196,92,74,.25)");
  glow(2, 0.035, "rgba(70,30,20,.55)");
  for (const socket of [159, 386]) glow(socket, 0.09, "rgba(90,45,30,.45)");

  for (const [outline, iris] of [[EYE_RIGHT, 159], [EYE_LEFT, 386]] as const) {
    ctx.save();
    trace(ctx, outline, size, 1 - blink * 0.9);
    ctx.fillStyle = "#f4efe9";
    ctx.fill();
    ctx.lineWidth = size * 0.006;
    ctx.strokeStyle = "#2b1712";
    ctx.stroke();
    ctx.clip();
    const uv = outline.map(uvPoint);
    const u = uv.reduce((s, p) => s + p[0], 0) / uv.length;
    const v = uv.reduce((s, p) => s + p[1], 0) / uv.length;
    for (const [r, color] of [[0.0165, "#3b2416"], [0.008, "#0a0605"]] as const) {
      ctx.beginPath();
      ctx.arc(u * size, v * size, r * size, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.fill();
    }
    ctx.beginPath();
    ctx.arc((u + 0.006) * size, (v - 0.006) * size, 0.0035 * size, 0, Math.PI * 2);
    ctx.fillStyle = "#fff";
    ctx.fill();
    ctx.restore();
    void iris;
  }

  ctx.fillStyle = HAIR;
  for (const brow of [BROW_RIGHT, BROW_LEFT]) {
    trace(ctx, brow, size);
    ctx.fill();
  }

  trace(ctx, LIPS_OUTER, size);
  ctx.fillStyle = "#a4483f";
  ctx.fill();
  trace(ctx, LIPS_INNER, size);
  ctx.lineWidth = size * 0.004;
  ctx.strokeStyle = "#5a1f1b";
  ctx.stroke();
  if (mouth > 0.05) {
    trace(ctx, LIPS_INNER, size, 1);
    ctx.fillStyle = "#2a0b0a";
    ctx.fill();
  }
}

export class Mannequin {
  readonly group = new Group();
  private readonly canvas = document.createElement("canvas");
  private readonly texture: CanvasTexture;
  private readonly geometry = new BufferGeometry();
  private last = "";

  constructor() {
    this.canvas.width = this.canvas.height = 1024;
    this.texture = new CanvasTexture(this.canvas);
    this.texture.flipY = false;
    this.texture.colorSpace = SRGBColorSpace;
    this.texture.anisotropy = 4;

    this.geometry.setAttribute("position", new BufferAttribute(new Float32Array(facePosition), 3));
    this.geometry.setAttribute("uv", new BufferAttribute(faceUv, 2));
    this.geometry.setIndex(new BufferAttribute(faceIndex, 1));
    this.group.add(new Mesh(this.geometry, new MeshStandardMaterial({ map: this.texture, roughness: 0.62 })));

    const skin = new MeshStandardMaterial({ color: new Color(SKIN), roughness: 0.7 });
    const hair = new MeshStandardMaterial({ color: new Color(HAIR), roughness: 0.85 });
    const add = (mesh: Mesh, x: number, y: number, z: number, sx = 1, sy = 1, sz = 1) => {
      mesh.position.set(x, y, z);
      mesh.scale.set(sx, sy, sz);
      this.group.add(mesh);
    };
    add(new Mesh(new SphereGeometry(1, 40, 32), skin), 0, 1.2, -4.6, 7.5, 9.6, 8.2);
    add(new Mesh(new SphereGeometry(1, 40, 32, 0, Math.PI * 2, 0, Math.PI * 0.5), hair), 0, 4.2, -4.4, 8.3, 8.4, 9);
    add(new Mesh(new SphereGeometry(1, 40, 32), hair), 0, 2.4, -6.6, 8.1, 9.4, 7.6);
    add(new Mesh(new SphereGeometry(1, 16, 12), skin), 7.9, 0.6, -4.2, 0.9, 2.5, 1.6);
    add(new Mesh(new SphereGeometry(1, 16, 12), skin), -7.9, 0.6, -4.2, 0.9, 2.5, 1.6);
    add(new Mesh(new CylinderGeometry(4.6, 5.4, 12, 32), skin), 0, -12.5, -6);
    add(new Mesh(new SphereGeometry(1, 40, 24), new MeshStandardMaterial({ color: "#35507a", roughness: 0.9 })), 0, -25, -7, 20, 9, 9);
    this.express({ mouth: 0, blink: 0 });
  }

  /** mouth: 0 closed to 1 wide open. blink: 0 open to 1 shut. */
  express(expression: Expression) {
    const key = `${expression.mouth.toFixed(2)} ${expression.blink.toFixed(2)}`;
    if (key === this.last) return;
    this.last = key;
    const ctx = this.canvas.getContext("2d")!;
    paintFace(ctx, this.canvas.width, expression);
    this.texture.needsUpdate = true;

    // Opening the mouth moves the jaw: everything under the upper lip drops, most at the front.
    const position = this.geometry.getAttribute("position") as BufferAttribute;
    const upper = new Set([78, 191, 80, 81, 82, 13, 312, 311, 310, 415, 308]);
    for (let i = 0; i < position.count; i++) {
      const [x, y, z] = [facePosition[i * 3], facePosition[i * 3 + 1], facePosition[i * 3 + 2]];
      const below = upper.has(i) ? 0 : Math.min(1, Math.max(0, (-4.05 - y) / 1.1));
      const front = Math.min(1, Math.max(0, (z + 2) / 6)) * Math.min(1, Math.max(0, (6.5 - Math.abs(x)) / 3.5));
      position.setXYZ(i, x, y - expression.mouth * 2.6 * below * front, z);
    }
    position.needsUpdate = true;
    this.geometry.computeVertexNormals();
  }
}

export type DemoPose = { yaw: number; pitch: number; roll: number; x: number; y: number; z: number; mouth: number; blink: number };

/** A calm loop: look around, tilt, speak, blink. */
export function demoPose(t: number): DemoPose {
  return {
    yaw: Math.sin(t * 0.7) * 0.42,
    pitch: Math.sin(t * 0.9 + 1) * 0.16,
    roll: Math.sin(t * 0.55 + 2) * 0.16,
    x: Math.sin(t * 0.4) * 2.5,
    y: Math.sin(t * 0.6) * 1.2,
    z: -48 + Math.sin(t * 0.35) * 5,
    mouth: Math.max(0, Math.sin(t * 1.1)) ** 2 * 0.9,
    blink: t % 3.7 < 0.16 ? 1 : 0,
  };
}

/** Draws the head as if a phone camera were filming it. */
export class MannequinCamera {
  readonly canvas = document.createElement("canvas");
  private readonly renderer: WebGLRenderer;
  private readonly scene = new Scene();
  private readonly camera: PerspectiveCamera;
  private readonly head = new Mannequin();

  constructor(width = 480, height = 640, background: string | null = "#8fa3b0") {
    this.renderer = new WebGLRenderer({ canvas: this.canvas, antialias: true, alpha: true, preserveDrawingBuffer: true });
    this.renderer.setSize(width, height, false);
    if (background) this.scene.background = new Color(background);
    this.camera = new PerspectiveCamera(63, width / height, 1, 1000);
    const key = new DirectionalLight("#fff4e6", 2.4);
    key.position.set(20, 30, 40);
    const fill = new DirectionalLight("#cfe0ff", 0.9);
    fill.position.set(-30, 0, 20);
    this.scene.add(this.head.group, key, fill, new AmbientLight("#ffffff", 0.9));
  }

  render(pose: DemoPose) {
    const { group } = this.head;
    group.position.set(pose.x, pose.y, pose.z);
    group.rotation.set(pose.pitch, pose.yaw, pose.roll, "YXZ");
    this.head.express(pose);
    this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    this.renderer.dispose();
  }
}
