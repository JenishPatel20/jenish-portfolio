import { site } from "@/data/site";

export function SiteFooter({ children }: { children?: React.ReactNode }) {
  return (
    <footer className="site-footer" data-outside>
      <div className="wrap">
        <span>© 2027 {site.name}</span>
        {children}
        <span>Modeled in code with Three.js and Next.js</span>
      </div>
    </footer>
  );
}
