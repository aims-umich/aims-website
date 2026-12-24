"use client";

import { ChevronDown } from "lucide-react";
import { useId, useState } from "react";
import AdminWrapper from "@/components/admin/AdminWrapper";
import { Prose } from "@/components/ui/Prose";
import { Tags } from "@/components/ui/parts";
import { Button } from "@/components/ui/primitives";
import { Record, type RecordsView } from "@/components/ui/Records";
import { GROUP_NAMES, groupOf, isProject, type ResearchItem, summaryOf, yearOf } from "./items";
import { Doi, FigureButton, GroupLink, periodOf, ReadLink } from "./ItemParts";

/** How many authors a card names before "et al."; a row names them all. */
const CARD_AUTHORS = 3;

type Props = {
  item: ResearchItem;
  /** Just reached from the chart, so it is marked for a moment. */
  found: boolean;
  onOpen: () => void;
  onEdit: () => void;
};

export default function ItemRecord({ view, ...props }: Props & { view: RecordsView }) {
  return view === "rows" ? <Row {...props} /> : <Card {...props} />;
}

const Title = ({ item, found }: Pick<Props, "item" | "found">) => (
  <span id={item.id} className="directory-title" data-found={found || undefined}>
    {item.title}
  </span>
);

/** Under its year, which the row therefore leaves out. */
function Row({ item, found, onOpen, onEdit }: Props) {
  const [open, setOpen] = useState(false);
  const panel = useId();
  const summary = summaryOf(item);
  const keywords = item.keywords ?? [];
  const people = (item.authors?.length ? item.authors : item.collaborators)?.join(", ");

  return (
    <Record
      title={<Title item={item} found={found} />}
      level={4}
      media={<FigureButton item={item} onOpen={onOpen} />}
      admin={<AdminWrapper onEdit={onEdit} label="Edit Item" />}
      actions={
        <>
          <ReadLink item={item} />
          {(summary || keywords.length > 0) && (
            <button
              type="button"
              className="directory-toggle"
              aria-expanded={open}
              aria-controls={panel}
              onClick={() => setOpen(!open)}
            >
              {!summary ? "Keywords" : isProject(item) ? "Description" : "Abstract"}
              <span className="sr-only">of {item.title}</span>
              <ChevronDown size={18} strokeWidth={1.75} aria-hidden />
            </button>
          )}
          {item.doi && (
            <span className="directory-doi">
              <Doi doi={item.doi} />
            </span>
          )}
          <div id={panel} className="directory-panel" hidden={!open}>
            {summary && <Prose text={summary} />}
            <Tags items={keywords} label="Keywords" />
          </div>
        </>
      }
    >
      {people && <p>{people}</p>}
      <p className="directory-venue">
        {item.journal && <span>{item.journal}</span>}
        {isProject(item) && (
          <span>{["Project", item.status, periodOf(item)].filter(Boolean).join(", ")}</span>
        )}
        <GroupLink item={item} />
      </p>
    </Record>
  );
}

function Card({ item, found, onOpen, onEdit }: Props) {
  const group = groupOf(item);
  const authors = item.authors ?? [];
  return (
    <Record
      title={<Title item={item} found={found} />}
      media={<FigureButton item={item} onOpen={onOpen} />}
      meta={[yearOf(item), group && GROUP_NAMES[group], isProject(item) && "Project"]}
      admin={<AdminWrapper onEdit={onEdit} label="Edit Item" />}
      actions={
        <>
          <ReadLink item={item} />
          <Button small onClick={onOpen}>
            Details
            <span className="sr-only">of {item.title}</span>
          </Button>
        </>
      }
    >
      {authors.length > 0 && (
        <p>
          {authors.slice(0, CARD_AUTHORS).join(", ")}
          {authors.length > CARD_AUTHORS && ", et al."}
        </p>
      )}
      {item.journal && <p>{item.journal}</p>}
      {isProject(item) && item.status && <p>{item.status}</p>}
    </Record>
  );
}
