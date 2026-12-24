"use client";

import Image from "next/image";
import { useState } from "react";
import { FileText } from "lucide-react";
import { AdminButton } from "@/components/admin/AdminWrapper";
import { GroupGlyph } from "@/components/site/Glyphs";
import { researchItems } from "@/data/research";
import { Choices } from "@/components/ui/Choices";
import Dialog from "@/components/ui/Dialog";
import Directory, { RecordsViewSwitch } from "@/components/ui/Directory";
import {
  CheckboxField,
  FileField,
  SearchField,
  SelectField,
  TextArea,
  TextField,
} from "@/components/ui/Fields";
import Pagination, { PaginationWithSize } from "@/components/ui/Pagination";
import { Disclosure, EmptyState, More, Tags } from "@/components/ui/parts";
import { Button, ButtonLink, Frame, Plate } from "@/components/ui/primitives";
import { Record, RecordGroup, Records, type RecordsView } from "@/components/ui/Records";
import Wheel, { chosenAt } from "@/components/ui/Wheel";
import "./kit.css";

const GROUPS = [
  { value: "all", label: "All Research" },
  { value: "reactors", label: "Reactors", icon: <GroupGlyph id="reactors" width={18} height={18} /> },
  {
    value: "computing",
    label: "Computing",
    icon: <GroupGlyph id="computing" width={18} height={18} />,
  },
  { value: "controls", label: "Controls", icon: <GroupGlyph id="controls" width={18} height={18} /> },
] as const;

const PAPERS = [...researchItems].sort(
  (a, b) => b.timestamp - a.timestamp || a.id.localeCompare(b.id),
);

export function ResearchDemo() {
  const [group, setGroup] = useState<(typeof GROUPS)[number]["value"]>("all");
  const [query, setQuery] = useState("");
  const [view, setView] = useState<RecordsView>("rows");
  const found = PAPERS.filter(
    (item) =>
      (group === "all" || item.group === group) &&
      `${item.title} ${item.authors?.join(" ")}`.toLowerCase().includes(query.trim().toLowerCase()),
  );
  const items = found.slice(0, 6);
  const years = [...new Set(items.map((item) => item.year))];
  const countOf = (n: number) => `${n} ${n === 1 ? "item" : "items"}`;

  const records = (some: typeof items) =>
    some.map((item) => (
      <Record
        key={item.id}
        level={view === "rows" ? 4 : 3}
        title={item.title}
        // In rows the year is the name of the group.
        meta={view === "grid" && [item.year, item.group]}
        media={
          <Plate>
            <Image src={item.imageUrl} alt="" fill sizes="(min-width: 720px) 33vw, 100vw" />
          </Plate>
        }
        actions={
          item.pdfUrl && (
            <ButtonLink small href={item.pdfUrl} about={item.title}>
              <FileText size={17} strokeWidth={1.75} aria-hidden />
              Read Paper
            </ButtonLink>
          )
        }
      >
        <p>{item.authors?.join(", ")}</p>
        <p>{item.journal}</p>
        {view === "rows" && item.keywords && <Tags items={item.keywords} label="Keywords" />}
        {view === "rows" && item.abstract && (
          <More label="Abstract" about={`of ${item.title}`}>
            {item.abstract}
          </More>
        )}
      </Record>
    ));

  return (
    <Directory
      search={
        <SearchField
          label="Search publications"
          hideLabel
          placeholder="Search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
      }
      filters={<Choices legend="Research group" options={GROUPS} value={group} onChange={setGroup} />}
      view={<RecordsViewSwitch value={view} onChange={setView} />}
      count={`Showing ${items.length} of ${found.length} items`}
    >
      {items.length === 0 ? (
        <EmptyState
          title="No research items found matching your criteria."
          action={
            <Button
              onClick={() => {
                setGroup("all");
                setQuery("");
              }}
            >
              Reset filters
            </Button>
          }
        />
      ) : view === "grid" ? (
        <Records view="grid" shape="figure" label="Publications">
          {records(items)}
        </Records>
      ) : (
        years.map((year) => {
          const own = items.filter((item) => item.year === year);
          return (
            <RecordGroup key={year} name={`${year}`} count={countOf(own.length)}>
              <Records shape="figure" label={`Publications, ${year}`}>
                {records(own)}
              </Records>
            </RecordGroup>
          );
        })
      )}
    </Directory>
  );
}

export function DisclosureDemo() {
  const [open, setOpen] = useState(false);
  return (
    <div>
      <div className="ui-actions">
        <ButtonLink small href="/research">
          Read Paper
        </ButtonLink>
        <Disclosure
          label="Abstract"
          open={open}
          panel="kit-disclosure"
          onToggle={() => setOpen(!open)}
        />
      </div>
      <p id="kit-disclosure" className="ui-body" hidden={!open}>
        The same opener in a row of buttons, for text that opens under the whole row.
      </p>
    </div>
  );
}

const VALUES = ["Welcome", "Support", "Compete", "Respect", "Listen"];

