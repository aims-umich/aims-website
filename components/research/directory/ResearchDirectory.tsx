"use client";

import { useRouter } from "next/navigation";
import { type RefObject, Suspense, use, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { FaGoogleScholar, FaResearchgate, FaSchool } from "react-icons/fa6";
import AdminModal from "@/components/admin/AdminModal";
import AdminWrapper from "@/components/admin/AdminWrapper";
import ResearchForm from "@/components/admin/forms/ResearchForm";
import { GroupGlyph } from "@/components/site/Glyphs";
import { Choices } from "@/components/ui/Choices";
import Directory, { RecordsViewSwitch } from "@/components/ui/Directory";
import { SearchField, SelectField } from "@/components/ui/Fields";
import PageHead from "@/components/ui/PageHead";
import { PaginationWithSize, rangeOf } from "@/components/ui/Pagination";
import { EmptyState, Fact, Facts } from "@/components/ui/parts";
import { Button, ButtonLink, Section } from "@/components/ui/primitives";
import { RecordBones, RecordGroup, Records, type RecordsView } from "@/components/ui/Records";
import {
  deleteResearchItem,
  getResearch,
  upsertResearchItem,
} from "@/lib/supabase/actions/research";
import FigureWall, { FigureWallLoading } from "./FigureWall";
import ItemDialog from "./ItemDialog";
import ItemRecord from "./ItemRecord";
import {
  byYear,
  countOf,
  type Filters,
  GROUP_NAMES,
  type Group,
  NO_FILTERS,
  type ResearchItem,
  select,
  yearOf,
} from "./items";
import { PER_PAGE, type PerPage, setPerPage, usePerPage } from "./per-page";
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

/** How long a record reached from the wall stays marked. */
const FOUND_MS = 2400;

/** Still on its way from the server, or read again after an admin's change. */
type Source = Promise<ResearchItem[]> | ResearchItem[];
const useItems = (source: Source) => (Array.isArray(source) ? source : use(source));

/** The page of the grid to show: the last one when a deletion left fewer than were asked for. */
const pageOf = (page: number, count: number, perPage: PerPage) =>
  Math.max(1, Math.min(page, Math.ceil(count / perPage)));

/**
 * The whole page, because a figure in its head opens the list under it at its record.
 * The words are there at once; the parts made of items follow.
 */
export default function ResearchDirectory({ items }: { items: Promise<ResearchItem[]> }) {
  const [changed, setChanged] = useState<ResearchItem[] | null>(null);
  const source = changed ?? items;

  const [filters, setFilters] = useState(NO_FILTERS);
  const [view, setView] = useState<RecordsView>("rows");
  const [page, setPage] = useState(1);
  const perPage = usePerPage();
  const [opened, setOpened] = useState<ResearchItem | null>(null);
  const [found, setFound] = useState<string | null>(null);
  const list = useRef<HTMLHeadingElement>(null);
  const groups = useRef<HTMLDivElement>(null);
  const start = useRef<HTMLSpanElement>(null);
  const grid = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!found) return;
    const timer = window.setTimeout(() => setFound(null), FOUND_MS);
    return () => clearTimeout(timer);
  }, [found]);

  const change = (some: Partial<Filters>) => {
    setFilters((now) => ({ ...now, ...some }));
    setPage(1);
  };

  /** On a phone the groups scroll sideways, and "All Research" may be out of sight. */
  const showGroup = () =>
    groups.current
      ?.querySelector(":checked")
      ?.scrollIntoView({ behavior: "instant", block: "nearest", inline: "nearest" });

  /** The button is gone once it is pressed, so the focus goes to the list's name. */
  const reset = () => {
    flushSync(() => change(NO_FILTERS));
    showGroup();
    list.current?.focus({ preventScroll: true });
  };

  /** A new page and the other view are read from their beginning, under the bar. */
  const toStart = () => {
    const mark = start.current;
    if (!mark) return;
    const stop = parseFloat(getComputedStyle(mark).scrollMarginTop);
    if (mark.getBoundingClientRect().top < stop) mark.scrollIntoView({ behavior: "instant" });
  };

  const show = (next: RecordsView) => {
    flushSync(() => setView(next));
    toStart();
  };

  const turn = (to: number, size = perPage) => {
    flushSync(() => {
      setPerPage(size);
      setPage(to);
    });
    grid.current?.focus({ preventScroll: true });
    toStart();
  };

  const goTo = (item: ResearchItem, all: ResearchItem[]) => {
    // The record must be on the page before the window moves to it.
    flushSync(() => {
      const shown = select(all, filters).includes(item) ? filters : NO_FILTERS;
      setFilters(shown);
      setPage(Math.floor(select(all, shown).indexOf(item) / perPage) + 1);
      setFound(item.id);
    });
    showGroup();
    const record = document.getElementById(item.id);
    record?.focus({ preventScroll: true });
    record?.closest("li")?.scrollIntoView({ behavior: "instant" });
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
            <div className="ui-actions">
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
          <Suspense fallback={<FigureWallLoading />}>
            <Wall source={source} onItem={goTo} />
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
            <div className="directory-filters">
              <div ref={groups}>
                <Choices
                  legend="Research group"
                  options={GROUPS}
                  value={filters.group}
                  onChange={(group) => change({ group })}
                />
              </div>
              <div className="directory-year">
                <Suspense fallback={<YearField years={[]} value={null} />}>
                  <Years source={source} value={filters.year} onChange={(year) => change({ year })} />
                </Suspense>
              </div>
            </div>
          }
          view={<RecordsViewSwitch value={view} onChange={show} />}
          count={
            <span ref={start} className="directory-start">
              <Suspense fallback="Loading the directory">
                <Count
                  source={source}
                  filters={filters}
                  page={view === "grid" ? page : null}
                  perPage={perPage}
                />
              </Suspense>
            </span>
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
              grid={grid}
              page={page}
              perPage={perPage}
              found={found}
              onTurn={turn}
              onOpen={setOpened}
              onEdit={edit}
              onReset={reset}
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

function Wall({
  source,
  onItem,
}: {
  source: Source;
  onItem: (item: ResearchItem, all: ResearchItem[]) => void;
}) {
  const all = useItems(source);
  return <FigureWall items={all} onItem={(item) => onItem(item, all)} />;
}

function Years({
  source,
  value,
  onChange,
}: {
  source: Source;
  value: number | null;
  onChange: (year: number | null) => void;
}) {
  const years = new Set(useItems(source).flatMap((item) => yearOf(item) ?? []));
  // Still named after its last item was deleted, for as long as it is chosen.
  if (value !== null) years.add(value);
  return <YearField years={[...years].sort((a, b) => b - a)} value={value} onChange={onChange} />;
}

function YearField({
  years,
  value,
  onChange,
}: {
  years: number[];
  value: number | null;
  onChange?: (year: number | null) => void;
}) {
  return (
    <SelectField
      label="Year"
      hideLabel
      value={value ?? ""}
      onChange={(event) => onChange?.(Number(event.target.value) || null)}
    >
      <option value="">All years</option>
      {years.map((year) => (
        <option key={year} value={year}>
          {year}
        </option>
      ))}
    </SelectField>
  );
}

function Count({
  source,
  filters,
  page,
  perPage,
}: {
  source: Source;
  filters: Filters;
  /** Null for the rows, which are all on one page. */
  page: number | null;
  perPage: PerPage;
}) {
  const count = select(useItems(source), filters).length;
  const range =
    page !== null && count > perPage && rangeOf(pageOf(page, count, perPage), perPage, count);
  return (
    <>
      Showing {range ? `${range} items` : countOf(count)}
      {filters.year !== null && ` from ${filters.year}`}
    </>
  );
}

function List({
  source,
  filters,
  view,
  grid,
  page,
  perPage,
  found,
  onTurn,
  onOpen,
  onEdit,
  onReset,
}: {
  source: Source;
  filters: Filters;
  view: RecordsView;
  /** Takes the focus when a page is turned, so the next Tab is its first record. */
  grid: RefObject<HTMLDivElement | null>;
  page: number;
  perPage: PerPage;
  found: string | null;
  onTurn: (page: number, perPage?: PerPage) => void;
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

  if (view === "grid") {
    const now = pageOf(page, items.length, perPage);
    return (
      <>
        <div
          ref={grid}
          className="directory-page"
          role="group"
          aria-label={`Research items, ${rangeOf(now, perPage, items.length)}`}
          tabIndex={-1}
        >
          <Records view="grid" shape="figure">
            {records(items.slice((now - 1) * perPage, now * perPage))}
          </Records>
        </div>
        <PaginationWithSize
          page={now}
          onChange={onTurn}
          count={items.length}
          sizes={PER_PAGE}
          size={perPage}
          onSize={(size) => onTurn(1, size)}
        />
      </>
    );
  }

  return byYear(items).map(([year, own]) => (
    <RecordGroup key={year} name={`${year ?? "No year"}`} count={countOf(own.length)}>
      <Records view="rows" shape="figure" label={`Research items, ${year ?? "no year"}`}>
        {records(own)}
      </Records>
    </RecordGroup>
  ));
}
