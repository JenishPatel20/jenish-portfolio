import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProjectDemo } from "@/components/project-demo";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { projects } from "@/data/projects";

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = projects.find((p) => p.id === slug);
  if (!project) return {};
  return {
    title: project.title,
    description: project.description,
    alternates: { canonical: `/projects/${project.id}` },
    openGraph: {
      type: "article",
      url: `/projects/${project.id}`,
      title: `${project.title} | Jenish Patel`,
      description: project.description,
    },
    twitter: {
      card: "summary_large_image",
      title: `${project.title} | Jenish Patel`,
      description: project.description,
    },
  };
}

export default async function ProjectPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = projects.find((p) => p.id === slug);
  if (!project) notFound();

  const next = projects[(projects.indexOf(project) + 1) % projects.length];
  const sections = [
    ["The idea", project.overview ?? project.description],
    ["How it works", project.approach],
    ["Where it landed", project.results],
  ].filter((section): section is [string, string] => !!section[1]);

  return (
    <>
      <SiteHeader />
      <main className="case">
        <header>
          <div className="wrap">
            <div>
              <Link href="/projects" className="link">
                All projects
              </Link>
              <h1>{project.title}</h1>
              <p>{project.description}</p>
              {project.github && (
                <a href={project.github} className="btn">
                  View the code
                </a>
              )}
            </div>
            <Image src={`/art/${project.id}.webp`} alt="" width={640} height={560} priority sizes="(max-width: 760px) 80vw, 480px" />
          </div>
        </header>

        <div className="wrap body">
          <aside>
            <dl>
              <div>
                <dt>Year</dt>
                <dd>{project.year}</dd>
              </div>
              {project.collaboration && (
                <div>
                  <dt>Team</dt>
                  <dd>{project.collaboration}</dd>
                </div>
              )}
              <div>
                <dt>Built with</dt>
                <dd>{project.tags.join(", ")}</dd>
              </div>
              {project.repoNote && (
                <div>
                  <dt>Code</dt>
                  <dd>{project.repoNote}</dd>
                </div>
              )}
            </dl>
          </aside>

          <article>
            {project.highlight && <p className="highlight">{project.highlight}</p>}
            {sections.map(([heading, text]) => (
              <section key={heading}>
                <h2>{heading}</h2>
                <p>{text}</p>
              </section>
            ))}
            {project.architecture && (
              <section>
                <h2>The system</h2>
                <ol className="flow">
                  {project.architecture.map((step) => (
                    <li key={step.label}>
                      <strong>{step.label}</strong>
                      <span>{step.detail}</span>
                    </li>
                  ))}
                </ol>
              </section>
            )}
            {project.evidence && (
              <section>
                <h2>Evidence</h2>
                <ul className="evidence">
                  {project.evidence.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </section>
            )}
          </article>
        </div>

        <ProjectDemo id={project.id} />

        <Link href={`/projects/${next.id}`} className="next">
          <div className="wrap">
            <span>Next project</span>
            <strong>{next.title}</strong>
          </div>
        </Link>
      </main>
      <SiteFooter />
    </>
  );
}
