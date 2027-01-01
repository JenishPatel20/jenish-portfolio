import {
  CapsuleGeometry,
  Group,
  InstancedMesh,
  Matrix4,
  Quaternion,
  Vector3,
} from "three";
import { ball, box, contour, cylinder, Model, type Materials } from "./kit";
import { buildLandmark, type Landmark, type LandmarkId } from "./landmarks";

/** Height of one terrace. */
const STEP = 1.9;
const TERRACES = [
  { r: 13, z: 0 },
  { r: 10.6, z: -1.8 },
  { r: 8.1, z: -3.4 },
  { r: 5.8, z: -4.9 },
  { r: 3.3, z: -6.1 },
];

/** Foot of each staircase: x, z of the top step, and the terrace it starts on. */
const STAIRS = [
  { x: 0.8, z: 9.1, level: 0 },
  { x: -2.2, z: 4.8, level: 1 },
  { x: 0.2, z: 1.25, level: 2 },
  { x: -1.6, z: -2.8, level: 3 },
];

interface Place {
  at: [number, number, number];
  turn?: number;
  scale?: number;
  /** Height of the floating label above the landmark's base. */
  label: number;
}

export const places: Record<LandmarkId, Place> = {
  "android-photo-manager": { at: [-10.3, 0, 5.2], turn: 0.7, label: 1.6 },
  "chess-engine": { at: [-5.3, 0, 9.5], turn: 0.2, scale: 0.9, label: 1.6 },
  "evacuation-simulator": { at: [5.3, 0, 9], turn: -0.1, label: 2.3 },
  "ai-localization": { at: [11, 0, 4.4], turn: 0.35, scale: 0.9, label: 1.1 },
  "auction-master": { at: [-6, STEP, 4.9], turn: 0.3, label: 2.4 },
  "edge-ai-benchmark": { at: [1.4, STEP, 6.3], turn: 0.05, label: 2.5 },
  studio: { at: [6.8, STEP, 4.1], turn: -0.25, label: 2.6 },
  greenlit: { at: [4.4, 2 * STEP, 1], turn: -0.15, label: 4.1 },
  "industrial-anomaly-detection": { at: [-4.2, 2 * STEP, 1.5], turn: 0.15, label: 3.1 },
  "customer-churn": { at: [-9.6, 4 * STEP + 1.2, -1], label: 1.5 },
  rutgers: { at: [2.5, 3 * STEP, -1.7], turn: -0.05, label: 4.1 },
  lighthouse: { at: [0.3, 4 * STEP, -6], label: 4 },
};

const TREES: [number, number, number][] = [
  [-8.4, 0, 8], [8.8, 0, 8], [12.9, 0, 1.6], [12.4, 0, -1.6], [-12.3, 0, 1], [1.9, 0, 11.9],
  [-8.8, 1, 2.4], [-9.6, 1, -1.6], [9.2, 1, 0.9], [9.8, 1, -2.4], [-3.7, 1, 7.6],
  [-7.2, 2, -0.9], [7.2, 2, -1.2], [-7.2, 2, -4.2], [-1.9, 2, 2.2],
  [5.2, 3, -3.4], [-4.6, 3, -3], [5.1, 3, -5.8],
  [2.1, 4, -6.2], [-2, 4, -5.6],
];

type Point = [number, number, number];
const stair = ({ x, z, level }: (typeof STAIRS)[number]): Point[] => [
  [x, level * STEP, z + 1.3],
  [x, (level + 1) * STEP, z - 0.45],
];

/** The hiker's walk, one leg between each pair of stops on the page. */
const LEGS: Point[][] = [
  [[-7.9, 0, 9.9], [-6, 0, 11.3], [-2.6, 0, 11.6]],
  [[-2.6, 0, 11.6], [-0.4, 0, 11.3], [2.2, 0, 11.1]],
  [[2.2, 0, 11.1], [0.9, 0, 11.1], ...stair(STAIRS[0]), [0.4, STEP, 8], [-1.4, STEP, 7.9]],
  [[-1.4, STEP, 7.9], [1.2, STEP, 8.05], [4.2, STEP, 7.2], [5.7, STEP, 6]],
  [[5.7, STEP, 6], [4.2, STEP, 7.2], [1.2, STEP, 8.05], [-1.4, STEP, 7.6], ...stair(STAIRS[1]), [-1.6, 2 * STEP, 3.8], [1.7, 2 * STEP, 3.6]],
  [[1.7, 2 * STEP, 3.6], [-0.4, 2 * STEP, 3.8], [-2.2, 2 * STEP, 3.6]],
  [[-2.2, 2 * STEP, 3.6], [-0.4, 2 * STEP, 3.6], ...stair(STAIRS[2]), [0.2, 3 * STEP, 0.3], [0.6, 3 * STEP, 0]],
  [[0.6, 3 * STEP, 0], [-0.9, 3 * STEP, -0.5], ...stair(STAIRS[3]), [-1.6, 4 * STEP, -3.6], [-0.9, 4 * STEP, -4.4]],
];

