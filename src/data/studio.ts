import type { StudioObjectId } from "@/world/studio";

export interface StudioItem {
  id: StudioObjectId;
  name: string;
  text: string;
}

/**
 * What each object on the studio desk says. An object without an entry stays on
 * the desk as decoration. Still to come from JP: "hobbies" and "sports".
 */
export const studioItems: StudioItem[] = [
  {
    id: "monitor",
    name: "Monitor",
    text: "I'm a computer science graduate who likes the whole path from a research idea to a working system. I've trained spiking neural networks on sensor data and run language models inside a browser tab.",
  },
  {
    id: "diploma",
    name: "Diploma",
    text: "M.S. in Computer Science, Rutgers University, December 2026. B.S. in Computer Science with a minor in Business Administration, Rutgers, May 2024.",
  },
  {
    id: "notebook",
    name: "Notebook",
    text: "Looking for new grad and early-career roles in software, backend, full-stack, AI/ML and applied AI, and in data engineering and data science.",
  },
  {
    id: "interests",
    name: "Interests",
    text: "Applied AI systems, model evaluation, backend engineering, and running models locally.",
  },
];
