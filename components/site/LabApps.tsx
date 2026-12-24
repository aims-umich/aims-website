import { ArrowUpRight } from "lucide-react";
import { AppGlyph } from "./Glyphs";
import { labApps } from "./nav";

/** Studio and Dashboard, set apart from page links because they leave the site. */
export default function LabApps() {
  return (
    <ul className="site-apps" aria-label="Lab apps">
      {labApps.map((app) => (
        <li key={app.id}>
          <a href={app.href} target="_blank" rel="noopener noreferrer">
            <AppGlyph id={app.id} width={22} height={22} />
            <span className="site-app-text">
              <span className="site-app-name">{app.label}</span>
              <span className="site-app-detail">{app.detail}</span>
            </span>
            <ArrowUpRight size={16} strokeWidth={1.75} aria-hidden className="site-app-out" />
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </li>
      ))}
    </ul>
  );
}
