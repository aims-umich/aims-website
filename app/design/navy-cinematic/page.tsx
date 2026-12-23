import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import Header from "@/components/design/navy-cinematic/Header";
import Hero from "@/components/design/navy-cinematic/Hero";
import Poster from "@/components/design/navy-cinematic/Poster";
import ResearchFocus from "@/components/design/navy-cinematic/ResearchFocus";
import { about, affiliations, footer } from "@/components/design/navy-cinematic/content";

export default function NavyCinematicPage() {
  return (
    <>
      <Header />
      <main id="nc-main" tabIndex={-1}>
        <Hero poster={<Poster />} />

        <section className="nc-about" aria-labelledby="nc-about-title">
          <div className="nc-wrap nc-ledger">
            <p className="nc-label">{about.label}</p>
            <div>
              <h2 id="nc-about-title">{about.heading}</h2>
              <p className="nc-mission">{about.body}</p>
            </div>
          </div>
          <div className="nc-photo">
            <Image src="/group_photo.jpg" alt="Our research team" fill sizes="100vw" />
          </div>
        </section>

        <section className="nc-affiliations" aria-labelledby="nc-affiliations-title">
          <div className="nc-wrap nc-ledger">
            <h2 id="nc-affiliations-title">{affiliations.heading}</h2>
            <ul>
              {affiliations.marks.map((mark) => (
                <li key={mark.href}>
                  <a href={mark.href} target="_blank" rel="noopener noreferrer">
                    <Image
                      src={mark.src}
                      alt={mark.name}
                      width={mark.width}
                      height={mark.height}
                      sizes="(min-width: 1080px) 400px, 86vw"
                    />
                    <ArrowUpRight size={20} strokeWidth={1.5} aria-hidden />
                    <span className="sr-only">(opens in a new tab)</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <ResearchFocus />
      </main>

      <footer className="nc-footer">
        <div className="nc-wrap nc-footer-grid">
          <a className="nc-footer-mail" href={`mailto:${footer.email}`}>
            {footer.email}
          </a>
          <address>
            {footer.address.map((line) => (
              <span key={line}>{line}</span>
            ))}
          </address>
          <a className="nc-link" href={footer.github} target="_blank" rel="noopener noreferrer">
            GitHub
            <ArrowUpRight size={18} strokeWidth={1.75} aria-hidden />
            <span className="sr-only">(opens in a new tab)</span>
          </a>
          <p>Copyright © {new Date().getFullYear()} AIMS Lab at the University of Michigan</p>
        </div>
      </footer>
    </>
  );
}
