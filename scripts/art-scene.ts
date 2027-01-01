import {
  Box3,
  DirectionalLight,
  HemisphereLight,
  PCFShadowMap,
  PerspectiveCamera,
  Scene,
  Vector3,
  WebGLRenderer,
  type Object3D,
} from "three";
import { createMaterials } from "../src/world/kit";
import { buildLandmark } from "../src/world/landmarks";
import { buildMountain, places, pointOnLeg } from "../src/world/mountain";
import type { LandmarkId } from "../src/world/landmarks";

declare global {
  interface Window {
    art: (name: string) => string;
    artNames: () => string[];
  }
}

function shoot(model: Object3D, width: number, height: number, distance: number | null, target: Vector3 | null, [az, el]: number[], type = "image/webp") {
  const renderer = new WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true });
  renderer.setSize(width, height);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  const scene = new Scene();
  const sun = new DirectionalLight("#fff1d6", 2.7);
  sun.position.set(-11, 22, 14);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  const reach = distance ? 18 : 3;
  Object.assign(sun.shadow.camera, { left: -reach, right: reach, top: reach, bottom: -reach, far: 60 });
  sun.shadow.normalBias = distance ? 0.08 : 0.02;
  scene.add(sun, new HemisphereLight("#ffffff", "#b9c4d6", 1.35), model);
  const camera = new PerspectiveCamera(28, width / height, 0.1, 200);
  const box = new Box3().setFromObject(model);
  const centre = target ?? box.getCenter(new Vector3());
  const d = distance ?? box.getSize(new Vector3()).length() * 2.15;
  camera.position.set(
    centre.x + Math.sin(az) * Math.cos(el) * d,
    centre.y + Math.sin(el) * d,
    centre.z + Math.cos(az) * Math.cos(el) * d,
  );
  camera.lookAt(centre);
  renderer.render(scene, camera);
  return { url: renderer.domElement.toDataURL(type, 0.86), canvas: renderer.domElement };
}

const ids = Object.keys(places) as LandmarkId[];
const angle: Partial<Record<LandmarkId, number[]>> = {
  "chess-engine": [0.5, 0.6],
  "ai-localization": [0.35, 0.75],
};

window.artNames = () => [...ids, "mountain", "opengraph-image"];
window.art = (name) => {
  const materials = createMaterials();
  if (ids.includes(name as LandmarkId))
    return shoot(buildLandmark(name as LandmarkId, materials), 800, 700, null, null, angle[name as LandmarkId] ?? [0.42, 0.28]).url;
  const { group, hiker } = buildMountain(materials);
  pointOnLeg(0, hiker.position);
  if (name === "mountain") return shoot(group, 1600, 1200, 62, new Vector3(0, 2.4, 0), [0.3, 0.3]).url;

  const { canvas } = shoot(group, 1200, 1000, 62, new Vector3(0, 2.4, 0), [0.3, 0.3]);
  const card = document.createElement("canvas");
  card.width = 1200;
  card.height = 630;
  const ctx = card.getContext("2d")!;
  const sky = ctx.createLinearGradient(0, 0, 0, 630);
  sky.addColorStop(0.3, "#8ecbf0");
  sky.addColorStop(1, "#d3ecf8");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 1200, 630);
  ctx.drawImage(canvas, 400, -60, 860, 717);
  ctx.fillStyle = "#10243f";
  ctx.font = "900 230px Anybody, Impact, sans-serif";
  ctx.fontStretch = "ultra-condensed";
  ctx.fillText("Jenish", 56, 240);
  ctx.fillText("Patel", 56, 430);
  ctx.font = "600 31px Figtree, sans-serif";
  ctx.fillText("Software, data and AI engineer", 60, 560);
  return card.toDataURL("image/png");
};
