"use client";

import Image from "next/image";
import { useState } from "react";
import AdminModal from "@/components/admin/AdminModal";
import AdminWrapper from "@/components/admin/AdminWrapper";
import NewsForm from "@/components/admin/forms/NewsForm";
import { deleteNewsItem, getNews, upsertNewsItem } from "@/lib/supabase/actions/news";
import { latest, type Story } from "@/components/news/stories";
import { ButtonLink, Frame, Section, TextLink } from "@/components/ui/primitives";
import "./news.css";

/** What the form edits: a stored item, or the start of a new one. */
type Draft = Partial<Story>;

/** The latest stories, read on the server, then read again here after an admin's change. */
export default function News({ initial }: { initial: Story[] }) {
  const [items, setItems] = useState(initial);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [editing, setEditing] = useState<Story | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleEdit = (item: Story) => {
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
      setItems(latest(await getNews()));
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
      setItems(latest(await getNews()));
      setIsModalOpen(false);
    } catch {
      alert("Error deleting news item");
    } finally {
      setIsDeleting(false);
    }
  };

  const [lead, ...rest] = items;

  return (
    <Section labelledBy="news-title" ground="deep" className="news">
      <div className="ui-wrap">
        <div>
          <AdminWrapper onEdit={handleAdd} label="Add" variant="add" position="header">
            <h2 id="news-title" className="ui-heading">
              Recently in AIMS
            </h2>
          </AdminWrapper>
        </div>

        {items.length === 0 && <p className="ui-lead news-empty">No news to show right now.</p>}

        {lead && (
          <article className="ui-reveal news-lead">
            <Photo item={lead} sizes="(min-width: 900px) 64vw, 92vw" />
            <div className="news-lead-text">
              <Meta item={lead} />
              <h3 className="ui-subheading">{lead.title}</h3>
              {lead.excerpt && <p className="ui-body">{lead.excerpt}</p>}
              <ReadMore item={lead} />
              <AdminWrapper onEdit={() => handleEdit(lead)} label="Edit News" position="row" />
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
                  <Photo item={item} sizes="(min-width: 900px) 210px, 30vw" />
                  <AdminWrapper onEdit={() => handleEdit(item)} label="Edit News" position="row" />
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

function Photo({ item, sizes }: { item: Story; sizes: string }) {
  return (
    <Frame className="news-photo">
      {/* The title beside it already names the story. */}
      {item.image_url && <Image src={item.image_url} alt="" fill sizes={sizes} />}
    </Frame>
  );
}

function Meta({ item }: { item: Story }) {
  return (
    <p className="news-meta">
      <span>{item.date}</span>
      {item.category && <span className="news-category">{item.category}</span>}
    </p>
  );
}

function ReadMore({ item }: { item: Story }) {
  return (
    <TextLink href={`/news/${item.slug}`} about={`about ${item.title}`}>
      Read more
    </TextLink>
  );
}