export function WheelDemo() {
  const [turn, setTurn] = useState(0);
  return (
    <div>
      <p className="ui-body">Chosen: {VALUES[chosenAt(turn, VALUES.length)]}</p>
      <Wheel
        className="kit-wheel"
        names={VALUES}
        turn={turn}
        itemRole="listitem"
        role="list"
        aria-label="Core values"
      >
        {({ index, offset }) => (
          <button
            type="button"
            aria-pressed={offset === 0}
            onClick={() => setTurn(turn + offset)}
          >
            {VALUES[index]}
          </button>
        )}
      </Wheel>
    </div>
  );
}

export function PagesDemo() {
  const [short, setShort] = useState(1);
  const [long, setLong] = useState(6);
  const [size, setSize] = useState(12);
  const [sized, setSized] = useState(1);
  return (
    <div>
      <Pagination page={short} total={4} onChange={setShort} />
      <Pagination page={long} total={12} onChange={setLong} />
      <PaginationWithSize
        page={sized}
        onChange={setSized}
        count={38}
        sizes={[12, 24, 48]}
        size={size}
        onSize={(next) => {
          setSize(next);
          setSized(1);
        }}
      />
    </div>
  );
}

const MEMBER_GROUPS = [
  "All Members",
  "Principal Investigators",
  "Postdocs",
  "PhD + Graduate",
  "Undergraduate",
  "Alumni",
].map((label) => ({ value: label, label }));

export function FieldsDemo() {
  const [status, setStatus] = useState("All Members");
  return (
    <div className="kit-fields">
      <TextField label="Title" required defaultValue={PAPERS[0].title} />
      <div className="kit-pair">
        <TextField label="Journal" placeholder="Energy and AI" hint="As the journal writes it." />
        <TextField label="Year" inputMode="numeric" defaultValue="20255" error="Enter four digits." />
      </div>
      <div className="kit-pair">
        <SelectField label="Research group" defaultValue="reactors">
          <option value="reactors">Reactors</option>
          <option value="controls">Controls</option>
          <option value="computing">Computing</option>
        </SelectField>
        <TextField label="DOI" disabled defaultValue="10.1016/j.ecmx.2025.100923" />
      </div>
      <TextArea label="Abstract" defaultValue={PAPERS[0].abstract} />
      <SearchField label="Search" placeholder="Search members..." />
      <FileField
        label="Figure"
        accept="image/*"
        hint="PNG or JPEG."
        preview={
          // A chosen file is previewed from memory, which next/image cannot load.
          // eslint-disable-next-line @next/next/no-img-element
          <img src={PAPERS[0].imageUrl} alt="The current figure" />
        }
      />
      <CheckboxField label="Featured Story" defaultChecked hint="Shows on the home page." />
      <CheckboxField label="Work in progress" />
      <Choices legend="Status" options={MEMBER_GROUPS} value={status} onChange={setStatus} />
    </div>
  );
}

export function DialogDemo() {
  const [open, setOpen] = useState<"normal" | "small" | "wide" | null>(null);
  const close = () => setOpen(null);
  const paper = PAPERS[0];
  return (
    <>
      <div className="ui-actions">
        <Button onClick={() => setOpen("normal")}>Open a form</Button>
        <Button onClick={() => setOpen("wide")}>Open a paper</Button>
        <Button onClick={() => setOpen("small")}>Ask a question</Button>
      </div>
      <Dialog
        open={open === "normal"}
        onClose={close}
        title="Edit Research Item"
        footer={
          <>
            <Button danger data-start onClick={close}>
              Delete
            </Button>
            <Button onClick={close}>Cancel</Button>
            <Button primary onClick={close}>
              Save Changes
            </Button>
          </>
        }
      >
        <FieldsDemo />
      </Dialog>
      <Dialog open={open === "wide"} onClose={close} title={paper.title} size="wide">
        <div className="ui-halves">
          <Plate className="kit-figure">
            <Image src={paper.imageUrl} alt={`Figure from the paper: ${paper.title}`} fill sizes="540px" />
          </Plate>
          <div className="ui-prose">
            <p>{paper.authors?.join(", ")}</p>
            <h3>Abstract</h3>
            <p>{paper.abstract}</p>
          </div>
        </div>
      </Dialog>
      <Dialog
        open={open === "small"}
        onClose={close}
        title="Confirm Delete"
        size="small"
        footer={
          <>
            <Button onClick={close}>Cancel</Button>
            <Button danger primary onClick={close}>
              Delete
            </Button>
          </>
        }
      >
        <p>Are you sure you want to delete this item? This action cannot be undone.</p>
      </Dialog>
    </>
  );
}

/** Pages use AdminWrapper; it shows these only to signed-in admins. */
export function AdminDemo() {
  return (
    <div className="kit-fields">
      <div className="ui-admin-heading">
        <h3 className="ui-heading">Under a heading of any length</h3>
        <AdminButton position="header" variant="add" label="Add" />
      </div>
      <div className="kit-admin-photo">
        <Frame>
          <Image src="/group_photo.jpg" alt="The lab, in front of a brick building" fill sizes="480px" />
        </Frame>
        <AdminButton position="top-right" label="Edit News" />
      </div>
      <p>
        <AdminButton position="row" label="Edit News" />
      </p>
      <p>
        <AdminButton position="inline" label="Edit" />
      </p>
    </div>
  );
}
