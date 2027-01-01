import {
  ConeGeometry,
  CylinderGeometry,
  LatheGeometry,
  SphereGeometry,
  TorusGeometry,
  Vector2,
} from "three";
import { ball, box, cylinder, disc, Model, oval, rod, roof, type Materials } from "./kit";
import type { Swatch } from "./palette";

/** Landmarks named after a project id open that project's case study. */
export type LandmarkId =
  | "chess-engine"
  | "ai-localization"
  | "evacuation-simulator"
  | "android-photo-manager"
  | "auction-master"
  | "edge-ai-benchmark"
  | "industrial-anomaly-detection"
  | "customer-churn"
  | "studio"
  | "greenlit"
  | "rutgers"
  | "lighthouse";

export type Landmark = Model & { spin?: Model; spinSpeed?: number };

const TAU = Math.PI * 2;

export const landmarkBuilders: Record<LandmarkId, (m: Landmark) => void> = {
  rutgers(m) {
    m.add3(box(3, 1.3, 1.3), "wall");
    m.add3(roof(1.65, 0.6, 1.5, 1.3), "accent", 0, 1.3);
    m.add3(box(0.9, 2.1, 0.9), "wallWarm", 0, 0, 0.35);
    m.add3(box(1.02, 0.08, 1.02), "wall", 0, 2.1, 0.35);
    m.add3(cylinder(0.34, 0.34, 0.7), "wall", 0, 2.18, 0.35);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU;
      m.add3(box(0.13, 0.34, 0.06), "dark", Math.sin(a) * 0.33, 2.34, 0.35 + Math.cos(a) * 0.33, [0, a, 0]);
    }
    m.add3(new SphereGeometry(0.38, 28, 14, 0, TAU, 0, TAU / 4), "accent", 0, 2.88, 0.35);
    m.add3(cylinder(0.03, 0.03, 0.5, 8), "dark", 0, 3.2, 0.35);
    m.add3(disc(0.27), "wall", 0, 1.6, 0.805);
    m.add3(disc(0.22), "glass", 0, 1.6, 0.81);
    m.add3(box(0.03, 0.15, 0.01), "wall", 0, 1.6, 0.815);
    m.add3(box(0.11, 0.03, 0.01), "wall", 0.05, 1.585, 0.815);
    for (const x of [-1.2, -0.75, 0.75, 1.2])
      for (const y of [0.25, 0.8]) {
        m.add3(box(0.3, 0.42, 0.03), "wallWarm", x, y - 0.04, 0.65);
        m.add3(box(0.22, 0.34, 0.04), "glass", x, y, 0.66);
      }
    m.add3(box(0.36, 0.6, 0.05), "dark", 0, 0, 0.81);
    m.add3(box(0.9, 0.08, 0.4), "wall", 0, 0, 1);
  },

  greenlit(m) {
    m.add3(box(2.6, 1.7, 1.8), "wallWarm");
    m.add3(rod(1.34, 1.34, 1.9).scale(1, 0.5, 1), "accent", 0, 1.7);
    m.add3(box(2.9, 0.5, 0.9), "accent", 0, 0.95, 1.1);
    m.add3(box(2.5, 0.3, 0.03), "wall", 0, 1.05, 1.56);
    for (let i = 0; i < 12; i++) m.add3(ball(0.04), "path", -1.32 + i * 0.24, 0.95, 1.56);
    for (let i = 0; i < 5; i++) m.add3(box(0.3, 0.16, 0.02), "dark", -0.9 + i * 0.45, 1.12, 1.58);
    for (const x of [-0.55, 0, 0.55]) m.add3(box(0.42, 0.75, 0.05), "glass", x, 0, 0.91);
    for (const x of [-1.05, 1.05]) {
      m.add3(box(0.32, 0.5, 0.05), "dark", x, 0.28, 0.91);
      m.add3(box(0.24, 0.42, 0.02), x < 0 ? "water" : "sand", x, 0.32, 0.94);
    }
    m.add3(box(0.12, 0.5, 0.12), "dark", 0, 2.1, 0.2);
    const reel = (m.spin = m.child(0, 3, 0.2));
    m.spinSpeed = 0.5;
    reel.add3(new TorusGeometry(0.55, 0.1, 10, 40), "dark");
    for (let i = 0; i < 5; i++)
      reel.add3(rod(0.15, 0.15, 0.12), "accent", Math.cos((i / 5) * TAU) * 0.3, Math.sin((i / 5) * TAU) * 0.3);
  },

  "ai-localization"(m) {
    const maze = ["111111111", "100010001", "101010101", "101000101", "101111101", "100000001", "111101111"];
    maze.forEach((row, z) =>
      [...row].forEach((cell, x) => {
        if (cell === "1") m.add3(box(0.36, 0.42, 0.36), "tree", (x - 4) * 0.36, 0, (z - 3) * 0.36);
      }),
    );
    m.add3(box(0.2, 0.2, 0.2), "accent", -0.36, 0.05, 0.72);
    m.add3(ball(0.07), "wall", -0.36, 0.31, 0.72);
  },

  "evacuation-simulator"(m) {
    const squash = 0.78;
    (["wall", "accent", "wall", "accent", "wall"] as const).forEach((swatch, i) =>
      m.add3(oval(1.85 - i * 0.17, 1.68 - i * 0.17, 0.95 - i * 0.17, squash), swatch),
    );
    m.add3(oval(1.02, 0.01, 0.06, squash), "hill");
    for (let i = -2; i <= 2; i++) m.add3(box(0.03, 0.01, 0.9), "wall", i * 0.28, 0.06);
    // gates in the outer wall, and the crowd on its way out of them
    for (const a of [-0.75, 0, 0.75, 1.9, 3.1, 4.4]) {
      const [x, z] = [Math.sin(a), Math.cos(a) * squash];
      m.add3(box(0.4, 0.42, 0.1), "dark", x * 1.84, 0, z * 1.84, [0, a, 0]);
      if (Math.abs(a) > 1) continue;
      for (let i = 0; i < 7; i++) {
        const k = 1.98 + i * 0.1;
        const side = (((i * 7) % 5) - 2) * 0.07;
        const [px, pz] = [x * k + Math.cos(a) * side, z * k - Math.sin(a) * side];
        m.add3(cylinder(0.035, 0.045, 0.15, 10), (["accent", "water", "wallWarm"] as const)[i % 3], px, 0, pz);
        m.add3(ball(0.04), "wall", px, 0.18, pz);
      }
    }
    for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      m.add3(cylinder(0.035, 0.045, 1.75, 8), "dark", x * 1.45, 0, z * 1.12);
      m.add3(box(0.46, 0.24, 0.06), "dark", x * 1.45, 1.7, z * 1.12, [0, Math.atan2(-x, -z), 0]);
      m.add3(box(0.38, 0.16, 0.08), "path", x * 1.45, 1.74, z * 1.12, [0, Math.atan2(-x, -z), 0]);
    }
  },

  "industrial-anomaly-detection"(m) {
    m.add3(box(1.8, 0.35, 0.9), "wallWarm");
    m.add3(box(1.2, 0.18, 0.02), "dark", 0, 0.09, 0.45);
    const wheel = (m.spin = m.child(0, 1.5, 0));
    m.spinSpeed = -0.35;
    wheel.add3(new TorusGeometry(1.1, 0.17, 14, 56), "wall");
    wheel.add3(new TorusGeometry(0.55, 0.15, 14, 40), "wall");
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * TAU;
      wheel.add3(ball(0.17), i ? "dark" : "accent", Math.cos(a) * 0.83, Math.sin(a) * 0.83);
    }
  },

  "chess-engine"(m) {
    m.add3(box(2.5, 0.14, 2.5), "dark");
    for (let i = 0; i < 64; i++) {
      const row = i >> 3;
      if ((i + row) % 2) m.add3(box(0.29, 0.04, 0.29), "wall", ((i % 8) - 3.5) * 0.29, 0.14, (row - 3.5) * 0.29);
    }
    const pieces: [number, number, Swatch, number][] = [
      [-0.72, 0.43, "accent", 0.9],
      [0.15, -0.15, "wall", 0.65],
      [0.72, -0.72, "accent", 0.6],
      [-0.15, 0.72, "wall", 1],
      [0.72, 0.43, "wall", 0.6],
      [-0.43, -0.72, "accent", 0.7],
    ];
    for (const [x, z, swatch, h] of pieces) {
      const profile = [[0.15, 0], [0.15, 0.06], [0.07, 0.14], [0.055, h * 0.7], [0.11, h * 0.74], [0.05, h * 0.8]];
      m.add3(new LatheGeometry(profile.map(([a, b]) => new Vector2(a, b)), 20), swatch, x, 0.18, z);
      m.add3(ball(0.095), swatch, x, 0.18 + h * 0.85, z);
    }
  },

  "auction-master"(m) {
    m.add3(box(2.1, 0.1, 1.9), "path");
    m.add3(box(2.1, 0.2, 1.6), "wall");
    m.add3(box(1.7, 1, 1.1), "wallWarm", 0, 0.2, -0.1);
    for (const x of [-0.8, -0.27, 0.27, 0.8]) m.add3(cylinder(0.08, 0.1, 1, 14), "wall", x, 0.2, 0.62);
    m.add3(roof(1.1, 0.65, 1.6), "accent", 0, 1.2);
    m.add3(box(0.4, 0.65, 0.04), "glass", 0, 0.2, 0.47);
    // the gavel over the door
    m.add3(new CylinderGeometry(0.09, 0.09, 0.34, 16).rotateZ(1.2), "path", 0, 1.45, 0.83);
    m.add3(new CylinderGeometry(0.03, 0.03, 0.4, 8).rotateZ(-0.37), "path", 0.06, 1.38, 0.83);
  },

  "edge-ai-benchmark"(m) {
    m.add3(box(2.1, 1.35, 0.18), "dark", 0, 0.7);
    m.add3(box(1.92, 0.88, 0.03), "glass", 0, 0.77, 0.09);
    [-0.82, -0.68, -0.54].forEach((x, i) => m.add3(disc(0.045), i ? "wall" : "accent", x, 1.85, 0.1));
    [0.25, 0.4, 0.33, 0.6, 0.72].forEach((h, i) =>
      m.add3(box(0.2, h, 0.03), i === 4 ? "accent" : "path", -0.6 + i * 0.3, 0.8, 0.12),
    );
    for (const x of [-0.8, 0.8]) m.add3(box(0.1, 0.7, 0.1), "dark", x);
  },

  "android-photo-manager"(m) {
    m.add3(box(1.3, 0.9, 0.7), "wall");
    m.add3(box(1.32, 0.3, 0.72), "accent", 0, 0.3);
    m.add3(box(0.4, 0.22, 0.4), "dark", -0.3, 0.9);
    m.add3(rod(0.3, 0.34, 0.3), "dark", 0.1, 0.45, 0.45);
    m.add3(disc(0.21), "glass", 0.1, 0.45, 0.61);
    m.add3(disc(0.07), "wall", 0.17, 0.52, 0.615);
  },

  "customer-churn"(m) {
    m.add3(new SphereGeometry(0.85, 32, 20).scale(1, 1.12, 1), "accent");
    m.add3(new CylinderGeometry(0.87, 0.87, 0.3, 32, 1, true), "wall");
    m.add3(box(0.42, 0.32, 0.42), "wood", 0, -1.65);
    for (const x of [-0.18, 0.18])
      for (const z of [-0.18, 0.18]) m.add3(cylinder(0.015, 0.015, 0.6, 6), "dark", x, -1.35, z);
  },

  lighthouse(m) {
    m.add3(cylinder(0.62, 0.68, 0.14), "path");
    (["wall", "accent", "wall", "accent"] as const).forEach((swatch, i) =>
      m.add3(cylinder(0.425 - i * 0.055, 0.48 - i * 0.055, 0.62), swatch, 0, 0.14 + i * 0.62),
    );
    m.add3(cylinder(0.42, 0.42, 0.08), "dark", 0, 2.62);
    m.add3(cylinder(0.22, 0.22, 0.36), "path", 0, 2.7);
    m.add3(new ConeGeometry(0.34, 0.35, 30), "accent", 0, 3.24);
    m.add3(box(0.24, 0.42, 0.06), "dark", 0, 0.14, 0.46);
  },

  studio(m) {
    m.add3(box(2.5, 0.14, 2), "wood");
    m.add3(box(2.5, 1.5, 0.12), "wall", 0, 0.14, -0.94);
    m.add3(box(0.12, 1.5, 2), "wallWarm", -1.19, 0.14);
    m.add3(box(2.9, 0.13, 2.3), "accent", 0, 1.72, -0.1, [0.14, 0, 0]);
    m.add3(box(0.1, 1.48, 0.1), "dark", 1.15, 0.14, 0.9);
    m.add3(box(1.4, 0.07, 0.6), "wood", 0.1, 0.66, -0.5);
    for (const x of [-0.5, 0.7]) m.add3(box(0.07, 0.52, 0.5), "dark", x, 0.14, -0.5);
    m.add3(box(0.66, 0.42, 0.05), "dark", 0.1, 0.82, -0.62);
    m.add3(box(0.58, 0.34, 0.02), "water", 0.1, 0.86, -0.585);
    m.add3(box(0.3, 0.22, 0.03), "accent", -0.7, 1.05, -0.87);
    m.add3(cylinder(0.2, 0.2, 0.3, 20), "accent", 0.15, 0.14, 0.1);
  },
};

export function buildLandmark(id: LandmarkId, materials: Materials): Landmark {
  const model: Landmark = new Model(materials);
  landmarkBuilders[id](model);
  model.name = id;
  return model.bake() as Landmark;
}
