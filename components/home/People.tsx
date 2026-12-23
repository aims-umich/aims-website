import PeopleViews from "./PeopleViews";
import { ButtonLink, Section } from "./ui";
import "./people.css";

export default function People() {
  return (
    <Section id="people" labelledBy="people-title" className="people">
      <div className="ui-wrap people-head">
        <h2 id="people-title" className="ui-heading ui-heading-large">
          Our People
        </h2>
        <p className="ui-body">
          Meet the talented researchers, scientists, and students who make our lab&apos;s groundbreaking work possible.
        </p>
      </div>
      <PeopleViews directory={<ButtonLink href="/members">Member Directory</ButtonLink>} />
    </Section>
  );
}
