import PeopleViews from "./PeopleViews";
import { ButtonLink, Section, SectionHead } from "@/components/ui/primitives";
import "./people.css";

export default function People() {
  return (
    <Section id="people" labelledBy="people-title" ground="deep" className="people">
      <SectionHead
        heading={
          <h2 id="people-title" className="ui-heading">
            Our People
          </h2>
        }
      >
        <p className="ui-body">
          Meet the talented researchers, scientists, and students who make our lab&apos;s groundbreaking work possible.
        </p>
      </SectionHead>
      <PeopleViews directory={<ButtonLink href="/members">Member Directory</ButtonLink>} />
    </Section>
  );
}
