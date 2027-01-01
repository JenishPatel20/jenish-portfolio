import { Download } from "lucide-react";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { site } from "@/data/site";

export const metadata = { title: "Resume", alternates: { canonical: "/resume" } };

export default function ResumePage() {
  return (
    <>
      <SiteHeader />
      <main className="resume">
        <div className="wrap">
          <div>
            <h1>Resume</h1>
            <a href={site.resume} download="Jenish-Patel-Resume.pdf" className="btn">
              <Download size={18} aria-hidden="true" />
              Download PDF
            </a>
          </div>
          <object data={site.resume} type="application/pdf" aria-label="Resume of Jenish Patel">
            <p>
              Your browser can&apos;t show the PDF here. <a href={site.resume} className="link">Open the resume</a>
            </p>
          </object>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
