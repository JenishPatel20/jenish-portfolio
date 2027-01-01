export interface ExperienceRole {
  title: string;
  type: "full-time" | "part-time" | "co-op" | "internship" | "fellowship";
  location: string;
  startDate: string;
  endDate: string;
  bullets: string[];
  tags: string[];
}

export interface Experience {
  company: string;
  companyTagline: string;
  roles: ExperienceRole[];
}

export const experiences: Experience[] = [
  {
    company: "Greenlit",
    companyTagline: "AI-powered entertainment investment platform",
    roles: [
      {
        title: "AI/ML Engineer Intern",
        type: "internship",
        location: "Remote",
        startDate: "Jan 2026",
        endDate: "Jul 2026",
        bullets: [
          "Built the data pipeline behind 40K+ films. It scrapes Bollywood Hungama and BookMyShow with Python, BeautifulSoup and the Gemini API, then cleans, matches and deduplicates film, cast and genre data from TMDB, BookMyShow, YouTube and other sources.",
          "Built a market analysis service with 20+ FastAPI endpoints on PostgreSQL. It helps creators evaluate a planned film or series using genre trends, comparable titles, cast performance and audience sentiment.",
          "Built a Gemini workflow that reads a script idea, pulls out its themes, scores its originality, predicts how audiences will react and writes a short investment brief.",
          "Designed genre health scores from 0 to 100, using TMDB data, ratings and sentiment from YouTube comments and transcripts, and a JavaScript dashboard with 8+ charts to show them.",
          "Built an early mobile version with Expo, with working iOS and Android screens.",
        ],
        tags: ["Python", "FastAPI", "PostgreSQL", "Gemini API", "TMDB API", "BeautifulSoup", "pandas", "JavaScript", "Chart.js", "S3", "Expo"],
      },
    ],
  },
  {
    company: "Rutgers University",
    companyTagline: "State University of New Jersey",
    roles: [
      {
        title: "Building Operations Manager",
        type: "part-time",
        location: "New Brunswick, NJ",
        startDate: "Sep 2021",
        endDate: "May 2024",
        bullets: [
          "Coordinated daily building operations: assigning tasks, prioritizing urgent requests, and helping staff complete facility and event-support responsibilities efficiently.",
          "Supported campus event operations including room setups, building access, and customer service for students, staff, and university guests.",
          "Guided student staff during shifts, improving communication, task handoffs, and consistency across daily operations.",
          "Used Microsoft Teams and internal workflows to organize updates and coordinate responsibilities across staff and departments.",
        ],
        tags: ["Operations Management", "Staff Coordination", "Event Operations", "Microsoft Teams"],
      },
    ],
  },
  {
    company: "Blueprint",
    companyTagline: "Student-run product management fellowship at Rutgers",
    roles: [
      {
        title: "Product Management Fellow",
        type: "fellowship",
        location: "New Brunswick, NJ",
        startDate: "Jan 2023",
        endDate: "Apr 2023",
        bullets: [
          "Collaborated with a student product team to define user needs, clarify feature requirements, and support roadmap planning for a product-focused project.",
          "Created user stories, prioritized features, and translated research findings into actionable product requirements for engineering and design discussions.",
          "Conducted market and competitor research to identify product opportunities, risks, and feature differentiation strategies.",
          "Supported stakeholder communication through product documentation, planning discussions, and final presentation materials.",
        ],
        tags: ["Product Management", "User Research", "Roadmap Planning", "Market Research", "Stakeholder Communication"],
      },
    ],
  },
];
