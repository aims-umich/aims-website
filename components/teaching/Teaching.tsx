import Image from "next/image";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import JumpLink from "@/components/ui/JumpLink";
import PageHead from "@/components/ui/PageHead";
import { Tags } from "@/components/ui/parts";
import { Frame, Page, Plate, Section, SectionHead } from "@/components/ui/primitives";
import { Prose, PullQuote } from "@/components/ui/Prose";
import classroom from "./1_Majdi-opening-figure.webp";
import approach from "./2_integrated_teaching_style.webp";
import { type Course, courses } from "./content";
import "./teaching.css";

export default function Teaching() {
  return (
    <Page>
      <PageHead
        title="Teaching"
        intro="An integrated theoretical-computational approach to nuclear engineering education"
        visual={
          <Frame>
            <Image
              src={classroom}
              alt="Professor Radaideh teaching in front of a projected reactor image while a student raises a hand"
              preload
              sizes="(min-width: 900px) 48vw, 92vw"
            />
          </Frame>
        }
      />

      <Section labelledBy="courses-title" pad>
        <SectionHead
          heading={
            <h2 id="courses-title" className="ui-heading">
              Course Offerings
            </h2>
          }
        >
          <p className="ui-body">
            Explore our specialized courses taught by Prof. Radaideh that combine theoretical
            foundations with practical computational skills.
          </p>
        </SectionHead>

        <div className="ui-wrap">
          <ul className="life-compare">
            {courses.map((course) => (
              <Glance key={course.id} course={course} />
            ))}
          </ul>
        </div>

        {courses.map((course) => (
          <InFull key={course.id} course={course} />
        ))}
      </Section>

      <Section labelledBy="approach-title" ground="deep" pad>
        <SectionHead
          heading={
            <h2 id="approach-title" className="ui-heading">
              Integrated Teaching Approach
            </h2>
          }
        >
          <PullQuote>
            The 50/50 integrated theoretical-computational program at University of Michigan
          </PullQuote>
        </SectionHead>
        <div className="ui-wrap life-approach">
          <Plate>
            <Image
              src={approach}
              alt="Diagram that connects the lab's optimization and control methods, through microreactor control, reactor siting and SMR core design, to the courses NERS 462, 442 and 590, with student feedback leading back to the methods and applications"
              sizes="92vw"
            />
          </Plate>
          <FullSize href="/teaching/2_integrated_teaching_style.jpg" of="teaching approach" />
        </div>
      </Section>
    </Page>
  );
}

/** What a course is, on the same lines as the other two. */
function Glance({ course: { id, code, title, tools, topics } }: { course: Course }) {
  return (
    <li>
      <JumpLink href={`#${id}`}>
        <span className="ui-title">{code}</span>
        <ArrowDown size={22} strokeWidth={1.75} aria-hidden />
        <span className="life-compare-title">{title}</span>
      </JumpLink>
      <div className="life-glance">
        <p className="ui-label">Tools &amp; Software</p>
        <Tags items={tools} />
      </div>
      <div className="life-glance">
        <p className="ui-label">Key Topics</p>
        <ul className="life-topics">
          {topics.map((topic) => (
            <li key={topic}>{topic}</li>
          ))}
        </ul>
      </div>
    </li>
  );
}

function InFull({ course }: { course: Course }) {
  const { id, code, title, paragraphs, figures, original, dark } = course;
  const Sheet = dark ? Frame : Plate;
  return (
    <article id={id} aria-labelledby={`${id}-title`} className="ui-wrap life-course">
      <div>
        <h3 id={`${id}-title`} className="ui-title">
          {code}
        </h3>
        <p className="life-course-title">{title}</p>
        <Prose>
          {paragraphs.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </Prose>
      </div>
      <div className="life-figure">
        <div>
          {figures.map(({ image, alt }) => (
            <Sheet key={alt}>
              <Image src={image} alt={alt} sizes="(min-width: 900px) 58vw, 100vw" />
            </Sheet>
          ))}
        </div>
        <FullSize href={original} of={code} />
      </div>
    </article>
  );
}

/** A file, not a page, so it is not a TextLink: the router must leave it alone. */
function FullSize({ href, of }: { href: string; of: string }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className="ui-link life-full-size">
      <span>
        Open full size<span className="sr-only">: {of} (opens in a new tab)</span>
      </span>
      <ArrowUpRight size={18} strokeWidth={1.75} aria-hidden />
    </a>
  );
}
