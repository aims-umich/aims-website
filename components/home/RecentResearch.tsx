"use client";

import Image from "next/image";
import { FileText } from "lucide-react";
import { useEffect, useState } from "react";
import AdminModal from "@/components/admin/AdminModal";
import AdminWrapper from "@/components/admin/AdminWrapper";
import ResearchForm from "@/components/admin/forms/ResearchForm";
import { GroupGlyph } from "@/components/site/Glyphs";
import type { GroupId } from "@/components/site/nav";
import {
  getHomepageRecentResearch,
  upsertHomepageRecentResearch,
} from "@/lib/supabase/actions/homepage";
import Bone from "./Bone";
import { ButtonLink, Section, SectionHead } from "./ui";
import "./recent-research.css";

type Paper = {
  title: string;
  group_name: string | null;
  authors: string[] | string | null;
  journal: string | null;
  year: number | string | null;
  doi: string | null;
  abstract: string | null;
  image_url: string | null;
  pdf_url: string | null;
};

const GROUPS = new Set<string>(["reactors", "computing", "controls", "software"]);
const isGroup = (name: string): name is GroupId => GROUPS.has(name);

/** The bare identifier, however it was typed, or null when it is not a DOI. */
const parseDoi = (text: string) =>
  text
    .trim()
    .replace(/^(https?:\/\/(dx\.)?doi\.org\/|doi:\s*)/i, "")
    .match(/^10\.\d{4,9}\/\S+$/)?.[0] ?? null;

export default function RecentResearch() {
  const [paper, setPaper] = useState<Paper | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [draft, setDraft] = useState<Partial<Paper>>({});
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    getHomepageRecentResearch()
      .then(setPaper, () => {})
      .finally(() => setIsLoading(false));
  }, []);

  const handleEdit = () => {
    // Before the paper arrives the form would be blank, and saving it would add a second record.
    if (isLoading) return;
    setDraft(paper ?? {});
    setIsModalOpen(true);
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await upsertHomepageRecentResearch(draft);
      const saved: Paper | null = await getHomepageRecentResearch();
      if (saved) setPaper(saved);
      setIsModalOpen(false);
    } catch {
      alert("Error saving research");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Section labelledBy="recent-research-title" className="paper" aria-busy={isLoading}>
      <SectionHead
        className="paper-head"
        heading={
          <AdminWrapper onEdit={handleEdit} label="Edit" position="header">
            <h2 id="recent-research-title" className="ui-heading">
              Recent Research
            </h2>
          </AdminWrapper>
        }
      >
        <p className="ui-body">
          Explore our latest publication that showcases our cutting-edge research in nuclear
          engineering and computational science.
        </p>
      </SectionHead>

      {paper ? (
        <Record paper={paper} />
      ) : isLoading ? (
        <Loading />
      ) : (
        <p className="ui-wrap ui-lead paper-empty">No paper is featured right now.</p>
      )}

      <div className="ui-wrap paper-foot">
        <ButtonLink href="/research">View Research Directory</ButtonLink>
      </div>

      <AdminModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Edit Featured Research"
        onSave={handleSave}
        isSaving={isSaving}
      >
        <ResearchForm initialData={draft} onChange={setDraft} hideRecentCheckbox={true} />
      </AdminModal>
    </Section>
  );
}

function Record({ paper }: { paper: Paper }) {
  const authors = Array.isArray(paper.authors) ? paper.authors.join(", ") : paper.authors;
  const doi = paper.doi ? parseDoi(paper.doi) : null;
  const group = paper.group_name;

  return (
    <article>
      <div className="ui-wrap ui-halves paper-body">
        {paper.image_url && (
          <div className="paper-plate">
            <Image
              src={paper.image_url}
              alt={`Figure from the paper: ${paper.title}`}
              fill
              sizes="(min-width: 900px) 48vw, 100vw"
            />
          </div>
        )}
        <div className="paper-record">
          <h3 className="ui-subheading">{paper.title}</h3>
          <dl>
            <Fact name="Authors">{authors || "AIMS Lab"}</Fact>
            <Fact name="Journal">{paper.journal}</Fact>
            <Fact name="Year">{paper.year}</Fact>
            <Fact name="DOI">
              {doi ? (
                <a href={`https://doi.org/${doi}`} target="_blank" rel="noopener noreferrer">
                  {/* On narrow screens it breaks after the publisher's prefix. */}
                  {doi.slice(0, doi.indexOf("/") + 1)}
                  <wbr />
                  {doi.slice(doi.indexOf("/") + 1)}
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              ) : (
                paper.doi
              )}
            </Fact>
            <Fact name="Group">
              {group && (
                <span className="paper-group">
                  {isGroup(group) && <GroupGlyph id={group} width={20} height={20} />}
                  <span>{group}</span>
                </span>
              )}
            </Fact>
          </dl>
          {paper.pdf_url && (
            <a
              href={paper.pdf_url}
              target="_blank"
              rel="noopener noreferrer"
              className="ui-button ui-button-primary"
            >
              <FileText size={18} strokeWidth={1.75} aria-hidden />
              Read Paper
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          )}
        </div>
      </div>
      {paper.abstract && <Abstract text={paper.abstract} />}
    </article>
  );
}

function Fact({ name, children }: { name: string; children: React.ReactNode }) {
  if (!children) return null;
  return (
    <div>
      <dt>{name}</dt>
      <dd>{children}</dd>
    </div>
  );
}

/** Set in columns, as in print. Phones get the opening lines and a way to the rest. */
function Abstract({ text }: { text: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="ui-wrap paper-abstract">
      <h4 className="ui-label">Abstract</h4>
      <div>
        <p id="paper-abstract" data-open={open || undefined}>
          {text}
        </p>
        <button
          type="button"
          className="ui-link"
          aria-expanded={open}
          aria-controls="paper-abstract"
          onClick={() => setOpen(!open)}
        >
          <span>{open ? "Show less" : "Show full abstract"}</span>
        </button>
      </div>
    </div>
  );
}

/** The same boxes as a loaded paper, so nothing moves when it arrives. */
function Loading() {
  return (
    <>
      <p role="status" className="sr-only">
        Loading the paper
      </p>
      <div className="ui-wrap ui-halves paper-body">
        <div className="paper-plate" data-loading />
        <div className="paper-record">
          <p className="ui-subheading">
            <Bone lines={4} />
          </p>
          <div className="paper-record-loading">
            <Bone />
          </div>
        </div>
      </div>
      <div className="ui-wrap paper-abstract">
        <p className="ui-label">Abstract</p>
        <div className="paper-abstract-loading">
          <Bone lines={8} />
        </div>
      </div>
    </>
  );
}
