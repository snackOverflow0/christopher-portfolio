// Draws one finished frame:
//   1. the camera picture, with the background replaced if asked
//   2. makeup, wrapped on the face
//   3. the 3D items, hidden where the head is in front of them
//   4. glow around bright items
//   5. face shaping, color and film effects, straight onto the clip
import {
  AddEquation, BufferAttribute, BufferGeometry, CanvasTexture, Color, CustomBlending, DataTexture, DoubleSide, DynamicDrawUsage,
  HalfFloatType, LinearFilter, Mesh, MeshBasicMaterial, MultiplyBlending, NoColorSpace, OneFactor, OneMinusSrcAlphaFactor,
  OrthographicCamera, PerspectiveCamera, PlaneGeometry, RedFormat, RGBAFormat, Scene, ShaderMaterial, Texture, UnsignedByteType,
  Vector2, Vector3, Vector4, WebGLRenderer, WebGLRenderTarget,
} from "three";
import { aimCamera } from "./aim";
import { faceIndex, faceUv, FACE_VERTEX_COUNT } from "./canonicalFace";
import type { Background, Effect } from "./effects/types";
import type { FaceState } from "./faceState";
import { type Crop, coverCrop, type Size } from "./framing";
import { type Grade, NEUTRAL } from "./grade";
import { LIPS_INNER } from "./landmarks";
import type { PersonMask } from "./mediapipe";
import { CAMERA_FOV, sourceSize, type VideoSource } from "./tracking";
import { MAX_WARPS, type Warp } from "./warp";

const FULLSCREEN = /* glsl */ `
  varying vec2 vUv;
  void main() { vUv = vec2(uv.x, 1.0 - uv.y); gl_Position = vec4(position.xy, 0.0, 1.0); }
`;

const PICTURE = /* glsl */ `
  varying vec2 vUv;
  uniform sampler2D uVideo, uMask, uScene, uBlurred;
  uniform vec4 uCrop;
  uniform float uMode;      // 0 camera only, 1 painted scene, 2 blurred background
  void main() {
    vec2 at = uCrop.xy + vUv * uCrop.zw;
    vec3 color = texture2D(uVideo, vec2(at.x, 1.0 - at.y)).rgb;
    if (uMode > 0.5) {
      float person = smoothstep(0.45, 0.9, texture2D(uMask, at).r);
      vec4 soft = texture2D(uBlurred, vec2(vUv.x, 1.0 - vUv.y));
      vec3 behind = uMode > 1.5 ? soft.rgb / max(soft.a, 0.0001)
                                : texture2D(uScene, vec2(vUv.x, 1.0 - vUv.y)).rgb;
      color = mix(behind, color, person);
    }
    gl_FragColor = vec4(color, 1.0);
  }
`;

const BLUR = /* glsl */ `
  varying vec2 vUv;
  uniform sampler2D uImage;
  uniform vec2 uStep;
  uniform vec4 uCrop;
  uniform sampler2D uMask;
  uniform float uBright;    // above 0 keeps only what is brighter than this
  uniform float uNoPerson;  // 1 leaves people out, so their colors do not spread into the background
  vec4 pick(vec2 uv) {
    vec2 at = uCrop.xy + uv * uCrop.zw;
    vec4 c = texture2D(uImage, vec2(at.x, 1.0 - at.y));
    if (uNoPerson > 0.5) c = vec4(c.rgb, 1.0) * max(0.002, 1.0 - smoothstep(0.02, 0.3, texture2D(uMask, at).r));
    if (uBright > 0.0) c.rgb *= smoothstep(uBright, uBright + 0.5, max(c.r, max(c.g, c.b)));
    return c;
  }
  void main() {
    vec4 sum = pick(vUv) * 0.227027;
    sum += (pick(vUv + uStep * 1.384615) + pick(vUv - uStep * 1.384615)) * 0.316216;
    sum += (pick(vUv + uStep * 3.230769) + pick(vUv - uStep * 3.230769)) * 0.070270;
    gl_FragColor = sum;
  }
`;

