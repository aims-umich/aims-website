"use client";

import { useRouter } from "next/navigation";
import { Suspense, use, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { FaGoogleScholar, FaResearchgate, FaSchool } from "react-icons/fa6";
import AdminModal from "@/components/admin/AdminModal";
import AdminWrapper from "@/components/admin/AdminWrapper";
import ResearchForm from "@/components/admin/forms/ResearchForm";
import { GroupGlyph } from "@/components/site/Glyphs";
import { Choices } from "@/components/ui/Choices";
import Directory, { RecordsViewSwitch } from "@/components/ui/Directory";
import { SearchField } from "@/components/ui/Fields";
import PageHead from "@/components/ui/PageHead";
import { EmptyState, Fact, Facts } from "@/components/ui/parts";
import { Button, ButtonLink, Section } from "@/components/ui/primitives";
import { RecordBones, Records, type RecordsView } from "@/components/ui/Records";
import {
  deleteResearchItem,
  getResearch,
  upsertResearchItem,
} from "@/lib/supabase/actions/research";
import ItemDialog from "./ItemDialog";
import ItemRecord from "./ItemRecord";
import {
  byYear,
  countOf,
  GROUP_NAMES,
  type Group,
  type GroupFilter,
  matches,
  type ResearchItem,
  yearOf,
} from "./items";
import YearChart, { YearChartLoading } from "./YearChart";
import "./directory.css";

const GROUPS = [
  { value: "all" as const, label: "All Research" },
  ...(Object.keys(GROUP_NAMES) as Group[]).map((id) => ({
    value: id,
    label: GROUP_NAMES[id],
    icon: <GroupGlyph id={id} width={18} height={18} />,
  })),
];

const ARCHIVES = [
  {
    name: "Google Scholar",
    href: "https://scholar.google.com/citations?user=G2zrIPUAAAAJ&hl=en",
    Icon: FaGoogleScholar,
  },
  {
    name: "ResearchGate",
    href: "https://www.researchgate.net/profile/Majdi-Radaideh",
    Icon: FaResearchgate,
  },
  {
    name: "Michigan Experts",
    href: "https://experts.umich.edu/10012-majdi-radaideh",
    Icon: FaSchool,
  },
];

/** How long a record reached from the chart stays marked. */
const FOUND_MS = 2400;

type Filters = { group: GroupFilter; query: string; year: number | null };
const NO_FILTERS: Filters = { group: "all", query: "", year: null };

/** Still on its way from the server, or read again after an admin's change. */
type Source = Promise<ResearchItem[]> | ResearchItem[];
const useItems = (source: Source) => (Array.isArray(source) ? source : use(source));

/**
 * The whole page, because the chart in its head and the list under it share their
 * filters. The words are there at once; the two parts made of items follow.
 */
export default function ResearchDirectory({ items }: { items: Promise<ResearchItem[]> }) {
  const [changed, setChanged] = useState<ResearchItem[] | null>(null);
  const source = changed ?? items;

  const [filters, setFilters] = useState(NO_FILTERS);
  const [view, setView] = useState<RecordsView>("rows");
  const [opened, setOpened] = useState<ResearchItem | null>(null);
  const [found, setFound] = useState<string | null>(null);
  const list = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (!found) return;
    const timer = window.setTimeout(() => setFound(null), FOUND_MS);
    return () => clearTimeout(timer);
  }, [found]);

  const change = (some: Partial<Filters>) => setFilters((now) => ({ ...now, ...some }));

  /** For a control that is gone once it is pressed: the focus goes to the list's name. */
  const release = (some: Partial<Filters>) => {
    change(some);
    list.current?.focus({ preventScroll: true });
  };

  const chooseYear = (year: number) => {
    if (filters.year === year) return change({ year: null });
    // The list must have its new length before the page moves to it.
    flushSync(() => change({ year }));
    list.current?.focus({ preventScroll: true });
    list.current?.closest("section")?.scrollIntoView({ behavior: "instant" });
  };

  const goTo = (item: ResearchItem) => {
    flushSync(() => {
      const shown =
        matches(item, filters.group, filters.query) &&
        (filters.year === null || filters.year === yearOf(item));
      if (!shown) setFilters(NO_FILTERS);
      setFound(item.id);
    });
    document.getElementById(item.id)?.scrollIntoView({ behavior: "instant", block: "center" });
  };

  // ------------------------------------------------------------------- Admin

  const [editing, setEditing] = useState<ResearchItem | null>(null);
  const [draft, setDraft] = useState<object | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const add = () => {
    setEditing(null);
    setDraft({
      type: "publication",
      group_name: "reactors",
      year: new Date().getFullYear(),
      timestamp: Math.floor(Date.now() / 1000),
      status: "Completed",
    });
  };
  const edit = (item: ResearchItem) => {
    setEditing(item);
    setDraft(item);
  };

  const save = async () => {
    setIsSaving(true);
    try {
      await upsertResearchItem(draft);
      setChanged(await getResearch());
      setDraft(null);
    } catch {
      alert("Error saving research");
    } finally {
      setIsSaving(false);
    }
  };

  const remove = async () => {
    if (!editing) return;
    setIsDeleting(true);
    try {
      await deleteResearchItem(editing.id);
      setChanged(await getResearch());
      setDraft(null);
    } catch {
      alert("Error deleting research item");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <>
      <PageHead
        title="Research Directory"
        admin={
          <AdminWrapper onEdit={add} label="Add" variant="add" position="header" />
        }
        intro="Explore our lab's publications and current research projects across our three main focus areas: Reactors, Controls, and Computing. Our interdisciplinary approach combines nuclear engineering with advanced computational methods to solve complex challenges."
        meta={
          <div className="directory-about">
            <Facts>
              <Fact name="Directory last updated">08-11-2025</Fact>
            </Facts>
            <p className="ui-label">View our complete research archive:</p>
            <div>
              {ARCHIVES.map(({ name, href, Icon }) => (
                <ButtonLink key={name} small href={href}>
                  <Icon size={17} aria-hidden />
                  {name}
                </ButtonLink>
              ))}
            </div>
          </div>
        }
        visual={
          <Suspense fallback={<YearChartLoading />}>
            <Chart source={source} filters={filters} onYear={chooseYear} onItem={goTo} />
          </Suspense>
        }
      />

      <Section labelledBy="directory-list">
        <h2 ref={list} id="directory-list" tabIndex={-1} className="sr-only">
          Publications and projects
        </h2>
        <Directory
          search={
            <SearchField
              label="Search by title, author, journal or keyword"
              hideLabel
              placeholder="Search"
              value={filters.query}
              onChange={(event) => change({ query: event.target.value })}
            />
          }
          filters={
            <Choices
              legend="Research group"
              options={GROUPS}
              value={filters.group}
              onChange={(group) => change({ group })}
            />
          }
          view={<RecordsViewSwitch value={view} onChange={setView} />}
          count={
            <Suspense fallback="Loading the directory">
              <Count source={source} filters={filters} onAllYears={() => release({ year: null })} />
            </Suspense>
          }
        >
          <Suspense
            fallback={
              <Records view={view} shape="figure">
                <RecordBones count={6} />
              </Records>
            }
          >
            <List
              source={source}
              filters={filters}
              view={view}
              found={found}
              onOpen={setOpened}
              onEdit={edit}
              onReset={() => release(NO_FILTERS)}
            />
          </Suspense>
        </Directory>
      </Section>

      <ItemDialog item={opened} onClose={() => setOpened(null)} />

      <AdminModal
        isOpen={draft !== null}
        onClose={() => setDraft(null)}
        title={editing ? "Edit Research Item" : "Add Research Item"}
        onSave={save}
        isSaving={isSaving}
        onDelete={editing ? remove : undefined}
        isDeleting={isDeleting}
      >
        <ResearchForm initialData={draft} onChange={setDraft} />
      </AdminModal>
    </>
  );
}

