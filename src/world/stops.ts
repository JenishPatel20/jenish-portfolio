import type { LandmarkId } from "./landmarks";

export interface Stop {
  /** Also the section's id on the page. */
  id: string;
  name: string;
  target: [number, number, number];
  distance: number;
  /** Camera angle round the mountain and above the horizon, in radians. */
  azimuth: number;
  elevation: number;
  /** Side of the screen the text sits on; the view shifts the other way. */
  card: "left" | "right";
  labels: LandmarkId[];
}

/** The climb, from the foot of the mountain to the top. */
export const stops: Stop[] = [
  { id: "top", name: "Start", target: [0, 2.4, 0], distance: 60, azimuth: 0.3, elevation: 0.3, card: "left", labels: [] },
  { id: "foothills", name: "Foothills", target: [-5.6, 1, 6.6], distance: 29, azimuth: -0.1, elevation: 0.36, card: "right", labels: ["chess-engine", "android-photo-manager"] },
  { id: "stadium", name: "Stadium", target: [7.4, 0.9, 7.4], distance: 27, azimuth: 0.16, elevation: 0.42, card: "left", labels: ["evacuation-simulator", "ai-localization"] },
  { id: "first-terrace", name: "First terrace", target: [-2.2, 3.4, 5.6], distance: 24, azimuth: 0.04, elevation: 0.27, card: "right", labels: ["auction-master", "edge-ai-benchmark"] },
  { id: "studio", name: "Studio", target: [6.8, 3, 4.1], distance: 15, azimuth: -0.12, elevation: 0.24, card: "left", labels: ["studio"] },
  { id: "greenlit", name: "Greenlit", target: [4.4, 5.7, 1], distance: 17.5, azimuth: -0.1, elevation: 0.2, card: "left", labels: ["greenlit"] },
  { id: "signal-ridge", name: "Signal ridge", target: [-6.4, 6.6, 0.9], distance: 26, azimuth: 0.1, elevation: 0.17, card: "right", labels: ["industrial-anomaly-detection", "customer-churn"] },
  { id: "rutgers", name: "Rutgers", target: [2.5, 7.4, -1.7], distance: 17.5, azimuth: 0.06, elevation: 0.17, card: "left", labels: ["rutgers"] },
  { id: "lighthouse", name: "Summit", target: [0.3, 9, -6], distance: 21, azimuth: 0.35, elevation: 0.15, card: "right", labels: ["lighthouse"] },
];
