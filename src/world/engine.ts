import {
  DirectionalLight,
  HemisphereLight,
  Mesh,
  PCFShadowMap,
  PerspectiveCamera,
  Raycaster,
  Scene,
  Vector2,
  Vector3,
  WebGLRenderer,
  type Object3D,
} from "three";
import { createMaterials, type Materials, type Model } from "./kit";
import type { Landmark, LandmarkId } from "./landmarks";
import { buildMountain, places, pointOnLeg } from "./mountain";
import { stops } from "./stops";
import { buildStudio, type StudioObjectId } from "./studio";

export interface EngineOptions {
  canvas: HTMLCanvasElement;
  labels: Map<LandmarkId, HTMLElement>;
  title: HTMLElement | null;
  /** Where the page is scrolled to, as a fractional stop index. */
  readProgress: () => number;
  onLandmark: (id: LandmarkId) => void;
  onStudioObject: (id: StudioObjectId | null) => void;
}

const FRAME = 1000 / 60;
const smooth = (t: number) => t * t * (3 - 2 * t);
const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));
const mix = (a: number, b: number, f: number) => a + (b - a) * f;

interface Shot {
  target: Vector3;
  distance: number;
  azimuth: number;
  elevation: number;
  shift: number;
}

const shots: Shot[] = stops.map((s, i) => ({
  target: new Vector3(...s.target),
  distance: s.distance,
  azimuth: s.azimuth,
  elevation: s.elevation,
  shift: i === 0 ? -0.16 : s.card === "right" ? 0.15 : -0.13,
}));

function light(scene: Scene, shadowSize: number) {
  const sun = new DirectionalLight("#fff1d6", 2.7);
  sun.position.set(-11, 22, 14);
  sun.castShadow = true;
  sun.shadow.mapSize.set(shadowSize, shadowSize);
  Object.assign(sun.shadow.camera, { left: -18, right: 18, top: 18, bottom: -18, far: 60 });
  sun.shadow.normalBias = 0.08;
  scene.add(sun, new HemisphereLight("#ffffff", "#b9c4d6", 1.35));
}

/** Runs both 3D worlds on one canvas. Knows nothing about React. */
export class WorldEngine {
  private renderer: WebGLRenderer;
  private camera = new PerspectiveCamera(28, 1, 0.5, 160);
  private materials: Materials = createMaterials();
  private outside = new Scene();
  private inside = new Scene();
  private mountain = buildMountain(this.materials);
  private studio = buildStudio(this.materials);

  private raf = 0;
  private running = false;
  private last = 0;
  private progress: number;
  private width = 1;
  private height = 1;
  private pointer = new Vector2();
  private sway = new Vector2();
  private pointerMoved = false;
  private shadowAge = Infinity;
  private ray = new Raycaster();
  private heading = new Vector3();
  private walker = new Vector3();

  private zoom = 0;
  private zoomTo = 0;
  private isInside = false;
  private enteredAt = 0;
  private focus: StudioObjectId | null = null;
  private desk = { target: new Vector3(0, 1.3, 0), distance: 24, azimuth: -0.3, elevation: 0.32 };
  private resize: ResizeObserver;
  private abort = new AbortController();

