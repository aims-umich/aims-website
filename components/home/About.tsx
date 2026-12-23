import Image from "next/image";
import { about } from "./content";
import { Ledger, Section } from "./ui";

export default function About() {
  return (
    <Section labelledBy="about-title" className="home-about">
      <Ledger name={<p className="ui-label">{about.label}</p>}>
        <h2 id="about-title" className="ui-heading">
          {about.heading}
        </h2>
        <p className="ui-lead home-mission">{about.body}</p>
      </Ledger>
      <div className="home-photo">
        <Image src="/group_photo.jpg" alt="Our research team" fill sizes="100vw" />
      </div>
    </Section>
  );
}
