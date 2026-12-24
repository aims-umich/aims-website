import Image from "next/image";
import { contact } from "@/components/site/nav";
import JoinDraft from "./JoinDraft";
import { orgData } from "@/components/members/people-data";
import { Section } from "@/components/ui/primitives";
import "./join.css";

const [professor] = orgData.leaders;

export default function JoinUs() {
  return (
    <Section id="join" labelledBy="join-title" ground="deep" className="join">
      <div className="ui-wrap ui-halves join-body">
        <div className="join-words">
          <h2 id="join-title" className="ui-heading">
            Want to Join Us?
          </h2>
          <p className="ui-lead">
            Are you a PhD student looking for postdoc? Undergrad looking to continue graduate school? MS student looking
            for PhD? This is what you need to know about us!
          </p>
          <p className="ui-lead">
            Please email Professor Radaideh at <a href={`mailto:${contact.email}`}>{contact.email}</a> with the subject
            line: &quot;Joining AIMS Lab as a [Your academic status] - [Your name]&quot;
          </p>
        </div>

        <JoinDraft
          email={contact.email}
          lead={
            <div className="join-node">
              <span className="join-photo">
                <Image src={professor.imageUrl ?? "/people/default.jpg"} alt="" fill sizes="72px" />
              </span>
              <span>
                <strong>{professor.name}</strong>
                {professor.role}
              </span>
            </div>
          }
        />
      </div>
    </Section>
  );
}
