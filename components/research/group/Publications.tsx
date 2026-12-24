import Image from "next/image";
import { FileText } from "lucide-react";
import { Record, Records } from "@/components/ui/Records";
import { ButtonLink, Plate, Section } from "@/components/ui/primitives";
import { researchItems } from "@/data/research";
import type { ResearchGroup } from "./content";

const SHOWN = 5;

/** The group's newest papers, set as in the Research Directory they come from. */
export default function Publications({ group }: { group: ResearchGroup }) {
  const papers = researchItems
    .filter((item) => item.type === "publication" && item.group === group)
    .sort((a, b) => b.timestamp - a.timestamp)
    .slice(0, SHOWN);

  return (
    <Section labelledBy="publications-title" ground="deep" pad>
      <div className="ui-wrap">
        <h2 id="publications-title" className="ui-heading">
          Recent Publications
        </h2>
        <div className="groups-list">
          <Records shape="figure">
            {papers.map((paper) => (
              <Record
                key={paper.id}
                title={paper.title}
                meta={paper.year}
                media={
                  <Plate>
                    <Image
                      src={paper.imageUrl}
                      alt=""
                      fill
                      sizes="(min-width: 900px) 23vw, 124px"
                    />
                  </Plate>
                }
                actions={
                  paper.doi && (
                    <ButtonLink small href={paper.doi} about={paper.title}>
                      <FileText size={17} strokeWidth={1.75} aria-hidden />
                      View Paper
                    </ButtonLink>
                  )
                }
              >
                <p>{paper.authors?.join(", ")}</p>
                <p>{paper.journal}</p>
              </Record>
            ))}
          </Records>
        </div>
        <div className="groups-list-foot">
          <ButtonLink href="/research">View All Publications</ButtonLink>
        </div>
      </div>
    </Section>
  );
}
