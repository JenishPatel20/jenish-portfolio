import Image from "next/image";
import Link from "next/link";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { projects } from "@/data/projects";

export const metadata = {
  title: "Projects",
  description: "Projects by Jenish Patel in AI and machine learning, full-stack, systems and mobile.",
  alternates: { canonical: "/projects" },
};

const ordered = [...projects].sort((a, b) => Number(b.featured ?? false) - Number(a.featured ?? false) || b.year - a.year);

export default function ProjectsPage() {
  return (
    <>
      <SiteHeader />
      <main className="projects">
        <div className="wrap">
          <h1>Projects</h1>
          <ol>
            {ordered.map((project, i) => (
              <li key={project.id} data-featured={project.featured}>
                <Link href={`/projects/${project.id}`}>
                  <Image src={`/art/${project.id}.webp`} alt="" width={640} height={560} priority={i < 2} sizes="(max-width: 760px) 90vw, 560px" />
                  <div>
                    <h2>{project.title}</h2>
                    <p>{project.short}</p>
                    <p className="tags">{project.tags.slice(0, 4).join(", ")}</p>
                  </div>
                </Link>
              </li>
            ))}
          </ol>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
