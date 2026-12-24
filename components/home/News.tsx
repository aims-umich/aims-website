"use client";

import Image from "next/image";
import { type ReactNode, useEffect, useState } from "react";
import AdminModal from "@/components/admin/AdminModal";
import AdminWrapper from "@/components/admin/AdminWrapper";
import NewsForm from "@/components/admin/forms/NewsForm";
import { deleteNewsItem, getNews, upsertNewsItem } from "@/lib/supabase/actions/news";
import Bone from "@/components/ui/Bone";
import { ButtonLink, Frame, Section, TextLink } from "@/components/ui/primitives";
import "./news.css";

type NewsItem = {
  id: string;
  slug: string;
  title: string;
  excerpt: string | null;
  category: string | null;
  /** Written out by the editor, and shown as written. */
  date: string;
  timestamp: number;
  image_url: string | null;
};

/** What the form edits: a stored item, or the start of a new one. */
type Draft = Partial<NewsItem> & { author?: string; featured?: boolean };

const SHOWN = 5;

async function loadNews(): Promise<NewsItem[]> {
  const items: NewsItem[] = await getNews();
  return [...items].sort((a, b) => b.timestamp - a.timestamp).slice(0, SHOWN);
}

export default function News() {
  const [items, setItems] = useState<NewsItem[] | null>(null);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [editing, setEditing] = useState<NewsItem | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    loadNews().then(setItems, () => setItems([]));
  }, []);

  const handleEdit = (item: NewsItem) => {
    setEditing(item);
    setDraft(item);
    setIsModalOpen(true);
  };

  const handleAdd = () => {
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
    setIsModalOpen(true);
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await upsertNewsItem(draft);
      setItems(await loadNews());
      setIsModalOpen(false);
    } catch {
      alert("Error saving news");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!editing?.id) return;
    setIsDeleting(true);
    try {
      await deleteNewsItem(editing.id);
      setItems(await loadNews());
      setIsModalOpen(false);
    } catch {
      alert("Error deleting news item");
    } finally {
      setIsDeleting(false);
    }
  };

  const [lead, ...rest] = items ?? [];

  return (
    <Section labelledBy="news-title" ground="deep" className="news" aria-busy={items === null}>
      <div className="ui-wrap">
        <div>
          <AdminWrapper onEdit={handleAdd} label="Add" variant="add" position="header">
            <h2 id="news-title" className="ui-heading">
              Recently in AIMS
            </h2>
          </AdminWrapper>
        </div>

        {items === null && <Loading />}
        {items?.length === 0 && <p className="ui-lead news-empty">No news to show right now.</p>}

        {lead && (
          <article className="ui-reveal news-lead">
            {/* Around the photo only, so the edit button never covers the title. */}
            <AdminWrapper onEdit={() => handleEdit(lead)} label="Edit News">
              <Photo item={lead} sizes="(min-width: 900px) 64vw, 92vw" />
            </AdminWrapper>
            <div className="news-lead-text">
              <Meta item={lead} />
              <h3 className="ui-subheading">{lead.title}</h3>
              {lead.excerpt && <p className="ui-body">{lead.excerpt}</p>}
              <ReadMore item={lead} />
            </div>
          </article>
        )}

        {rest.length > 0 && (
          <ul className="ui-rows news-rows">
            {rest.map((item) => (
              <li key={item.id}>
                <article className="ui-reveal news-row">
                  <Meta item={item} />
                  <div className="news-row-text">
                    <h3>{item.title}</h3>
                    {item.excerpt && <p>{item.excerpt}</p>}
                  </div>
                  <ReadMore item={item} />
                  <Photo item={item} sizes="(min-width: 900px) 210px, 30vw">
                    <AdminWrapper onEdit={() => handleEdit(item)} label="Edit News" />
                  </Photo>
                </article>
              </li>
            ))}
          </ul>
        )}

        <div className="news-foot">
          <ButtonLink href="/news">View All News</ButtonLink>
        </div>
      </div>

      <AdminModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editing ? "Edit News Item" : "Add News Item"}
        onSave={handleSave}
        isSaving={isSaving}
        onDelete={editing?.id ? handleDelete : undefined}
        isDeleting={isDeleting}
      >
        <NewsForm initialData={draft} onChange={setDraft} />
      </AdminModal>
    </Section>
  );
}

function Photo({ item, sizes, children }: { item: NewsItem; sizes: string; children?: ReactNode }) {
  return (
    <Frame className="news-photo">
      {/* The title beside it already names the story. */}
      {item.image_url && <Image src={item.image_url} alt="" fill sizes={sizes} />}
      {children}
    </Frame>
  );
}

function Meta({ item }: { item: NewsItem }) {
  return (
    <p className="news-meta">
      <span>{item.date}</span>
      {item.category && <span className="news-category">{item.category}</span>}
    </p>
  );
}

function ReadMore({ item }: { item: NewsItem }) {
  return (
    <TextLink href={`/news/${item.slug}`} about={`about ${item.title}`}>
      Read more
    </TextLink>
  );
}

/** The same boxes as the loaded section, so nothing moves when the news arrives. */
function Loading() {
  return (
    <>
      <p role="status" className="sr-only">
        Loading news
      </p>
      <div className="news-lead" data-loading>
        <div className="ui-frame news-photo">
          <Bone />
        </div>
        <div className="news-lead-text">
          <p className="news-meta">
            <Bone lines={1} />
          </p>
          <p className="ui-subheading">
            <Bone lines={2} />
          </p>
          <p className="ui-body">
            <Bone lines={4} />
          </p>
        </div>
      </div>
      <ul className="ui-rows news-rows" aria-hidden>
        {Array.from({ length: SHOWN - 1 }, (_, i) => (
          <li key={i}>
            <div className="news-row" data-loading>
              <p className="news-meta">
                <Bone lines={1} />
              </p>
              <div className="news-row-text">
                <Bone lines={2} />
              </div>
              <div className="ui-frame news-photo">
                <Bone />
              </div>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
