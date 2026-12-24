import Image from "next/image";
import { Frame, Plate, Section, TextLink } from "@/components/ui/primitives";
import type { FocusArea } from "./content";

/** The anchor of one area, which the index in the page head jumps to. */
export const areaId = ({ title }: FocusArea) => title.toLowerCase().replaceAll(" ", "-");

/** Every area of the group in full, one under the other: its words beside its figure. */
export default function FocusAreas({ areas }: { areas: FocusArea[] }) {
  return (
    <Section labelledBy="focus-title" pad>
      <div className="ui-wrap">
        <h2 id="focus-title" className="ui-heading">
          Research Focus Areas
        </h2>
      </div>
      <div className="groups-areas">
        {areas.map((area) => (
          <article key={area.title} id={areaId(area)} className="ui-wrap ui-ledger groups-area">
            <div>
              <h3 className="ui-subheading">{area.title}</h3>
              <p>{area.description}</p>
            </div>
            <Figure area={area} />
          </article>
        ))}
      </div>
    </Section>
  );
}

function Figure({ area }: { area: FocusArea }) {
  const Sheet = area.framed ? Frame : Plate;
  return (
    <div className="ui-reveal groups-figure">
      <Sheet>
        <Image
          src={`${area.image}.webp`}
          alt={area.alt}
          width={area.width}
          height={area.height}
          sizes="(min-width: 1080px) 72vw, 100vw"
        />
      </Sheet>
      <TextLink file small href={`${area.image}.${area.original}`} about={`for ${area.title}`}>
        Open full size
      </TextLink>
    </div>
  );
}