const FINISH = /* glsl */ `
  #define WARPS ${MAX_WARPS}
  varying vec2 vUv;
  uniform sampler2D uPicture, uItems, uGlowImage;
  uniform vec4 uWarp[WARPS];
  uniform vec2 uSlide[WARPS];
  uniform int uWarps;
  uniform float uShape, uMirror, uGlow, uTime;
  uniform float uBrightness, uContrast, uSaturation, uWarmth, uFade, uVignette, uGrain, uTape;
  uniform vec3 uShadowTint, uHighlightTint;

  float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
  vec3 toScreen(vec3 c) {
    c = max(c, 0.0);
    c = mix(c, 0.85 + 0.15 * (1.0 - exp(-(c - 0.85) / 0.15)), step(0.85, c)); // soft shoulder, so highlights do not clip
    return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c));
  }
  vec2 warped(vec2 uv) {
    for (int i = 0; i < WARPS; i++) {
      if (i >= uWarps) break;
      vec2 away = (uv - uWarp[i].xy) * vec2(uShape, 1.0);
      float r = length(away) / uWarp[i].z;
      if (r < 1.0) {
        float pull = (1.0 - r * r) * (1.0 - r * r);
        uv = uWarp[i].xy + (uv - uWarp[i].xy) * (1.0 - uWarp[i].w * pull);
        uv -= uSlide[i] / vec2(uShape, 1.0) * pull;
      }
    }
    return uv;
  }
  vec3 scene(vec2 uv) {
    vec2 w = clamp(warped(uv), 0.0, 1.0);
    vec3 color = texture2D(uPicture, vec2(w.x, 1.0 - w.y)).rgb;
    vec4 items = texture2D(uItems, vec2(uv.x, 1.0 - uv.y));
    // Items are stored as light already multiplied by how solid they are.
    float solid = clamp(items.a, 0.0, 1.0);
    vec3 surface = toScreen(items.rgb / max(solid, 0.001)) * solid;
    // Pure light, such as sparks, has no solidity and is added as it is.
    vec3 light = 1.0 - exp(-items.rgb * 1.15);
    vec3 added = mix(light, surface, smoothstep(0.0, 0.08, solid));
    if (uGlow > 0.0) added += 1.0 - exp(-texture2D(uGlowImage, vec2(uv.x, 1.0 - uv.y)).rgb * uGlow);
    color = color * (1.0 - solid);
    color = color + added - color * added * 0.6; // brightens without washing out what is behind
    return color;
  }
  void main() {
    vec2 uv = vec2(mix(vUv.x, 1.0 - vUv.x, uMirror), vUv.y);
    vec3 color;
    if (uTape > 0.0) {
      float line = floor(vUv.y * 240.0);
      float roll = smoothstep(0.02, 0.0, abs(fract(vUv.y - uTime * 0.11) - 0.5) - 0.02);
      uv.x += (hash(vec2(line, floor(uTime * 24.0))) - 0.5) * 0.0035 * uTape + roll * 0.012 * uTape;
      float bleed = 0.0045 * uTape;
      color = vec3(scene(uv + vec2(bleed, 0.0)).r, scene(uv).g, scene(uv - vec2(bleed, 0.0)).b);
      color *= 1.0 - 0.13 * uTape * step(0.5, fract(vUv.y * 240.0));
      color += roll * 0.05 * uTape;
    } else {
      color = scene(uv);
    }
    color *= uBrightness;
    color = (color - 0.5) * uContrast + 0.5;
    float grey = dot(color, vec3(0.299, 0.587, 0.114));
    color = mix(vec3(grey), color, uSaturation);
    color *= vec3(1.0 + uWarmth * 0.22, 1.0 + uWarmth * 0.04, 1.0 - uWarmth * 0.24);
    float l = clamp(grey, 0.0, 1.0);
    color += uShadowTint * (1.0 - l) * (1.0 - l);
    color *= mix(vec3(1.0), uHighlightTint, l);
    color = color * (1.0 - uFade) + uFade * 0.55;
    vec2 fromMiddle = (vUv - 0.5) * vec2(0.9, 1.0);
    color *= 1.0 - uVignette * smoothstep(0.28, 0.78, length(fromMiddle));
    color += (hash(vUv * vec2(719.0, 1279.0) + fract(uTime) * 91.7) - 0.5) * uGrain;
    gl_FragColor = vec4(clamp(color, 0.0, 1.0), 1.0);
  }
`;