/** Walks a polyline at an even pace. */
export function pointOnLeg(progress: number, out: Vector3) {
  const index = Math.min(LEGS.length - 1, Math.max(0, Math.floor(progress)));
  const points = LEGS[index];
  const lengths = points.slice(1).map((p, i) => Math.hypot(p[0] - points[i][0], p[1] - points[i][1], p[2] - points[i][2]));
  let left = Math.min(1, Math.max(0, progress - index)) * lengths.reduce((a, b) => a + b, 0);
  for (let i = 0; i < lengths.length; i++) {
    if (left <= lengths[i] || i === lengths.length - 1) {
      const f = Math.min(1, left / lengths[i]);
      return out.set(...points[i]).lerp(new Vector3(...points[i + 1]), f);
    }
    left -= lengths[i];
  }
  return out;
}

function plantTrees(materials: Materials) {
  const sheets = 5;
  const group = new Group();
  const leaves = new InstancedMesh(cylinder(1, 1, 0.17, 22), materials.tree, TREES.length * sheets);
  const trunks = new InstancedMesh(cylinder(0.05, 0.05, 1, 8), materials.dark, TREES.length);
  const matrix = new Matrix4();
  const still = new Quaternion();
  TREES.forEach(([x, level, z], i) => {
    const s = 0.72 + ((i * 37) % 10) / 24;
    for (let j = 0; j < sheets; j++) {
      const r = 0.52 * s * (1 - j * 0.19);
      matrix.compose(new Vector3(x, level * STEP + (0.16 + j * 0.27) * s, z), still, new Vector3(r, s, r));
      leaves.setMatrixAt(i * sheets + j, matrix);
    }
    trunks.setMatrixAt(i, matrix.compose(new Vector3(x, level * STEP, z), still, new Vector3(1, s, 1)));
  });
  for (const mesh of [leaves, trunks]) {
    mesh.castShadow = mesh.receiveShadow = true;
    group.add(mesh);
  }
  return group;
}

function buildTerrain(materials: Materials) {
  const m = new Model(materials);
  const shape = { sx: 1.08, waviness: 0.35 };
  TERRACES.forEach(({ r, z }, t) => {
    for (let i = 0; i < 4; i++)
      m.add3(
        contour(r - i * 0.1, STEP / 4, 1 + t * 0.5, shape),
        i === 3 ? "grass" : i % 2 ? "hill" : "sand",
        0,
        (t - 1) * STEP + i * (STEP / 4),
        z,
      );
  });
  (["rockLight", "rockLight", "rockMid", "rockMid", "rock", "rock"] as const).forEach((swatch, i) =>
    m.add3(contour(12.6 - i * 0.7 - i * i * 0.2, 0.6, 1, shape), swatch, 0, -STEP - 0.6 - i * 0.6),
  );
  for (const { x, z, level } of STAIRS)
    for (let i = 0; i < 8; i++)
      m.add3(box(1, (STEP / 8) * (i + 1), 0.21), "path", x, level * STEP, z - i * 0.2 + 1);

  // stepping stones wherever the hiker walks on the flat
  const laid: Vector3[] = [];
  const p = new Vector3();
  for (let t = 0; t <= LEGS.length; t += 0.02) {
    pointOnLeg(t, p);
    const onStairs = Math.abs(p.y / STEP - Math.round(p.y / STEP)) > 0.01;
    if (onStairs || laid.some((q) => q.distanceTo(p) < 0.42)) continue;
    laid.push(p.clone());
    m.add3(cylinder(0.17, 0.17, 0.04, 14), "path", p.x, p.y, p.z);
  }
  return m.bake();
}

function buildHiker(materials: Materials) {
  const m = new Model(materials);
  m.add3(new CapsuleGeometry(0.13, 0.2, 6, 16), "accent", 0, 0.42, 0);
  m.add3(ball(0.12), "wallWarm", 0, 0.76, 0);
  m.add3(cylinder(0.125, 0.135, 0.07, 20), "dark", 0, 0.8, 0);
  m.add3(box(0.2, 0.26, 0.12), "water", 0, 0.32, -0.17);
  for (const x of [-0.06, 0.06]) m.add3(cylinder(0.045, 0.045, 0.24, 10), "dark", x, 0, 0);
  return m.bake();
}

function buildClouds(materials: Materials) {
  const spots: Point[] = [[-15.5, 2, -8], [15, 5, -11], [14.5, -4.6, 5], [-14.5, -5, 5]];
  return spots.map((at, i) => {
    const m = new Model(materials);
    [2.3, 1.6, 0.9].forEach((r, j) =>
      m.add3(contour(r, 0.28, i + j, { sx: 1.3, sz: 0.7 }), "cloud", j * 0.25, j * 0.28),
    );
    m.position.set(...at);
    return m.bake();
  });
}

export function buildMountain(materials: Materials) {
  const group = new Group();
  const landmarks = {} as Record<LandmarkId, Landmark>;
  for (const id of Object.keys(places) as LandmarkId[]) {
    const { at, turn = 0, scale = 1 } = places[id];
    const model = buildLandmark(id, materials);
    model.position.set(...at);
    model.rotation.y = turn;
    model.scale.setScalar(scale);
    landmarks[id] = model;
    group.add(model);
  }
  const hiker = buildHiker(materials);
  group.add(buildTerrain(materials), plantTrees(materials), hiker);
  return { group, landmarks, hiker, clouds: buildClouds(materials) };
}
