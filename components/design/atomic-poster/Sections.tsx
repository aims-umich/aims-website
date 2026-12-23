import Image from "next/image"
import Link from "next/link"
import GroupGlyph from "./GroupGlyph"
import PressFilters, { exposures } from "./PressFilters"
import ReactorStage from "./ReactorStage"
import { groups } from "./groups"

export function Hero() {
  return (
    <section className="ap-hero" aria-labelledby="ap-title">
      <h1 id="ap-title">
        <span className="ap-welcome">Welcome to the</span>{" "}
        <span className="ap-aims">AIMS Lab!</span>
      </h1>
      <ReactorStage />
      <p className="ap-name">Artificial Intelligence and Multiphysics Simulations</p>
      <div className="ap-actions">
        <Link href="/research">Research</Link>
        <Link href="/members">Members</Link>
      </div>
    </section>
  )
}

export function About() {
  return (
    <section className="ap-about" aria-labelledby="ap-about-title">
      <p className="ap-about-label">ABOUT THE LAB</p>
      <h2 id="ap-about-title">The Intersection Of Artificial Intelligence and Nuclear Engineering.</h2>
      <p className="ap-about-text">
        We work at the intersection of nuclear engineering &amp; computer science to develop scalable and deployable
        algorithms for optimization, control, and safety performance in complex systems like nuclear power plants.
      </p>
      <div className="ap-about-photo">
        <Image src="/group_photo.jpg" alt="Our research team" fill sizes="(min-width: 1024px) 67vw, 100vw" />
      </div>
    </section>
  )
}

const departments = [
  {
    href: "https://ners.engin.umich.edu/",
    src: "/homepage/departments/ners-icon.png",
    alt: "Nuclear Engineering & Radiological Sciences, University of Michigan",
    width: 2576,
    height: 425,
  },
  {
    href: "https://cse.engin.umich.edu/",
    src: "/homepage/departments/cse-icon.png",
    alt: "Computer Science & Engineering, University of Michigan",
    width: 1640,
    height: 326,
  },
]

export function Affiliations() {
  return (
    <section className="ap-affiliations" aria-labelledby="ap-affiliations-title">
      <h2 id="ap-affiliations-title">Proud To Be Affiliated With</h2>
      {departments.map((d) => (
        <a key={d.href} href={d.href} target="_blank" rel="noopener noreferrer">
          <Image src={d.src} alt={d.alt} width={d.width} height={d.height} sizes="(min-width: 1024px) 28vw, 84vw" />
          <span className="sr-only">(opens in a new tab)</span>
        </a>
      ))}
    </section>
  )
}

export function ResearchFocus() {
  return (
    <section className="ap-research" aria-labelledby="ap-research-title">
      <PressFilters />
      <h2 id="ap-research-title">Research Focus</h2>
      <p className="ap-research-text">
        Our lab is split into three groups that have different research focuses and intersect heavily with each other.
        These groups are Reactors, Computing, and Controls. Our major accomplishments are showcased in the Software and
        Datasets portion of this website.
      </p>
      <ul className="ap-index">
        {groups.map((group) => (
          <li key={group.id} data-group={group.id}>
            <div className="ap-plate">
              <Image
                src={group.image}
                alt={group.alt}
                fill
                sizes="(min-width: 1024px) 34vw, 100vw"
                style={exposures[group.id] && { filter: `url(#ap-press-${group.id})` }}
              />
            </div>
            <div className="ap-tile"><GroupGlyph id={group.id} /></div>
            <div className="ap-entry">
              <h3>{group.title}</h3>
              <p>{group.line}</p>
            </div>
            <Link href={group.href} className="ap-more">
              Learn more<span className="sr-only"> about {group.title}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}

export function ClosingStrip() {
  return (
    <footer className="ap-closing">
      <ul>
        <li><a href="mailto:radaideh@umich.edu">radaideh@umich.edu</a></li>
        <li>
          <a href="https://github.com/aims-umich" target="_blank" rel="noopener noreferrer">
            GitHub<span className="sr-only"> (opens in a new tab)</span>
          </a>
        </li>
      </ul>
      <address>
        Mortimer E. Cooley, University of Michigan<br />
        2355 Bonisteel Blvd<br />
        Nuclear Engineering &amp; Radiological Sciences<br />
        Ann Arbor, MI 48109-2104, USA
      </address>
      <p>Copyright &copy; {new Date().getFullYear()} AIMS Lab at the University of Michigan</p>
    </footer>
  )
}
