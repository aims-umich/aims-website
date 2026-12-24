"use client";

import { useState } from "react";
import AdminModal from "@/components/admin/AdminModal";
import AdminWrapper from "@/components/admin/AdminWrapper";
import ProjectForm from "@/components/admin/forms/ProjectForm";
import Bone from "@/components/ui/Bone";
import { EmptyState } from "@/components/ui/parts";
import { Section, TextLink } from "@/components/ui/primitives";
import { deleteProject, getProjectsByGroup, upsertProject } from "@/lib/supabase/actions/projects";
import type { ResearchGroup } from "./content";

type Project = {
  id: string;
  title: string;
  link: string | null;
  group_name: string;
  is_wip: boolean | null;
};

/** What the form edits: a stored project, or the start of a new one. */
type Draft = Partial<Project>;

const heading = (
  <h2 id="projects-title" className="ui-heading">
    Recent Funded and Ongoing Projects
  </h2>
);

/** The group's projects, read on the server, then read again here after an admin's change. */
export default function Projects({
  group,
  initial,
}: {
  group: ResearchGroup;
  initial: Project[];
}) {
  const [projects, setProjects] = useState(initial);
  const [draft, setDraft] = useState<Draft>({});
  const [editing, setEditing] = useState<Project | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const open = (project: Project | null) => {
    setEditing(project);
    setDraft(project ?? { group_name: group });
    setIsModalOpen(true);
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await upsertProject(draft);
      setProjects(await getProjectsByGroup(group));
      setIsModalOpen(false);
    } catch {
      alert("Error saving project");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!editing) return;
    setIsDeleting(true);
    try {
      await deleteProject(editing.id);
      setProjects(await getProjectsByGroup(group));
      setIsModalOpen(false);
    } catch {
      alert("Error deleting project");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <Section labelledBy="projects-title" pad>
      <div className="ui-wrap">
        <AdminWrapper
          onEdit={() => open(null)}
          variant="add"
          position="header"
          label="Add Project"
        >
          {heading}
        </AdminWrapper>

        {projects.length === 0 ? (
          <div className="groups-list">
            <EmptyState title="No projects found for this group." />
          </div>
        ) : (
          <ul className="ui-rows groups-list">
            {projects.map((project) => (
              <li key={project.id} className="groups-project">
                <h3 className="ui-row-title">{project.title}</h3>
                <FurtherRead project={project} />
                <AdminWrapper onEdit={() => open(project)} position="inline" label="Edit" />
              </li>
            ))}
          </ul>
        )}
      </div>

      <AdminModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editing ? "Edit Project" : "Add Project"}
        onSave={handleSave}
        isSaving={isSaving}
        onDelete={editing ? handleDelete : undefined}
        isDeleting={isDeleting}
      >
        <ProjectForm initialData={draft} onChange={setDraft} />
      </AdminModal>
    </Section>
  );
}

/** Where the project is written up, or that it is not yet. */
function FurtherRead({ project: { title, link, is_wip } }: { project: Project }) {
  if (is_wip) return <p className="groups-project-note">Work in progress</p>;
  // Keeps the column, so an Edit button after it stays in its own.
  if (!link) return <span />;
  const site = URL.canParse(link) && new URL(link).hostname.replace(/^www\./, "");
  return (
    <p className="groups-project-note">
      <TextLink href={link} about={`about ${title}`}>
        Further read
      </TextLink>
      {site && <span>{site}</span>}
    </p>
  );
}

/** The same rows while the projects are on their way. */
export function ProjectsLoading() {
  return (
    <Section labelledBy="projects-title" pad aria-busy>
      <div className="ui-wrap">
        {heading}
        <p role="status" className="sr-only">
          Loading projects
        </p>
        <ul className="ui-rows groups-list" aria-hidden>
          {Array.from({ length: 8 }, (_, i) => (
            <li key={i} className="groups-project" data-loading>
              <div className="ui-row-title">
                <Bone lines={2} />
              </div>
              <p className="groups-project-note">
                <Bone lines={1} className="ui-bone-short" />
              </p>
            </li>
          ))}
        </ul>
      </div>
    </Section>
  );
}
