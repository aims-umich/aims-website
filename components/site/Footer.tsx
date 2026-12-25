import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { MemberSignIn } from "./Account";
import LabApps from "./LabApps";
import Logo from "./Logo";
import { contact, navLinks } from "./nav";

const NewTab = () => <span className="sr-only"> (opens in a new tab)</span>;

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="site-footer-main">
        <Link href="/" className="site-footer-logo">
          <Logo cut="lockup" alt="AIMS Lab home" />
        </Link>

        <div className="site-footer-facts">
          <section className="site-footer-connect">
            <h2>Stay Connected</h2>
            <a className="site-footer-mail" href={`mailto:${contact.email}`}>
              {contact.email}
            </a>
            <a className="site-footer-link" href={contact.github} target="_blank" rel="noopener noreferrer">
              GitHub
              <ArrowUpRight size={17} strokeWidth={1.75} aria-hidden />
              <NewTab />
            </a>
          </section>

          <section>
            <h2>Mailing Address</h2>
            <address>
              {contact.address.map((line) => (
                <span key={line}>{line}</span>
              ))}
            </address>
          </section>

          <section>
            <h2>Affiliations</h2>
            {contact.affiliations.map((item) => (
              <p key={item.href}>
                {item.lead}{" "}
                <a href={item.href} target="_blank" rel="noopener noreferrer">
                  {item.name}
                  <NewTab />
                </a>
              </p>
            ))}
          </section>
        </div>
      </div>

      <div className="site-footer-bar">
        <nav aria-label="Footer">
          <ul>
            {navLinks.map((link) => (
              <li key={link.href}>
                <Link href={link.href}>{link.label}</Link>
              </li>
            ))}
          </ul>
        </nav>
        <LabApps />
      </div>

      <div className="site-footer-copyright">
        <p>Copyright © {new Date().getFullYear()} AIMS Lab at the University of Michigan</p>
        <MemberSignIn />
      </div>
    </footer>
  );
}
