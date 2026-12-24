import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { affiliations } from "./content";
import { Ledger, Section } from "./ui";

export default function Affiliations() {
  return (
    <Section labelledBy="affiliations-title" ground="deep" className="home-affiliations">
      {/*
        The logo files are painted on the page's navy. This moves that navy to the
        deeper ground here (each channel is scaled about white, so white stays
        white and the maize keeps its color) and the files' edges disappear.
      */}
      <svg width="0" height="0" className="absolute" aria-hidden>
        <filter id="navy-to-deep" colorInterpolationFilters="sRGB">
          <feComponentTransfer>
            <feFuncG type="linear" slope="1.0602" intercept="-0.0602" />
            <feFuncB type="linear" slope="1.1285" intercept="-0.1285" />
          </feComponentTransfer>
        </filter>
      </svg>
      <Ledger
        name={
          <h2 id="affiliations-title" className="ui-title">
            {affiliations.heading}
          </h2>
        }
      >
        <ul className="ui-rows">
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
                <span className="sr-only">(opens in a new tab)</span>
              </a>
            </li>
          ))}
        </ul>
      </Ledger>
    </Section>
  );
}
