import type { StudioObjectId } from "@/world/studio";

export interface StudioItem {
  id: StudioObjectId;
  name: string;
  text: string;
  list?: [label: string, value: string][];
}

/** What each object on the studio desk says. An object without an entry stays on the desk as decoration. */
export const studioItems: StudioItem[] = [
  {
    id: "monitor",
    name: "Monitor",
    text: "I'm a computer science graduate who likes the whole path from a research idea to a working system. I've trained spiking neural networks on sensor data and run language models inside a browser tab.",
  },
  {
    id: "diploma",
    name: "Diploma",
    text: "M.S. in Computer Science, Rutgers University, December 2026, GPA 3.83. B.S. in Computer Science with a minor in Business Administration, Rutgers, May 2024, GPA 3.75. The small frame is my Agentic AI Certified Foundations Associate certificate.",
  },
  {
    id: "notebook",
    name: "Notebook",
    text: "Looking for new grad and early-career roles in software, backend, full-stack, AI/ML and applied AI, and in data engineering and data science. I can start from March 20, 2027, anywhere in the US.",
  },
  {
    id: "skills",
    name: "Toolbox",
    text: "What I build with.",
    list: [
      ["Languages", "Python, JavaScript, TypeScript, Java, C++, SQL, HTML/CSS"],
      ["AI and ML", "PyTorch, scikit-learn, XGBoost, SHAP, TensorFlow/Keras, WebGPU, WebLLM, Gemini API, Anthropic API"],
      ["Data", "pandas, NumPy, matplotlib, Jupyter"],
      ["Frontend", "React, Next.js, Tailwind CSS, Three.js, Expo"],
      ["Backend", "FastAPI, Node.js, Express, REST APIs, PostgreSQL, MySQL, SQLite, Firebase, S3, Docker, Git, Playwright"],
    ],
  },
  {
    id: "interests",
    name: "Interests",
    text: "Applied AI systems, model evaluation, backend engineering, and running models locally.",
  },
  {
    id: "sports",
    name: "Sports",
    text: "Badminton, cricket and pickleball.",
  },
  {
    id: "hobbies",
    name: "Travel",
    text: "I love to travel, and I'm happiest when the trip has some adventure in it.",
  },
];