const MAKEUP_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
`;
/** Makeup is dimmed with the light in the room, so it does not shine in a dark picture. */
const MAKEUP_FRAGMENT = /* glsl */ `
  varying vec2 vUv;
  uniform sampler2D uPaint;
  uniform float uStrength, uMultiply, uLight;
  void main() {
    vec4 paint = texture2D(uPaint, vUv);
    float a = paint.a * uStrength;
    if (a < 0.003) discard;
    vec3 color = paint.a > 0.0 ? paint.rgb / paint.a : vec3(0.0);
    gl_FragColor = uMultiply > 0.5 ? vec4(mix(vec3(1.0), color, a), 1.0) : vec4(color * mix(0.45, 1.0, uLight) * a, a);
  }
`;

const lipHole = new Set(LIPS_INNER);
/** The face without the triangles that cover the open mouth, so lipstick never paints the teeth. */
export const makeupIndex = (() => {
  const keep: number[] = [];
  for (let i = 0; i < faceIndex.length; i += 3) {
    const triangle = [faceIndex[i], faceIndex[i + 1], faceIndex[i + 2]];
    if (!triangle.every((v) => lipHole.has(v))) keep.push(...triangle);
  }
  return new Uint16Array(keep);
})();

type FaceLayer = { geometry: BufferGeometry; makeup: Mesh; paint: ShaderMaterial };

export class Compositor {
  readonly renderer: WebGLRenderer;
  /** Holds the 3D items. The camera sits at the middle and looks along -z, in centimetres. */
  readonly items = new Scene();
  readonly camera = new PerspectiveCamera(CAMERA_FOV, 1, 1, 2000);
  crop: Crop = { x: 0, y: 0, width: 1, height: 1 };
  mirror = false;
  zoom = 1;
  /** Brightness of the camera picture, 0 to 1. */
  roomLight = 0.6;

  private size: Size;
  private scale = 1;
  private readonly flat = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
  private readonly quad = new Mesh(new PlaneGeometry(2, 2));
  private readonly quadScene = new Scene();
  private readonly makeupScene = new Scene();
  private readonly layers: FaceLayer[] = [];

  private readonly video = new Texture();
  private readonly mask = new DataTexture(new Uint8Array(1), 1, 1, RedFormat);
  private sceneImage: CanvasTexture | null = null;
  private paintImage: CanvasTexture | null = null;
  private background: Background | null = null;
  /** Used when there is nothing to show, so the last effect's items never stay on screen. */
  private readonly nothing = new DataTexture(new Uint8Array(4), 1, 1, RGBAFormat);

  private readonly picture = new WebGLRenderTarget(4, 4, { type: UnsignedByteType, format: RGBAFormat, depthBuffer: false });
  private itemsImage: WebGLRenderTarget;
  private readonly smallA = new WebGLRenderTarget(4, 4, { type: HalfFloatType, depthBuffer: false });
  private readonly smallB = this.smallA.clone();

  private readonly pictureMaterial = new ShaderMaterial({
    vertexShader: FULLSCREEN, fragmentShader: PICTURE, depthTest: false, depthWrite: false,
    uniforms: {
      uVideo: { value: this.video }, uMask: { value: this.mask }, uScene: { value: null }, uBlurred: { value: null },
      uCrop: { value: new Vector4(0, 0, 1, 1) }, uMode: { value: 0 },
    },
  });
  private readonly blurMaterial = new ShaderMaterial({
    vertexShader: FULLSCREEN, fragmentShader: BLUR, depthTest: false, depthWrite: false,
    uniforms: { uImage: { value: null }, uStep: { value: new Vector2() }, uCrop: { value: new Vector4(0, 0, 1, 1) }, uBright: { value: 0 },
      uMask: { value: this.mask }, uNoPerson: { value: 0 } },
  });
  private readonly finishMaterial = new ShaderMaterial({
    vertexShader: FULLSCREEN, fragmentShader: FINISH, depthTest: false, depthWrite: false,
    uniforms: {
      uPicture: { value: null }, uItems: { value: null }, uGlowImage: { value: null },
      uWarp: { value: Array.from({ length: MAX_WARPS }, () => new Vector4(0, 0, 1, 0)) },
      uSlide: { value: Array.from({ length: MAX_WARPS }, () => new Vector2()) },
      uWarps: { value: 0 }, uShape: { value: 1 }, uMirror: { value: 0 }, uGlow: { value: 0 }, uTime: { value: 0 },
      uBrightness: { value: 1 }, uContrast: { value: 1 }, uSaturation: { value: 1 }, uWarmth: { value: 0 }, uFade: { value: 0 },
      uVignette: { value: 0 }, uGrain: { value: 0 }, uTape: { value: 0 },
      uShadowTint: { value: new Vector3() }, uHighlightTint: { value: new Vector3(1, 1, 1) },
    },
  });

  constructor(canvas: HTMLCanvasElement, size: Size) {
    this.renderer = new WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: "high-performance" });
    this.renderer.autoClear = false;
    this.size = size;
    for (const texture of [this.video, this.mask]) {
      texture.colorSpace = NoColorSpace;
      texture.minFilter = texture.magFilter = LinearFilter;
      texture.generateMipmaps = false;
    }
    this.mask.unpackAlignment = 1;
    this.nothing.needsUpdate = true;
    this.quad.frustumCulled = false;
    this.quadScene.add(this.quad);
    this.itemsImage = this.makeItemsImage(4);
    this.resize(size, 1);
  }

  private makeItemsImage(samples: number) {
    return new WebGLRenderTarget(4, 4, { type: HalfFloatType, samples, depthBuffer: true });
  }

  /** scale makes the inside work smaller on slow phones. The clip itself keeps its full size. */
  resize(size: Size, scale: number, samples = 4) {
    this.size = size;
    this.scale = scale;
    const [w, h] = [Math.round(size.width * scale), Math.round(size.height * scale)];
    if (this.renderer.domElement.width !== size.width || this.renderer.domElement.height !== size.height) {
      this.renderer.setPixelRatio(1);
      this.renderer.setSize(size.width, size.height, false);
    }
    this.picture.setSize(w, h);
    if (this.itemsImage.samples !== samples) {
      this.itemsImage.dispose();
      this.itemsImage = this.makeItemsImage(samples);
    }
    this.itemsImage.setSize(w, h);
    this.smallA.setSize(Math.round(w / 4), Math.round(h / 4));
    this.smallB.setSize(Math.round(w / 4), Math.round(h / 4));
  }

  setEffect(effect: Effect | null) {
    this.paintImage?.dispose();
    this.sceneImage?.dispose();
    this.paintImage = this.sceneImage = null;
    this.background = effect?.background ?? null;

    if (this.background?.kind === "scene") {
      const canvas = document.createElement("canvas");
      canvas.width = 540;
      canvas.height = Math.round((540 * this.size.height) / this.size.width);
      this.background.paint(canvas.getContext("2d")!, canvas.width, canvas.height);
      this.sceneImage = new CanvasTexture(canvas);
      this.sceneImage.colorSpace = NoColorSpace;
    }
    if (effect?.makeup) {
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = 1024;
      effect.makeup(canvas.getContext("2d")!, 1024);
      this.paintImage = new CanvasTexture(canvas);
      this.paintImage.colorSpace = NoColorSpace;
      this.paintImage.flipY = false;
      this.paintImage.premultiplyAlpha = true;
      this.paintImage.anisotropy = 4;
    }
    for (const layer of this.layers) this.applyPaint(layer, effect);
  }

  private applyPaint({ paint, makeup }: FaceLayer, effect: Effect | null) {
    const multiply = effect?.makeupBlend !== "normal";
    paint.uniforms.uPaint.value = this.paintImage;
    paint.uniforms.uMultiply.value = multiply ? 1 : 0;
    paint.blending = multiply ? MultiplyBlending : CustomBlending;
    paint.premultipliedAlpha = true;
    if (!multiply) {
      paint.blendEquation = AddEquation;
      paint.blendSrc = OneFactor;
      paint.blendDst = OneMinusSrcAlphaFactor;
    }
    paint.needsUpdate = true;
    makeup.visible = false;
  }

  /** One layer for each face: the shape that hides 3D items, and the makeup on it. */
  addFaceLayer(effect: Effect | null) {
    const geometry = new BufferGeometry();
    const position = new BufferAttribute(new Float32Array(FACE_VERTEX_COUNT * 3), 3);
    position.setUsage(DynamicDrawUsage);
    geometry.setAttribute("position", position);
    geometry.setAttribute("uv", new BufferAttribute(faceUv, 2));
    geometry.setIndex(new BufferAttribute(faceIndex, 1));

    const makeupGeometry = new BufferGeometry();
    makeupGeometry.setAttribute("position", position);
    makeupGeometry.setAttribute("uv", geometry.getAttribute("uv"));
    makeupGeometry.setIndex(new BufferAttribute(makeupIndex, 1));

    const hide = new Mesh(geometry, new MeshBasicMaterial({ colorWrite: false, side: DoubleSide, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 4 }));
    hide.renderOrder = -10;
    hide.frustumCulled = false;
    hide.visible = false;
    this.items.add(hide);

    const paint = new ShaderMaterial({
      vertexShader: MAKEUP_VERTEX, fragmentShader: MAKEUP_FRAGMENT, transparent: true, depthTest: false, depthWrite: false,
      uniforms: { uPaint: { value: null }, uStrength: { value: 0 }, uMultiply: { value: 1 }, uLight: { value: 1 } },
    });
    const makeup = new Mesh(makeupGeometry, paint);
    makeup.frustumCulled = false;
    this.makeupScene.add(makeup);

    const layer: FaceLayer = { geometry, makeup, paint };
    this.layers.push(layer);
    this.applyPaint(layer, effect);
    return {
      update: (face: FaceState) => {
        position.array.set(face.points);
        position.needsUpdate = true;
        hide.visible = face.visible;
        makeup.visible = face.visible && this.paintImage !== null;
        paint.uniforms.uStrength.value = face.presence;
        paint.uniforms.uLight.value = this.roomLight;
      },
      dispose: () => {
        this.items.remove(hide);
        this.makeupScene.remove(makeup);
        this.layers.splice(this.layers.indexOf(layer), 1);
        geometry.dispose();
        makeupGeometry.dispose();
        paint.dispose();
        (hide.material as MeshBasicMaterial).dispose();
      },
    };
  }

  setPicture(source: VideoSource) {
    const size = sourceSize(source);
    if (!size.width || !size.height) return false;
    if (this.video.image !== source || this.video.userData.width !== size.width || this.video.userData.height !== size.height) {
      this.video.dispose();
      // Three.js takes the size of a video from these attributes, and a camera leaves them at 0.
      if ("videoWidth" in source) {
        source.width = size.width;
        source.height = size.height;
      }
      this.video.image = source;
      this.video.userData = { ...size };
    }
    this.video.needsUpdate = true;
    this.crop = coverCrop(size, this.size, this.zoom);
    aimCamera(this.camera, size, this.crop);
    return true;
  }

  setMask(mask: PersonMask | null) {
    if (!mask) return;
    if (this.mask.image.width !== mask.width || this.mask.image.height !== mask.height) {
      this.mask.dispose();
      this.mask.image = { data: mask.data, width: mask.width, height: mask.height };
    }
    this.mask.needsUpdate = true;
  }

  private pass(material: ShaderMaterial, target: WebGLRenderTarget | null) {
    this.quad.material = material;
    this.renderer.setRenderTarget(target);
    this.renderer.render(this.quadScene, this.flat);
  }

  private blur(image: Texture, crop: Crop, { bright = 0, noPerson = false, rounds = 3 }) {
    const u = this.blurMaterial.uniforms;
    const { width, height } = this.smallA;
    u.uImage.value = image;
    u.uCrop.value.set(crop.x, crop.y, crop.width, crop.height);
    u.uBright.value = bright;
    u.uNoPerson.value = noPerson ? 1 : 0;
    for (let i = 0; i < rounds; i++) {
      const spread = 1 + i * 0.75;
      u.uStep.value.set(spread / width, 0);
      this.pass(this.blurMaterial, this.smallA);
      u.uImage.value = this.smallA.texture;
      u.uCrop.value.set(0, 0, 1, 1);
      u.uBright.value = u.uNoPerson.value = 0;
      u.uStep.value.set(0, spread / height);
      this.pass(this.blurMaterial, this.smallB);
      u.uImage.value = this.smallB.texture;
    }
    return this.smallB.texture;
  }

  render(options: { time: number; warps: Warp[]; grade?: Partial<Grade>; glow: number; hasMask: boolean; hasItems: boolean }) {
    const { renderer } = this;
    const p = this.pictureMaterial.uniforms;
    p.uCrop.value.set(this.crop.x, this.crop.y, this.crop.width, this.crop.height);
    p.uMode.value = 0;
    if (this.background && options.hasMask) {
      if (this.background.kind === "blur") {
        p.uBlurred.value = this.blur(this.video, this.crop, { noPerson: true, rounds: 4 });
        p.uMode.value = 2;
      } else {
        p.uScene.value = this.sceneImage;
        p.uMode.value = 1;
      }
    }
    this.pass(this.pictureMaterial, this.picture);
    if (this.layers.some((layer) => layer.makeup.visible)) renderer.render(this.makeupScene, this.camera);

    if (options.hasItems) {
      renderer.setRenderTarget(this.itemsImage);
      renderer.setClearColor(new Color(0), 0);
      renderer.clear();
      renderer.render(this.items, this.camera);
    }

    const f = this.finishMaterial.uniforms;
    const glow = options.hasItems ? options.glow : 0;
    f.uGlow.value = glow;
    if (glow > 0) f.uGlowImage.value = this.blur(this.itemsImage.texture, { x: 0, y: 0, width: 1, height: 1 }, { bright: 1.1, rounds: 4 });

    f.uPicture.value = this.picture.texture;
    f.uItems.value = options.hasItems ? this.itemsImage.texture : this.nothing;
    f.uShape.value = this.size.width / this.size.height;
    f.uMirror.value = this.mirror ? 1 : 0;
    f.uTime.value = options.time % 1000;
    const warps = options.warps.slice(0, MAX_WARPS);
    f.uWarps.value = warps.length;
    warps.forEach((w, i) => {
      f.uWarp.value[i].set(w.x, w.y, Math.max(0.0001, w.radius), w.grow);
      f.uSlide.value[i].set(w.slideX ?? 0, w.slideY ?? 0);
    });
    const g = { ...NEUTRAL, ...options.grade };
    f.uBrightness.value = g.brightness;
    f.uContrast.value = g.contrast;
    f.uSaturation.value = g.saturation;
    f.uWarmth.value = g.warmth;
    f.uFade.value = g.fade;
    f.uVignette.value = g.vignette;
    f.uGrain.value = g.grain;
    f.uTape.value = g.tape;
    f.uShadowTint.value.set(...g.shadowTint);
    f.uHighlightTint.value.set(...g.highlightTint);
    this.pass(this.finishMaterial, null);
  }

  get innerScale() {
    return this.scale;
  }

  dispose() {
    for (const item of [this.picture, this.itemsImage, this.smallA, this.smallB, this.pictureMaterial, this.blurMaterial,
      this.finishMaterial, this.video, this.mask, this.nothing, this.quad.geometry, this.sceneImage, this.paintImage]) item?.dispose();
    this.renderer.dispose();
  }
}

