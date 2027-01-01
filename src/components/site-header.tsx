import Link from "next/link";
import { site } from "@/data/site";

export function SiteHeader() {
  return (
    <header className="site-header" data-outside>
      <div className="wrap">
        <Link href="/" className="mark" aria-label="Jenish Patel, home">
          JP
        </Link>
        <nav aria-label="Main">
          <Link href="/projects">Work</Link>
          <Link href="/#studio">About</Link>
          <Link href="/#contact">Contact</Link>
          <a href={site.resume} target="_blank" rel="noopener" className="btn">
            Resume
          </a>
        </nav>
      </div>
    </header>
  );
}
