import { ContactForm } from "@/components/contact-form";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { MountainWorld } from "@/components/world/mountain-world";
import { ViewToggle } from "@/components/world/view-toggle";
import { experiences } from "@/data/experience";
import { site } from "@/data/site";

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main>
        <MountainWorld />

        <section id="experience" className="experience" data-outside>
          <div className="wrap">
            <h2>Experience</h2>
            {experiences.map(({ company, companyTagline, roles }) =>
              roles.map((role) => (
                <article key={company + role.title}>
                  <header>
                    <h3>{company}</h3>
                    <p>{companyTagline}</p>
                  </header>
                  <div>
                    <h4>{role.title}</h4>
                    <p className="when">
                      {role.startDate} to {role.endDate}, {role.location}
                    </p>
                    <ul>
                      {role.bullets.map((bullet) => (
                        <li key={bullet}>{bullet}</li>
                      ))}
                    </ul>
                  </div>
                </article>
              )),
            )}
          </div>
        </section>

        <section id="contact" className="contact" data-outside>
          <div className="wrap">
            <div>
              <h2>Say hello</h2>
              <p>
                I&apos;m looking for new grad and early-career roles in software, backend, full-stack, AI and data. I&apos;m in {site.location}, can work anywhere in the US, and can start from March 20, 2027.
              </p>
              <ul>
                <li>
                  <a href={`mailto:${site.email}`}>{site.email}</a>
                </li>
                <li>
                  <a href={site.linkedin}>LinkedIn</a>
                </li>
                <li>
                  <a href={site.github}>GitHub</a>
                </li>
                <li>
                  <a href={site.resume} target="_blank" rel="noopener">
                    Resume (PDF)
                  </a>
                </li>
              </ul>
            </div>
            <ContactForm />
          </div>
        </section>
      </main>
      <SiteFooter>
        <ViewToggle />
      </SiteFooter>
    </>
  );
}
