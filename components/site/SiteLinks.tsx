import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Ledger, Section } from "@/components/ui/primitives";
import { navLinks } from "./nav";

/** The main sections as large rows, for pages that are a dead end otherwise. */
export default function SiteLinks() {
  return (
    <Section labelledBy="site-links-title" pad>
      <Ledger
        name={
          <h2 id="site-links-title" className="ui-title">
            Main pages
          </h2>
        }
      >
        <ul className="ui-rows">
          {navLinks
            .filter((link) => link.href !== "/")
            .map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="ui-row-link">
                  <span className="ui-row-title">{link.label}</span>
                  <ArrowRight size={20} strokeWidth={1.75} aria-hidden />
                </Link>
              </li>
            ))}
        </ul>
      </Ledger>
    </Section>
  );
}
