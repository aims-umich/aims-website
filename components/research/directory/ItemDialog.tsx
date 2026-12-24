import Image from "next/image";
import Dialog from "@/components/ui/Dialog";
import { Fact, Facts, Tags } from "@/components/ui/parts";
import { ButtonLink, Plate } from "@/components/ui/primitives";
import { Prose } from "@/components/ui/Prose";
import { GROUP_NAMES, groupOf, isProject, type ResearchItem, summaryOf, yearOf } from "./items";
import { Doi, periodOf, ReadLink } from "./ItemParts";

/** Everything the directory knows about one item, with its figure as large as it fits. */
export default function ItemDialog({
  item,
  onClose,
}: {
  item: ResearchItem | null;
  onClose: () => void;
}) {
  const group = item && groupOf(item);
  return (
    <Dialog
      open={item !== null}
      onClose={onClose}
      title={item?.title ?? ""}
      size="wide"
      footer={
        item && (
          <>
            {group && (
              <ButtonLink href={`/research/${group}`}>View {GROUP_NAMES[group]} Group</ButtonLink>
            )}
            <ReadLink item={item} primary />
          </>
        )
      }
    >
      {item && <Detail item={item} />}
    </Dialog>
  );
}

function Detail({ item }: { item: ResearchItem }) {
  const summary = summaryOf(item);
  const keywords = item.keywords ?? [];
  return (
    <div className="directory-detail">
      <div>
        {item.image_url && (
          <Plate className="directory-detail-figure">
            <Image
              src={item.image_url}
              alt={`Figure: ${item.title}`}
              fill
              sizes="(min-width: 900px) 540px, 100vw"
            />
          </Plate>
        )}
        <Facts>
          <Fact name="Type">{isProject(item) ? "Project" : "Publication"}</Fact>
          <Fact name="Authors">{item.authors?.join(", ")}</Fact>
          <Fact name="Journal">{item.journal}</Fact>
          <Fact name="Year">{periodOf(item) ?? yearOf(item)}</Fact>
          <Fact name="DOI">{item.doi && <Doi doi={item.doi} />}</Fact>
          {isProject(item) && (
            <>
              <Fact name="Status">{item.status}</Fact>
              <Fact name="Funding">{item.funding_source}</Fact>
              <Fact name="Collaborators">{item.collaborators?.join(", ")}</Fact>
            </>
          )}
        </Facts>
      </div>
      <div>
        {summary && (
          <>
            <h3 className="ui-subheading">{isProject(item) ? "Description" : "Abstract"}</h3>
            <Prose text={summary} />
          </>
        )}
        {keywords.length > 0 && (
          <>
            <h3 className="ui-subheading">Keywords</h3>
            <Tags items={keywords} />
          </>
        )}
      </div>
    </div>
  );
}
