"use client";

import { ArrowDown } from "lucide-react";
import { useRouter } from "next/navigation";
import { Suspense, use, useRef, useState } from "react";
import { flushSync } from "react-dom";
import AdminModal from "@/components/admin/AdminModal";
import AdminWrapper from "@/components/admin/AdminWrapper";
import NewsForm from "@/components/admin/forms/NewsForm";
import { GroupGlyph } from "@/components/site/Glyphs";
import Bone from "@/components/ui/Bone";
import { Choices } from "@/components/ui/Choices";
import Directory from "@/components/ui/Directory";
import { SearchField } from "@/components/ui/Fields";
import PageHead from "@/components/ui/PageHead";
import { EmptyState } from "@/components/ui/parts";
import { Button, Section } from "@/components/ui/primitives";
import { Record, RecordBones, Records } from "@/components/ui/Records";
import { deleteNewsItem, getNews, upsertNewsItem } from "@/lib/supabase/actions/news";
import { byYear, type Category, countOf, matches, newestFirst, type Story } from "./stories";
import StoryPicture, { Dateline } from "./StoryPicture";
import Timeline, { TimelineLoading } from "./Timeline";
import "./newsroom.css";

const glyph = (id: "reactors" | "controls" | "computing") => (
  <GroupGlyph id={id} width={18} height={18} />
);
const CATEGORIES: { value: Category; label: string; icon?: React.ReactNode }[] = [
  { value: "all", label: "All News" },
  { value: "reactors", label: "Reactors", icon: glyph("reactors") },
  { value: "controls", label: "Controls", icon: glyph("controls") },
  { value: "computing", label: "Computing", icon: glyph("computing") },
  { value: "general", label: "General" },
];

type Filters = { category: Category; query: string };
const NO_FILTERS: Filters = { category: "all", query: "" };

const yearId = (year: number) => `news-${year}`;

/** The words of the page are there at once; what is made of stories follows. */
export default function Newsroom({ stories }: { stories: Promise<Story[]> }) {
  return (
    <Suspense fallback={<View stories={null} />}>
      <Loaded stories={stories} />
    </Suspense>
  );
}

function Loaded({ stories }: { stories: Promise<Story[]> }) {
  const sent = use(stories);
  /** Read again after an admin's change. */
  const [changed, setChanged] = useState<Story[] | null>(null);
  return (
    <View
      stories={newestFirst(changed ?? sent)}
      onChanged={async () => setChanged(await getNews())}
    />
  );
}

