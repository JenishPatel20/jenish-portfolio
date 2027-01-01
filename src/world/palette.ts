/** Every colour in the 3D scenes. Change a value here and both worlds follow. */
export const palette = {
  rock: "#4b3a5e",
  rockMid: "#75608c",
  rockLight: "#a58fb5",
  sand: "#d4c3d6",
  grass: "#7ab648",
  hill: "#9acb5b",
  path: "#fff0c4",
  wall: "#ffffff",
  wallWarm: "#ffd94a",
  accent: "#e2392f",
  dark: "#10243f",
  glass: "#2d5f9a",
  water: "#3f8fe0",
  tree: "#2e7d46",
  cloud: "#ffffff",
  wood: "#e0a45e",
} as const;

export type Swatch = keyof typeof palette;
