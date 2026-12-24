"use client";

import { useState } from "react";
import AdminModal from "@/components/admin/AdminModal";
import MemberForm from "@/components/admin/forms/MemberForm";
import { splitList } from "@/components/admin/forms/shared";
import { deleteMember, upsertMember } from "@/lib/supabase/actions/members";
import type { Member } from "./member";

/** The form keeps the lists it has not touched as text. */
type ListField = "interests" | "education" | "degrees";
type Draft = Omit<Partial<Member>, ListField> & {
  [Key in ListField]?: string[] | string | null;
};

const toList = (value: Draft[ListField], separator: "," | "\n") =>
  typeof value === "string" ? splitList(value, separator) : (value ?? []);

const newMember = (): Draft => ({
  status: "Graduate",
  joined_date: new Date().toLocaleDateString("en-US", { month: "long", year: "numeric" }),
});

/**
 * The window in which an admin adds, edits or deletes a member. Render `editor`
 * once, and call `edit` with a member, or with nothing to add one.
 */
export function useMemberEditor({
  onSaved,
  onDeleted,
}: {
  onSaved: (slug: string | undefined) => void;
  onDeleted: () => void;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [draft, setDraft] = useState<Draft>({});
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const edit = (member?: Member) => {
    setEditingId(member?.id ?? null);
    setDraft(member ?? newMember());
    setIsOpen(true);
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await upsertMember({
        ...draft,
        interests: toList(draft.interests, ","),
        education: toList(draft.education, "\n"),
        degrees: toList(draft.degrees, "\n"),
      });
      setIsOpen(false);
      onSaved(draft.slug);
    } catch {
      alert("Error saving member");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!editingId) return;
    setIsDeleting(true);
    try {
      await deleteMember(editingId);
      setIsOpen(false);
      onDeleted();
    } catch {
      alert("Error deleting member");
    } finally {
      setIsDeleting(false);
    }
  };

  const editor = (
    <AdminModal
      isOpen={isOpen}
      onClose={() => setIsOpen(false)}
      title={editingId ? "Edit Member Profile" : "Add New Member"}
      onSave={handleSave}
      isSaving={isSaving}
      onDelete={editingId ? handleDelete : undefined}
      isDeleting={isDeleting}
    >
      <MemberForm initialData={draft} onChange={setDraft} />
    </AdminModal>
  );

  return { edit, editor };
}
