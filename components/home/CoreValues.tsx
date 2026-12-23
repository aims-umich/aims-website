import ValuesWheel from "./ValuesWheel";
import { ButtonLink, Section } from "./ui";
import "./values.css";

export default function CoreValues() {
  return (
    <Section labelledBy="values-title" className="values">
      <div className="ui-wrap values-head">
        <h2 id="values-title" className="ui-heading">
          Core Values
        </h2>
        <p className="ui-body">
          Students usually join our group for two main reasons: they value the high quality of our
          research and publications, and they hear great things about our lab culture. In AIMS, we
          have five core values that we strive to maintain: <strong>Welcome</strong>,{" "}
          <strong>Support</strong>, <strong>Compete</strong>, <strong>Respect</strong>, and{" "}
          <strong>Listen</strong>.
        </p>
      </div>
      <ValuesWheel />
      <div className="ui-wrap values-foot">
        <ButtonLink href="/culture">Learn More</ButtonLink>
      </div>
    </Section>
  );
}
