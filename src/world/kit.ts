import {
  BoxGeometry,
  CircleGeometry,
  CylinderGeometry,
  Euler,
  ExtrudeGeometry,
  Group,
  Matrix4,
  Mesh,
  MeshStandardMaterial,
  Path,
  Quaternion,
  Shape,
  SphereGeometry,
  Vector2,
  Vector3,
  type BufferGeometry,
} from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { palette, type Swatch } from "./palette";

export type Materials = Record<Swatch, MeshStandardMaterial>;

export function createMaterials(): Materials {
  return Object.fromEntries(
    Object.entries(palette).map(([name, color]) => [
      name,
      new MeshStandardMaterial({ color, roughness: 0.85 }),
    ]),
  ) as Materials;
}

/**
 * A model made of many small shapes. `bake` merges the shapes that share a
 * colour, so a building of forty parts costs about five draw calls.
 */
export class Model extends Group {
  private parts = new Map<Swatch, BufferGeometry[]>();

  constructor(private readonly materials: Materials) {
    super();
  }

  add3(
    geometry: BufferGeometry,
    swatch: Swatch,
    x = 0,
    y = 0,
    z = 0,
    rotation: [number, number, number] = [0, 0, 0],
  ) {
    const flat = geometry.index ? geometry.toNonIndexed() : geometry;
    flat.deleteAttribute("uv");
    flat.applyMatrix4(
      new Matrix4().compose(
        new Vector3(x, y, z),
        new Quaternion().setFromEuler(new Euler(...rotation)),
        new Vector3(1, 1, 1),
      ),
    );
    const list = this.parts.get(swatch) ?? [];
    list.push(flat);
    this.parts.set(swatch, list);
    return this;
  }

  /** A nested model that can move on its own. */
  child(x = 0, y = 0, z = 0) {
    const model = new Model(this.materials);
    model.position.set(x, y, z);
    this.add(model);
    return model;
  }

  bake(): this {
    for (const [swatch, geometries] of this.parts) {
      const mesh = new Mesh(mergeGeometries(geometries), this.materials[swatch]);
      mesh.castShadow = mesh.receiveShadow = true;
      this.add(mesh);
      geometries.forEach((g) => g.dispose());
    }
    this.parts.clear();
    for (const node of this.children) if (node instanceof Model) node.bake();
    return this;
  }
}

// Shapes that stand on the ground instead of being centred on it.
export const box = (w: number, h: number, d: number) =>
  new BoxGeometry(w, h, d).translate(0, h / 2, 0);
export const cylinder = (top: number, bottom: number, h: number, sides = 32) =>
  new CylinderGeometry(top, bottom, h, sides).translate(0, h / 2, 0);

export const ball = (r: number) => new SphereGeometry(r, 26, 16);
export const disc = (r: number) => new CircleGeometry(r, 26);
/** A cylinder lying down, facing the viewer. */
export const rod = (front: number, back: number, length: number) =>
  new CylinderGeometry(front, back, length, 28).rotateX(Math.PI / 2);

/** A roof: a trapezoid, or a triangle when `top` is 0. */
export function roof(halfWidth: number, h: number, depth: number, top = 0) {
  const shape = new Shape([
    new Vector2(-halfWidth, 0),
    new Vector2(halfWidth, 0),
    new Vector2(top, h),
    new Vector2(-top, h),
  ]);
  return new ExtrudeGeometry(shape, { depth, bevelEnabled: false }).translate(0, 0, -depth / 2);
}

/** An oval ring, like a row of seats, lying on the ground. */
export function oval(outer: number, inner: number, h: number, squash: number) {
  const shape = new Shape().absellipse(0, 0, outer, outer * squash, 0, Math.PI * 2, false, 0);
  shape.holes.push(new Path().absellipse(0, 0, inner, outer * squash - (outer - inner), 0, Math.PI * 2, true, 0));
  return new ExtrudeGeometry(shape, { depth: h, bevelEnabled: false, curveSegments: 40 }).rotateX(-Math.PI / 2);
}

/** One sheet of the contour model: a wavy disc with its base on the ground. */
export function contour(r: number, h: number, seed: number, { sx = 1, sz = 1, waviness = 1 } = {}) {
  const points: Vector2[] = [];
  for (let i = 0; i < 96; i++) {
    const a = (i / 96) * Math.PI * 2;
    const wave =
      0.09 * Math.sin(a * 3 + seed) +
      0.05 * Math.sin(a * 5 + seed * 2.3) +
      0.025 * Math.sin(a * 9 + seed);
    const k = r * (1 + waviness * wave);
    points.push(new Vector2(Math.cos(a) * k * sx, Math.sin(a) * k * sz));
  }
  return new ExtrudeGeometry(new Shape(points), { depth: h, bevelEnabled: false }).rotateX(
    -Math.PI / 2,
  );
}