  constructor(private options: EngineOptions) {
    const { canvas } = options;
    const small = canvas.clientWidth < 700;
    this.renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, small ? 1.5 : 1.75));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = PCFShadowMap;
    this.renderer.shadowMap.autoUpdate = false;

    light(this.outside, small ? 1024 : 2048);
    light(this.inside, small ? 1024 : 2048);
    this.outside.add(this.mountain.group, ...this.mountain.clouds);
    this.inside.add(this.studio.desk);
    this.progress = options.readProgress();

    const { signal } = this.abort;
    window.addEventListener(
      "pointermove",
      (e) => {
        if (e.pointerType !== "mouse") return;
        this.aim(e);
        this.pointerMoved = true;
      },
      { signal, passive: true },
    );
    canvas.addEventListener("click", (e) => this.click(e), { signal });
    this.resize = new ResizeObserver(() => this.fit());
    this.resize.observe(canvas);
    this.fit();
  }

  /** Lets the graphics driver build the shaders in the background, so the first frame doesn't stall. */
  async prepare() {
    await this.renderer.compileAsync(this.outside, this.camera);
    await this.renderer.compileAsync(this.inside, this.camera);
  }

  start() {
    if (this.running) return;
    this.running = true;
    this.last = performance.now();
    this.raf = requestAnimationFrame(this.frame);
  }

  stop() {
    this.running = false;
    cancelAnimationFrame(this.raf);
  }

  dispose() {
    this.stop();
    this.abort.abort();
    this.resize.disconnect();
    for (const scene of [this.outside, this.inside])
      scene.traverse((node) => {
        if (node instanceof Mesh) node.geometry.dispose();
        if (node instanceof DirectionalLight) node.dispose();
      });
    Object.values(this.materials).forEach((m) => m.dispose());
    this.renderer.dispose();
    this.renderer.forceContextLoss();
  }

  /** Flies towards the studio. Call `enterStudio` once the screen is covered. */
  approachStudio() {
    this.zoomTo = 1;
  }

  enterStudio() {
    this.isInside = true;
    this.enteredAt = performance.now();
    this.shadowAge = Infinity;
    this.desk.distance = 30;
    this.pointerMoved = true;
  }

  leaveStudio() {
    this.isInside = false;
    this.shadowAge = Infinity;
    this.focus = null;
    this.zoom = 1;
    this.zoomTo = 0;
    this.pointerMoved = true;
  }

  focusObject(id: StudioObjectId | null) {
    this.focus = id;
  }

  /** The studio's position on screen, in percent, for the circular wipe. */
  studioOnScreen() {
    const p = this.mountain.landmarks.studio.getWorldPosition(new Vector3());
    p.y += 0.8;
    p.project(this.camera);
    return { x: clamp((p.x + 1) * 50, 0, 100), y: clamp((1 - p.y) * 50, 0, 100) };
  }

  private fit() {
    const { clientWidth, clientHeight } = this.options.canvas;
    if (!clientWidth || !clientHeight) return;
    this.width = clientWidth;
    this.height = clientHeight;
    this.camera.aspect = clientWidth / clientHeight;
    this.renderer.setSize(clientWidth, clientHeight, false);
    if (this.running) this.draw(this.last);
  }

  private aim(e: MouseEvent) {
    const box = this.options.canvas.getBoundingClientRect();
    this.pointer.set(((e.clientX - box.left) / box.width) * 2 - 1, 1 - ((e.clientY - box.top) / box.height) * 2);
  }

  private hit(): string | null {
    if (Math.abs(this.pointer.x) > 1 || Math.abs(this.pointer.y) > 1) return null;
    this.ray.setFromCamera(this.pointer, this.camera);
    const world: Object3D = this.isInside ? this.studio.desk : this.mountain.group;
    const first = this.ray.intersectObject(world, true)[0];
    for (let node = first?.object as Object3D | null; node && node !== world; node = node.parent)
      if (node.name) return node.name;
    return null;
  }

  private click(e: MouseEvent) {
    this.aim(e);
    const name = this.hit();
    if (this.isInside) this.options.onStudioObject(name as StudioObjectId | null);
    else if (name && this.zoomTo === 0) this.options.onLandmark(name as LandmarkId);
  }

  private frame = (now: number) => {
    if (!this.running) return;
    this.raf = requestAnimationFrame(this.frame);
    this.draw(now);
  };

  private draw(now: number) {
    const frames = clamp((now - this.last) / FRAME, 0, 4);
    this.last = now;
    // Little casts a moving shadow, so the map is redrawn every third frame.
    if (++this.shadowAge > 2) {
      this.shadowAge = 0;
      this.renderer.shadowMap.needsUpdate = true;
    }
    // the same easing at any refresh rate
    const ease = (rate: number) => 1 - Math.pow(1 - rate, frames);
    this.sway.lerp(this.pointer, ease(0.05));
    if (this.isInside) this.drawInside(now, ease);
    else this.drawOutside(now, ease);
    if (this.pointerMoved) {
      this.pointerMoved = false;
      this.options.canvas.style.cursor = this.hit() ? "pointer" : "";
    }
  }

  private place(target: Vector3, distance: number, azimuth: number, elevation: number, shiftX: number, shiftY = 0) {
    const flat = Math.cos(elevation) * distance;
    this.camera.position.set(
      target.x + Math.sin(azimuth) * flat,
      target.y + Math.sin(elevation) * distance,
      target.z + Math.cos(azimuth) * flat,
    );
    this.camera.lookAt(target);
    const { width, height } = this;
    this.camera.setViewOffset(width, height, width * shiftX, height * shiftY, width, height);
  }

  private drawOutside(now: number, ease: (rate: number) => number) {
    const { landmarks, group, clouds } = this.mountain;
    const t = now / 1000;
    const narrow = this.width < this.height;
    this.progress += (clamp(this.options.readProgress(), 0, stops.length - 1) - this.progress) * ease(0.1);
    this.zoom += (this.zoomTo - this.zoom) * ease(0.07);

    const i = Math.min(stops.length - 2, Math.floor(this.progress));
    const f = smooth(this.progress - i);
    const [a, b] = [shots[i], shots[i + 1]];
    const z = smooth(clamp(this.zoom, 0, 1));
    const studio = shots[stops.findIndex((s) => s.id === "studio")];
    const pick = (key: "distance" | "azimuth" | "elevation" | "shift", closeUp: number) =>
      mix(mix(a[key], b[key], f), closeUp, z);

    const target = a.target.clone().lerp(b.target, f).lerp(studio.target, z);
    let distance = pick("distance", 4.5);
    if (narrow) distance *= mix(1.15, clamp(0.72 / this.camera.aspect, 1.15, 1.7), clamp((distance - 20) / 30, 0, 1));
    this.place(
      target,
      distance,
      pick("azimuth", -0.25) + this.sway.x * 0.16 + Math.sin(t * 0.2) * 0.03,
      pick("elevation", 0.1) + this.sway.y * 0.05,
      narrow ? 0 : pick("shift", 0) * clamp(1280 / this.width, 1, 1.5),
      narrow ? mix(-0.05, 0.16, clamp(this.progress, 0, 1)) * (1 - z) : 0,
    );

    group.position.y = Math.sin(t * 0.6) * 0.12;
    landmarks["customer-churn"].position.y = places["customer-churn"].at[1] + Math.sin(t * 0.8) * 0.25;
    for (const landmark of Object.values(landmarks) as Landmark[])
      if (landmark.spin) landmark.spin.rotation.z = t * (landmark.spinSpeed ?? 0);
    clouds.forEach((cloud, n) => (cloud.position.x += Math.sin(t * 0.15 + n) * 0.0025));
    this.walk(t, ease);

    if (this.options.title) this.options.title.style.opacity = String(clamp(1 - this.progress * 2.4, 0, 1) * (1 - z));
    this.outside.updateMatrixWorld();
    this.camera.updateMatrixWorld();
    this.placeLabels();
    this.renderer.render(this.outside, this.camera);
  }

  private walk(t: number, ease: (rate: number) => number) {
    const { hiker } = this.mountain;
    const before = this.walker.copy(hiker.position);
    const beforeX = before.x;
    const beforeZ = before.z;
    pointOnLeg(this.progress, hiker.position);
    const dx = hiker.position.x - beforeX;
    const dz = hiker.position.z - beforeZ;
    const moving = Math.hypot(dx, dz) > 0.002;
    // face the way they walk, and turn to the visitor when they stop
    this.heading.lerp(moving ? new Vector3(dx, 0, dz).normalize() : new Vector3(0.2, 0, 1), ease(moving ? 0.25 : 0.06));
    hiker.rotation.y = Math.atan2(this.heading.x, this.heading.z);
    hiker.position.y += moving ? Math.abs(Math.sin(t * 11)) * 0.07 : 0;
  }

  private placeLabels() {
    const near = Math.round(this.progress);
    const settled = Math.abs(this.progress - near) < 0.3 && this.zoom < 0.1;
    const p = new Vector3();
    for (const [id, element] of this.options.labels) {
      const on = settled && stops[near].labels.includes(id);
      element.dataset.on = String(on);
      if (!on) continue;
      this.mountain.landmarks[id].localToWorld(p.set(0, places[id].label, 0)).project(this.camera);
      const half = element.offsetWidth / 2 + 8;
      const x = clamp(((p.x + 1) / 2) * this.width, half, this.width - half);
      const y = clamp(((1 - p.y) / 2) * this.height, 96, this.height);
      element.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%)`;
    }
  }

  private drawInside(now: number, ease: (rate: number) => number) {
    const narrow = this.width < this.height;
    const { objects, desk, popIn } = this.studio;
    const model: Model | null = this.focus ? objects[this.focus] : null;
    const rise = this.focus === "monitor" ? 1.6 : this.focus === "diploma" ? 0.8 : 0.7;
    const target = model ? model.position.clone().setY(model.position.y + rise) : new Vector3(0, 1.3, 0);
    const near = this.focus === "monitor" ? 11 : 9;
    const view = this.desk;
    view.target.lerp(target, ease(0.08));
    view.distance += ((model ? near * (narrow ? 1.25 : 1) : narrow ? 39 : 20) - view.distance) * ease(0.08);
    view.azimuth += ((model ? model.rotation.y * 0.5 - 0.1 : -0.32) - view.azimuth) * ease(0.08);
    view.elevation += ((this.focus === "notebook" ? 0.68 : 0.32) - view.elevation) * ease(0.08);
    this.place(view.target, view.distance, view.azimuth + this.sway.x * 0.15, view.elevation + this.sway.y * 0.05, narrow ? 0 : 0.07, narrow ? (model ? 0.16 : 0.05) : 0.02);

    popIn.forEach((item, i) => {
      const a = clamp((now - this.enteredAt - 120 - i * 60) / 520, 0, 1) - 1;
      item.scale.setScalar(Math.max(0.001, 1 + 2.2 * a ** 3 + 1.2 * a ** 2));
    });
    desk.position.y = Math.sin(now / 1400) * 0.06;
    this.renderer.render(this.inside, this.camera);
  }
}
