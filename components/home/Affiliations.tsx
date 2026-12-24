import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { affiliations } from "./content";
import { Ledger, Section } from "@/components/ui/primitives";

export default function Affiliations() {
  return (
    <Section labelledBy="affiliations-title" ground="deep" className="home-affiliations">
      <Ledger
        name={
          <h2 id="affiliations-title" className="ui-title">
            {affiliations.heading}
          </h2>
        }
      >
        <ul className="ui-rows home-affiliations-plate">
          {affiliations.marks.map((mark) => (
            <li key={mark.href}>
              <a href={mark.href} target="_blank" rel="noopener noreferrer">
                <Image
                  src={mark.src}
                  alt={mark.name}
                  width={mark.width}
                  height={mark.height}
                  sizes="(min-width: 1080px) 400px, 86vw"
                />
                <ArrowUpRight size={20} strokeWidth={1.5} aria-hidden />
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            </li>
          ))}
        </ul>
      </Ledger>
    </Section>
  );
}
