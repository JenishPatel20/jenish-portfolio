import { site } from "@/data/site";

export function StructuredData() {
  const data = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: site.name,
    url: site.url,
    sameAs: [site.github, site.linkedin],
    alumniOf: { "@type": "CollegeOrUniversity", name: "Rutgers University" },
    knowsAbout: [
      "Software Engineering",
      "Backend Engineering",
      "Applied AI",
      "Machine Learning",
      "Data Engineering",
      "FastAPI",
      "PyTorch",
      "PostgreSQL",
      "WebGPU",
    ],
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }} />;
}