const select = (items: ResearchItem[], { group, query, year }: Filters) =>
  items.filter(
    (item) => (year === null || yearOf(item) === year) && matches(item, group, query),
  );

function Chart({
  source,
  filters,
  onYear,
  onItem,
}: {
  source: Source;
  filters: Filters;
  onYear: (year: number) => void;
  onItem: (item: ResearchItem) => void;
}) {
  return (
    <YearChart
      items={useItems(source)}
      isMatch={(item) => matches(item, filters.group, filters.query)}
      year={filters.year}
      onYear={onYear}
      onItem={onItem}
    />
  );
}

function Count({
  source,
  filters,
  onAllYears,
}: {
  source: Source;
  filters: Filters;
  onAllYears: () => void;
}) {
  const count = countOf(select(useItems(source), filters).length);
  if (filters.year === null) return `Showing ${count}`;
  return (
    <span className="directory-count">
      Showing {count} from {filters.year}
      <button type="button" className="directory-toggle" onClick={onAllYears}>
        All years
      </button>
    </span>
  );
}

function List({
  source,
  filters,
  view,
  found,
  onOpen,
  onEdit,
  onReset,
}: {
  source: Source;
  filters: Filters;
  view: RecordsView;
  found: string | null;
  onOpen: (item: ResearchItem) => void;
  onEdit: (item: ResearchItem) => void;
  onReset: () => void;
}) {
  const router = useRouter();
  const all = useItems(source);
  const items = select(all, filters);

  // The read action also answers with an empty list when the database cannot be reached.
  if (all.length === 0)
    return (
      <EmptyState
        title="The directory has nothing to show right now."
        action={<Button onClick={() => router.refresh()}>Try again</Button>}
      />
    );

  if (items.length === 0)
    return (
      <EmptyState
        title="No research items found matching your criteria."
        action={<Button onClick={onReset}>Reset filters</Button>}
      />
    );

  const records = (some: ResearchItem[]) =>
    some.map((item) => (
      <ItemRecord
        key={item.id}
        item={item}
        view={view}
        found={item.id === found}
        onOpen={() => onOpen(item)}
        onEdit={() => onEdit(item)}
      />
    ));

  if (view === "grid")
    return (
      <Records view="grid" shape="figure" label="Research items">
        {records(items)}
      </Records>
    );

  return byYear(items).map(([year, own]) => (
    <section key={year} className="directory-year" aria-label={year ? `${year}` : "No year"}>
      <div className="directory-year-name">
        <div>
          <h3 className="ui-title">{year ?? "No year"}</h3>
          <p className="ui-caption">{countOf(own.length)}</p>
        </div>
      </div>
      <Records view="rows" shape="figure" label={`Research items, ${year ?? "no year"}`}>
        {records(own)}
      </Records>
    </section>
  ));
}
