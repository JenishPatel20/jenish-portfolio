import { BoxGeometry, CapsuleGeometry, ConeGeometry, CylinderGeometry, TorusGeometry } from "three";
import { ball, box, cylinder, Model, rod, type Materials } from "./kit";
import type { Swatch } from "./palette";

export type StudioObjectId = "monitor" | "diploma" | "notebook" | "hobbies" | "sports" | "interests";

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

  place("hobbies", 2.9, 0, -1, -0.3, (m) => {
    m.add3(cylinder(0.5, 0.5, 0.1), "dark");
    m.add3(cylinder(0.06, 0.06, 1.7, 12), "dark", 0, 0.1);
    m.add3(new TorusGeometry(0.62, 0.08, 12, 40, Math.PI), "accent", 0, 1.2);
    for (const side of [-1, 1]) {
      m.add3(new CylinderGeometry(0.34, 0.34, 0.24, 28).rotateZ(Math.PI / 2), "dark", side * 0.62, 1.1);
      m.add3(new CylinderGeometry(0.27, 0.3, 0.16, 28).rotateZ(Math.PI / 2), "path", side * 0.45, 1.1);
    }
  });

  place("sports", -3.5, 0, 0.9, 0, (m) => {
    m.add3(cylinder(0.5, 0.6, 0.16), "dark");
    m.add3(ball(0.85), "wall", 0, 0.95);
    for (const turn of [[0, 0, 0], [Math.PI / 2, 0, 0], [0, Math.PI / 2, 0]] as [number, number, number][])
      m.add3(new TorusGeometry(0.845, 0.03, 8, 60), "dark", 0, 0.95, 0, turn);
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
