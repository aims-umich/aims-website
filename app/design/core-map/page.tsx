import Image from "next/image";
import Link from "next/link";
import { DEPARTMENTS, GROUPS } from "@/components/design/core-map/content";
import { Header, Logo, OutArrow } from "@/components/design/core-map/Header";
import { HeroCore } from "@/components/design/core-map/HeroCore";
import { Lattice } from "@/components/design/core-map/Lattice";

export default function CoreMapPage() {
  return (
    <>
      <a className="cm-skip" href="#cm-main">
        Skip to content
      </a>
      <Header />
      <main id="cm-main">
        <section className="cm-hero" aria-labelledby="cm-title">
          <div className="cm-wrap">
            <div className="cm-title">
              <h1 id="cm-title">Welcome to the AIMS Lab!</h1>
              <p>Artificial Intelligence and Multiphysics Simulations</p>
            </div>
            <HeroCore>
              <div className="cm-actions" data-quiet>
                <Link className="cm-button cm-button-main" href="/research">
                  Explore the research
                </Link>
                <Link className="cm-button" href="/members">
                  Meet the members
                </Link>
              </div>
            </HeroCore>
          </div>
        </section>

        <section className="cm-about" aria-labelledby="cm-about">
          <div className="cm-wrap cm-grid">
            <p className="cm-label">ABOUT THE LAB</p>
            <h2 id="cm-about">
              The Intersection Of Artificial Intelligence and Nuclear Engineering.
            </h2>
            <div className="cm-photo cm-outline">
              <Image
                src="/group_photo.jpg"
                alt="Our research team"
                fill
                sizes="(min-width: 900px) 72vw, 100vw"
              />
            </div>
            <p className="cm-mission">
              We work at the intersection of nuclear engineering &amp; computer science to develop
              scalable and deployable algorithms for optimization, control, and safety performance
              in complex systems like nuclear power plants.
            </p>
          </div>
        </section>

        <section className="cm-affiliations" aria-labelledby="cm-affiliations">
          <div className="cm-wrap cm-grid">
            <h2 id="cm-affiliations">Proud To Be Affiliated With</h2>
            <div className="cm-marks">
              {DEPARTMENTS.map((d) => (
                <a
                  key={d.href}
                  href={d.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ flexGrow: d.width / d.height }}
                >
                  <Image src={d.src} alt={`${d.alt} (opens in a new tab)`} width={d.width} height={d.height} sizes="(min-width: 900px) 32vw, 90vw" />
                </a>
              ))}
            </div>
          </div>
        </section>

        <section className="cm-research" aria-labelledby="cm-research">
          <div className="cm-wrap">
            <div className="cm-grid cm-research-intro">
              <h2 id="cm-research">Research Focus</h2>
              <p>
                Our lab is split into three groups that have different research focuses and intersect
                heavily with each other. These groups are Reactors, Computing, and Controls. Our
                major accomplishments are showcased in the Software and Datasets portion of this
                website.
              </p>
            </div>
            <ul className="cm-groups">
              {GROUPS.map((g) => (
                <li key={g.id} className="cm-grid cm-group">
                  <Lattice id={g.id} />
                  <div className="cm-group-text">
                    <h3>
                      <Link href={g.href}>{g.title}</Link>
                    </h3>
                    <p>{g.line}</p>
                    <span className="cm-more" aria-hidden="true">
                      Learn more
                    </span>
                  </div>
                  <div className={`cm-figure cm-outline cm-figure-${g.id}`}>
                    <Image src={g.image} alt={g.alt} fill sizes="(min-width: 900px) 34vw, 100vw" />
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </main>

      <footer className="cm-footer">
        <div className="cm-wrap cm-grid">
          <Logo />
          <address>
            Mortimer E. Cooley, University of Michigan
            <br />
            2355 Bonisteel Blvd
            <br />
            Nuclear Engineering &amp; Radiological Sciences
            <br />
            Ann Arbor, MI 48109-2104, USA
          </address>
          <ul>
            <li>
              <a href="mailto:radaideh@umich.edu">radaideh@umich.edu</a>
            </li>
            <li>
              <a href="https://github.com/aims-umich" target="_blank" rel="noopener noreferrer">
                GitHub
                <OutArrow />
              </a>
            </li>
          </ul>
          <p>
            Copyright &copy; {new Date().getFullYear()} AIMS Lab at the University of Michigan
          </p>
        </div>
      </footer>
    </>
  );
}
