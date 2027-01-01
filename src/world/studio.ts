import { BoxGeometry, CapsuleGeometry, ConeGeometry, CylinderGeometry, SphereGeometry, TorusGeometry } from "three";
import { ball, box, cylinder, Model, rod, type Materials } from "./kit";
import type { Swatch } from "./palette";

export type StudioObjectId = "monitor" | "diploma" | "notebook" | "hobbies" | "sports" | "interests" | "skills";

/** The desk inside the studio: a second, smaller world. */
export function buildStudio(materials: Materials) {
  const desk = new Model(materials);
  desk.add3(new BoxGeometry(10.4, 0.4, 5), "wood", 0, -0.2, 0.2);
  desk.add3(box(10.4, 5, 0.25), "wallWarm", 0, 0, -2.4);
  desk.add3(box(10.4, 0.12, 0.4), "wood", 0, 4.95, -2.4);
  for (const x of [-4.7, 4.7])
    for (const z of [-1.8, 2.2]) desk.add3(cylinder(0.14, 0.09, 3.4, 16), "dark", x, -3.8, z);

  const objects = {} as Record<StudioObjectId, Model>;
  const place = (id: StudioObjectId, x: number, y: number, z: number, turn: number, build: (m: Model) => void) => {
    const m = desk.child(x, y, z);
    m.rotation.y = turn;
    m.name = id;
    build(m);
    objects[id] = m;
  };

  place("monitor", 0, 0, -1.1, 0, (m) => {
    m.add3(box(1.5, 0.1, 0.8), "dark");
    m.add3(box(0.25, 0.8, 0.15), "dark", 0, 0, -0.1);
    m.add3(box(3.5, 2.1, 0.18), "dark", 0, 0.7);
    m.add3(box(3.25, 1.85, 0.03), "glass", 0, 0.82, 0.09);
    const code: [number, Swatch][] = [[1.5, "accent"], [2.2, "wall"], [1.1, "water"], [1.9, "wall"], [0.8, "path"], [1.6, "water"]];
    code.forEach(([w, swatch], i) =>
      m.add3(box(w, 0.11, 0.02), swatch, -1.35 + w / 2 + (i % 3) * 0.2, 2.35 - i * 0.25, 0.12),
    );
    m.add3(box(1.9, 0.08, 0.6), "wall", 0, 0, 1.15);
    for (let i = 0; i < 30; i++)
      m.add3(box(0.13, 0.04, 0.11), "dark", -0.8 + (i % 10) * 0.178, 0.08, 0.98 + Math.floor(i / 10) * 0.17);
  });

  place("diploma", -3.3, 2.6, -2.24, 0, (m) => {
    m.add3(box(2.2, 1.6, 0.1), "dark");
    m.add3(box(1.95, 1.35, 0.04), "cloud", 0, 0.125, 0.05);
    m.add3(box(1, 0.12, 0.02), "dark", 0, 1.1, 0.08);
    for (const [y, w] of [[0.85, 1.4], [0.7, 1.2], [0.55, 1.3]]) m.add3(box(w, 0.045, 0.02), "sand", 0, y, 0.08);
    m.add3(rod(0.16, 0.16, 0.05), "accent", 0.6, 0.38, 0.11);
    // the certificate
    m.add3(box(1, 0.75, 0.1), "dark", 0.5, -0.95);
    m.add3(box(0.84, 0.59, 0.04), "cloud", 0.5, -0.87, 0.05);
    m.add3(box(0.5, 0.07, 0.02), "water", 0.5, -0.5, 0.08);
    m.add3(box(0.6, 0.04, 0.02), "sand", 0.5, -0.65, 0.08);
  });

  place("notebook", 0.3, 0, 1.55, 0.12, (m) => {
    m.add3(box(2.3, 0.08, 1.5), "dark");
    for (const side of [-1, 1]) {
      m.add3(box(1.08, 0.07, 1.38), "cloud", side * 0.55, 0.07, 0, [0, 0, side * 0.05]);
      for (let i = 0; i < 5; i++)
        m.add3(box(0.75 - 0.1 * (i % 2), 0.02, 0.045), i || side > 0 ? "sand" : "accent", side * 0.55, 0.16, -0.45 + i * 0.2);
    }
    m.add3(cylinder(0.045, 0.045, 1.2, 10), "accent", 1.5, 0.05, 0.1, [Math.PI / 2, 0, 0.5]);
  });

  // a globe with a pin in the next place to go
  place("hobbies", 2.9, 0, -1, -0.3, (m) => {
    m.add3(cylinder(0.45, 0.5, 0.1), "dark");
    m.add3(cylinder(0.06, 0.06, 0.35, 12), "dark", 0, 0.1);
    m.add3(new TorusGeometry(0.88, 0.05, 10, 40, Math.PI), "dark", 0, 1.28, 0, [0, 0, -Math.PI / 2 - 0.4]);
    m.add3(ball(0.8), "water", 0, 1.28);
    const land: [number, number, number][] = [[-0.5, 0.45, 0.42], [-0.25, -0.35, 0.3], [0.45, 0.25, 0.44], [0.75, -0.3, 0.26], [1.5, 0.4, 0.4], [-1.5, 0.1, 0.4], [3, 0.2, 0.45]];
    for (const [a, b, r] of land)
      m.add3(new SphereGeometry(0.815, 18, 8, 0, Math.PI * 2, 0, r).rotateX(Math.PI / 2 - b).rotateY(a), "hill", 0, 1.28);
    m.add3(cylinder(0.02, 0.02, 0.3, 8), "dark", 0.3, 1.9, 0.5, [0.6, 0, -0.35]);
    m.add3(ball(0.1), "accent", 0.4, 2.18, 0.67);
  });

  // cricket bat, badminton racket and pickleball paddle in a crate
  place("sports", -3.7, 0, 0.7, 0.25, (m) => {
    m.add3(box(1.5, 0.7, 0.8), "water");
    m.add3(box(1.56, 0.1, 0.86), "dark", 0, 0.62);
    const bat = m.child(-0.42, 0.3, 0);
    bat.rotation.z = 0.16;
    bat.add3(box(0.34, 1.4, 0.14), "path", 0, 0.1);
    bat.add3(cylinder(0.07, 0.07, 0.6, 12), "accent", 0, 1.5);
    const racket = m.child(0.1, 0.3, -0.1);
    racket.rotation.z = -0.06;
    racket.add3(cylinder(0.045, 0.06, 1.3, 12), "dark");
    racket.add3(new TorusGeometry(0.4, 0.045, 10, 40).scale(1, 1.2, 1), "accent", 0, 1.76);
    for (let i = -2; i <= 2; i++) {
      racket.add3(box(0.018, 0.86 - Math.abs(i) * 0.1, 0.018), "wall", i * 0.13, 1.33 + Math.abs(i) * 0.05);
      racket.add3(box(0.74 - Math.abs(i) * 0.08, 0.018, 0.018), "wall", 0, 1.76 + i * 0.16);
    }
    const paddle = m.child(0.5, 0.3, 0.1);
    paddle.rotation.z = -0.24;
    paddle.add3(cylinder(0.065, 0.065, 0.6, 12), "dark");
    paddle.add3(box(0.56, 0.62, 0.1), "tree", 0, 0.55);
    paddle.add3(rod(0.28, 0.28, 0.1), "tree", 0, 1.17);
    m.add3(ball(0.17), "accent", -0.35, 0.17, 0.75);
    m.add3(ball(0.19), "wallWarm", 0.3, 0.19, 0.72);
  });

  place("skills", -1.75, 0, 1.6, 0.15, (m) => {
    m.add3(box(1.4, 0.5, 0.75), "accent");
    m.add3(box(1.46, 0.1, 0.81), "dark", 0, 0.46);
    for (const x of [-0.62, 0.62]) m.add3(box(0.08, 0.55, 0.12), "dark", x, 0.5);
    m.add3(new CylinderGeometry(0.055, 0.055, 1.32, 14).rotateZ(Math.PI / 2), "path", 0, 1);
    m.add3(box(0.3, 0.14, 0.05), "wallWarm", 0, 0.25, 0.37);
    m.add3(cylinder(0.05, 0.05, 0.45, 10), "wallWarm", -0.32, 0.5, 0.18, [0.2, 0, 0.2]);
    m.add3(cylinder(0.05, 0.05, 0.5, 10), "water", 0.1, 0.5, 0.2, [0.1, 0, -0.15]);
    m.add3(cylinder(0.05, 0.05, 0.4, 10), "tree", 0.36, 0.5, 0.15, [0.15, 0, 0.1]);
  });

  place("interests", 3.7, 0, 1.1, -0.25, (m) => {
    const books: [Swatch, number][] = [["water", 1.9], ["path", 1.7], ["tree", 1.8], ["accent", 1.5]];
    books.forEach(([swatch, w], i) => {
      const turn: [number, number, number] = [0, i % 2 ? -0.12 : 0.1, 0];
      m.add3(box(w, 0.28, 1.2), swatch, 0, i * 0.3, 0, turn);
      m.add3(box(w - 0.1, 0.2, 1.24), "cloud", 0.05, i * 0.3 + 0.04, 0, turn);
    });
  });

  const plant = desk.child(-2.3, 0, -1.5);
  plant.add3(cylinder(0.38, 0.28, 0.55), "path");
  for (let i = 0; i < 7; i++) {
    const a = i * 0.9;
    plant.add3(new CapsuleGeometry(0.1, 0.7, 4, 10), "tree", Math.cos(a) * 0.24, 0.95 + (i % 3) * 0.12, Math.sin(a) * 0.24, [
      Math.sin(a) * 0.45,
      0,
      -Math.cos(a) * 0.45,
    ]);
  }
  const lamp = desk.child(4.4, 0, -1.6);
  lamp.add3(cylinder(0.4, 0.45, 0.1), "dark");
  lamp.add3(cylinder(0.05, 0.05, 3, 10), "dark", 0, 0.1);
  lamp.add3(new ConeGeometry(0.6, 0.7, 32), "accent", -0.45, 3.1, 0.2, [0, 0, -0.4]);

  desk.bake();
  return { desk, objects, popIn: [...Object.values(objects), plant, lamp] };
}
