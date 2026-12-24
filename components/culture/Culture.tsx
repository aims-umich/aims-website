import Image from "next/image";
import PageHead from "@/components/ui/PageHead";
import { ButtonLink, Page, Section, SectionHead } from "@/components/ui/primitives";
import { Prose, PullQuote, Testimonial } from "@/components/ui/Prose";
import { type CoreValue, coreValues } from "./content";
import ValuesNav from "./ValuesNav";
import "./culture.css";

const names = coreValues.map(({ id, title }) => ({ id, title }));

export default function Culture() {
  return (
    <Page>
      <PageHead
        title="Core Values"
        intro="Experience a research environment where excellence meets support, and where your unique perspective is valued."
      />

      {/* The names stay in view for as long as the five sections last. */}
      <div className="life-values">
        <ValuesNav values={names} />
        {coreValues.map((value, i) => (
          <Value key={value.id} value={value} ground={i % 2 ? "deep" : "navy"} eager={i === 0} />
        ))}
      </div>

      <Section labelledBy="join-title" ground="deep" pad>
        <SectionHead
          heading={
            <h2 id="join-title" className="ui-heading">
              Join Our Research Community
            </h2>
          }
        >
          <div className="ui-actions">
            <ButtonLink href="/members" primary>
              Meet Our Team
            </ButtonLink>
            <ButtonLink href="/research">Explore Our Research</ButtonLink>
          </div>
        </SectionHead>
      </Section>
    </Page>
  );
}

function Value({
  value,
  ground,
  eager,
}: {
  value: CoreValue;
  ground: "navy" | "deep";
  /** Its photo is on the first screen. */
  eager: boolean;
}) {
  const { id, title, first, second, paragraphs, link, quote, testimonials } = value;
  const last = paragraphs.length - 1;
  return (
    <Section id={id} labelledBy={`${id}-title`} ground={ground} className="life-value">
      <div className="ui-wrap ui-halves">
        <div className="life-story">
          <Image
            src={first.photo}
            alt={first.alt}
            preload={eager}
            sizes="(min-width: 900px) 52vw, 100vw"
            className="life-first"
          />
          <h2 id={`${id}-title`} className="ui-title life-name">
            {title}
          </h2>
          <Prose>
            {paragraphs.map((paragraph, i) => (
              <p key={paragraph}>
                {paragraph}
                {link && i === last && (
                  <>
                    {" "}
                    <a href={link} target="_blank" rel="noopener noreferrer">
                      {link}
                      <span className="sr-only"> (opens in a new tab)</span>
                    </a>
                  </>
                )}
              </p>
            ))}
          </Prose>
          {quote && <PullQuote by="Prof. Radaideh">{quote}</PullQuote>}
          {second && (
            <Image
              src={second.photo}
              alt={second.alt}
              sizes="(min-width: 900px) 48vw, 100vw"
              className="life-second"
            />
          )}
          <div className="life-voices">
            <h3 className="ui-subheading">Student Testimonial{testimonials.length > 1 && "s"}</h3>
            {testimonials.map(({ slug, name, role, portrait, text }) => (
              <Testimonial
                key={slug}
                href={`/members/${slug}`}
                name={name}
                role={role}
                portrait={<Image src={portrait} alt="" fill sizes="72px" />}
              >
                {text}
              </Testimonial>
            ))}
          </div>
        </div>
      </div>
    </Section>
  );
}
