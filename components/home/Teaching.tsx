import Image from "next/image";
import { Section, TextLink } from "./ui";
import "./teaching.css";

const courses = [
  { code: "NERS 442", name: "Nuclear Power Reactors" },
  { code: "NERS 462", name: "Nuclear Reactor Safety" },
  { code: "NERS 590", name: "Applied ML for Nuclear Engineers" },
];

export default function Teaching() {
  return (
    <Section id="teaching" labelledBy="teaching-title" ground="deep" className="teaching">
      <div className="ui-wrap">
        <h2 id="teaching-title" className="ui-heading ui-heading-large">
          Teaching Philosophy
        </h2>
      </div>

      <div className="teaching-body">
        <figure className="teaching-photo">
          <div>
            <Image
              src="/teaching/1_Majdi-opening-figure.png"
              alt="Professor Radaideh teaching in front of a projected reactor image while a student raises a hand"
              width={1848}
              height={1006}
              sizes="(min-width: 1080px) 64vw, 100vw"
            />
          </div>
          <figcaption className="ui-label">Hands-on Learning</figcaption>
        </figure>

        <div className="teaching-words">
          <h3 className="ui-subheading">Integrated Theoretical-Computational Approach</h3>
          <p>
            Enrolling in one of Prof. Radaideh&apos;s courses, you&apos;ll quickly find yourself immersed in hands-on
            learning—often in front of a computer, writing code or troubleshooting reactor simulations.
          </p>
          <p>
            His teaching philosophy centers on an integrated theoretical-computational approach, where core
            theoretical concepts are immediately reinforced through practical application in a lab-based setting that
            extends throughout the semester.
          </p>
          <p>
            Students gain experience with nuclear reactor simulation tools, programming, machine learning algorithms,
            and high-performance computing systems—all while deepening their understanding of the underlying theory.
          </p>
        </div>
      </div>

      <div className="ui-wrap teaching-courses">
        <ul>
          {courses.map((course) => (
            <li key={course.code}>
              <h3 className="ui-title">{course.code}</h3>
              <p>{course.name}</p>
            </li>
          ))}
        </ul>
        <TextLink href="/teaching">Explore all courses</TextLink>
      </div>
    </Section>
  );
}
