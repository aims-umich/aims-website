import { Fragment, type ReactNode } from "react";
import { Fact, Facts } from "@/components/ui/parts";
import { ButtonLink, Ledger, Page, Section, SmartLink } from "@/components/ui/primitives";
import { Prose } from "@/components/ui/Prose";
import AdminAccessButton from "./AdminAccessButton";
import { contactsOf, educationOf, type Member } from "./member";
import MemberHead from "./MemberHead";
import "./members.css";

/** The profiles that carry the site's admin sign-in. */
const SIGN_IN = ["jeremoon", "radaideh"];

const heading = (id: string, words: string) => (
  <h2 id={id} className="ui-title">
    {words}
  </h2>
);

/** A member's page: who they are, then what they wrote, work on and studied. */
export default function MemberProfile({ member }: { member: Member }) {
  const interests = member.interests ?? [];
  const education = educationOf(member);
  const contacts = contactsOf(member);
  const signsIn = SIGN_IN.includes(member.slug);

  // Whatever is not filled in is left out, and the grounds still alternate.
  const sections: { labelledBy: string; content: ReactNode }[] = [];

  if (member.bio?.trim())
    sections.push({
      labelledBy: "biography",
      content: (
        <Ledger name={heading("biography", "Biography")}>
          <Prose text={member.bio} />
        </Ledger>
      ),
    });

  if (interests.length > 0 || education.length > 0)
    sections.push({
      labelledBy: interests.length > 0 ? "interests" : "education",
      content: (
        <div className="ui-wrap ui-halves members-studies">
          {interests.length > 0 && (
            <div>
              {heading("interests", "Research Interests")}
              <p>Current research focus</p>
              <ul className="ui-rows">
                {interests.map((interest, i) => (
                  <li key={i} className="ui-row-title">
                    {interest}
                  </li>
                ))}
              </ul>
            </div>
          )}
          {education.length > 0 && (
            <div>
              {heading("education", "Education")}
              <ul className="ui-rows">
                {education.map(({ school, degrees }, i) => (
                  <li key={i}>
                    <h3 className="ui-row-title">{school}</h3>
                    {degrees.map((degree, j) => (
                      <p key={j}>{degree}</p>
                    ))}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      ),
    });

  if (member.department || member.joined_date || contacts.length > 0 || signsIn)
    sections.push({
      labelledBy: "contact",
      content: (
        <Ledger name={heading("contact", "Contact & Info")}>
          <Facts>
            <Fact name="Department">{member.department}</Fact>
            <Fact name="Joined">{member.joined_date}</Fact>
            {contacts.map(({ kind, label, href }) => (
              <Fact key={kind} name={label}>
                <SmartLink href={href}>
                  <Address href={href} />
                </SmartLink>
              </Fact>
            ))}
          </Facts>
          <div className="ui-actions members-end">
            <ButtonLink small href="/members">
              Back to Team
            </ButtonLink>
            {signsIn && <AdminAccessButton />}
          </div>
        </Ledger>
      ),
    });

  return (
    <Page>
      <MemberHead member={member} />
      {sections.map(({ labelledBy, content }, i) => (
        <Section key={labelledBy} labelledBy={labelledBy} ground={i % 2 ? "deep" : "navy"} pad>
          {content}
        </Section>
      ))}
    </Page>
  );
}

/** A link written out: no protocol and no query. It may break after a slash or a dot. */
function Address({ href }: { href: string }) {
  return href
    .replace(/^(mailto:|https?:\/\/(www\.)?)/, "")
    .replace(/(\?.*|\/)$/, "")
    .split(/(?<=[/.])/)
    .map((part, i) => (
      <Fragment key={i}>
        {i > 0 && <wbr />}
        {part}
      </Fragment>
    ));
}