function View({
  stories,
  onChanged,
}: {
  /** Newest first; null while they are on their way. */
  stories: Story[] | null;
  onChanged?: () => Promise<void>;
}) {
  const router = useRouter();
  const [filters, setFilters] = useState(NO_FILTERS);
  const list = useRef<HTMLHeadingElement>(null);
  const { category, query } = filters;
  const shown = (stories ?? []).filter((story) => matches(story, category, query));

  const goTo = (year: number) => {
    // A year that the filters have emptied comes back first.
    if (!document.getElementById(yearId(year))) flushSync(() => setFilters(NO_FILTERS));
    const section = document.getElementById(yearId(year));
    section?.querySelector("h3")?.focus({ preventScroll: true });
    section?.scrollIntoView({ behavior: "instant" });
  };

  // ------------------------------------------------------------------- Admin

  const [editing, setEditing] = useState<Story | null>(null);
  const [draft, setDraft] = useState<object | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const add = () => {
    setEditing(null);
    setDraft({
      date: new Date().toLocaleDateString("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric",
      }),
      timestamp: Math.floor(Date.now() / 1000),
      category: "general",
      author: "AIMS Lab",
      featured: false,
    });
  };
  const edit = (story: Story) => {
    setEditing(story);
    setDraft(story);
  };

  const save = async () => {
    setIsSaving(true);
    try {
      await upsertNewsItem(draft);
      await onChanged?.();
      setDraft(null);
    } catch {
      alert("Error saving news");
    } finally {
      setIsSaving(false);
    }
  };

  const remove = async () => {
    if (!editing) return;
    setIsDeleting(true);
    try {
      await deleteNewsItem(editing.id);
      await onChanged?.();
      setDraft(null);
    } catch {
      alert("Error deleting news item");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <>
      <PageHead
        title="Latest News"
        admin={
          stories && <AdminWrapper onEdit={add} label="Add" variant="add" position="header" />
        }
        meta={
          stories?.length !== 0 && (
            <nav aria-label="News by year">
              <ul className="ui-rows newsroom-years">
                {stories
                  ? byYear(stories).map(([year, own]) => (
                      <li key={year}>
                        <button type="button" onClick={() => goTo(year)}>
                          {year}
                          <span>{countOf(own.length)}</span>
                          <ArrowDown size={18} strokeWidth={1.75} aria-hidden />
                        </button>
                      </li>
                    ))
                  : [0, 1, 2, 3].map((i) => (
                      <li key={i}>
                        <button type="button" disabled aria-label="Loading">
                          <Bone lines={1} className="ui-bone-short" />
                        </button>
                      </li>
                    ))}
              </ul>
            </nav>
          )
        }
        visual={
          stories === null ? (
            <TimelineLoading />
          ) : (
            stories.length > 0 && <Timeline stories={stories} />
          )
        }
      />

      <Section labelledBy="news-list" aria-busy={stories === null}>
        <h2 ref={list} id="news-list" tabIndex={-1} className="sr-only">
          All news
        </h2>
        <Directory
          search={
            <SearchField
              label="Search news"
              hideLabel
              placeholder="Search news..."
              value={query}
              onChange={(event) => setFilters({ category, query: event.target.value })}
            />
          }
          filters={
            <Choices
              legend="Category"
              options={CATEGORIES}
              value={category}
              onChange={(next) => setFilters({ category: next, query })}
            />
          }
          count={
            stories === null ? (
              "Loading news"
            ) : (
              <>
                Showing {countOf(shown.length)}
                {category !== "all" && ` in ${category}`}
                {query && ` matching "${query}"`}
              </>
            )
          }
        >
          {stories === null && (
            <Records shape="figure">
              <RecordBones count={5} />
            </Records>
          )}

          {/* The read action also answers with an empty list when the database cannot be reached. */}
          {stories?.length === 0 && (
            <EmptyState
              title="No news to show right now."
              action={<Button onClick={() => router.refresh()}>Try again</Button>}
            />
          )}

          {stories && stories.length > 0 && shown.length === 0 && (
            <EmptyState
              title="No news articles found"
              action={
                <Button
                  onClick={() => {
                    setFilters(NO_FILTERS);
                    // The button is gone once it is pressed.
                    list.current?.focus({ preventScroll: true });
                  }}
                >
                  Reset Filters
                </Button>
              }
            >
              We couldn&apos;t find any news articles matching your current filters.
            </EmptyState>
          )}

          {byYear(shown).map(([year, own]) => (
            <section key={year} id={yearId(year)} className="newsroom-year" aria-label={`${year}`}>
              <div className="newsroom-year-name">
                <div>
                  <h3 className="ui-title" tabIndex={-1}>
                    {year}
                  </h3>
                  <p className="ui-caption">{countOf(own.length)}</p>
                </div>
              </div>
              <Records shape="figure" label={`News, ${year}`}>
                {own.map((story) => (
                  <Record
                    key={story.id}
                    level={4}
                    title={story.title}
                    href={`/news/${story.slug}`}
                    media={
                      story.image_url && (
                        <StoryPicture story={story} sizes="(min-width: 900px) 23vw, 124px" />
                      )
                    }
                    admin={<AdminWrapper onEdit={() => edit(story)} label="Edit Item" />}
                  >
                    <Dateline story={story} />
                    {story.excerpt && <p>{story.excerpt}</p>}
                  </Record>
                ))}
              </Records>
            </section>
          ))}
        </Directory>
      </Section>

      <AdminModal
        isOpen={draft !== null}
        onClose={() => setDraft(null)}
        title={editing ? "Edit News Item" : "Add News Item"}
        onSave={save}
        isSaving={isSaving}
        onDelete={editing ? remove : undefined}
        isDeleting={isDeleting}
      >
        <NewsForm initialData={draft} onChange={setDraft} />
      </AdminModal>
    </>
  );
}
