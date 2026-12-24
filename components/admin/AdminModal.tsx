"use client";

import React, { useRef, useState } from "react";
import { UNSAFE_PortalProvider } from "@react-aria/overlays";
import { Trash2 } from "lucide-react";
import Dialog from "@/components/ui/Dialog";
import { Button } from "@/components/ui/primitives";

interface AdminModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  onSave: () => void;
  isSaving?: boolean;
  onDelete?: () => void;
  isDeleting?: boolean;
  deleteConfirmMessage?: string;
}

/** The window around every admin form: save, cancel, and delete after a confirmation. */
export default function AdminModal({
  isOpen,
  onClose,
  title,
  children,
  onSave,
  isSaving = false,
  onDelete,
  isDeleting = false,
  deleteConfirmMessage = "Are you sure you want to delete this item? This action cannot be undone.",
}: AdminModalProps) {
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  const handleDelete = () => {
    onDelete?.();
    setIsDeleteOpen(false);
  };

  return (
    <>
      <Dialog
        open={isOpen}
        onClose={onClose}
        title={title}
        footer={
          <>
            {onDelete && (
              <Button danger data-start busy={isDeleting} onClick={() => setIsDeleteOpen(true)}>
                <Trash2 size={18} strokeWidth={1.75} aria-hidden />
                {isDeleting ? "Deleting..." : "Delete"}
              </Button>
            )}
            <Button onClick={onClose}>Cancel</Button>
            <Button primary busy={isSaving} onClick={onSave}>
              {isSaving ? "Saving..." : "Save Changes"}
            </Button>
          </>
        }
      >
        <HeroUiSheet>{children}</HeroUiSheet>
      </Dialog>

      <Dialog
        open={isOpen && isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        title="Confirm Delete"
        size="small"
        footer={
          <>
            <Button onClick={() => setIsDeleteOpen(false)}>Cancel</Button>
            <Button danger primary busy={isDeleting} onClick={handleDelete}>
              {isDeleting ? "Deleting..." : "Delete"}
            </Button>
          </>
        }
      >
        <p>{deleteConfirmMessage}</p>
      </Dialog>
    </>
  );
}

/**
 * Temporary, until the forms are rebuilt on components/ui/Fields.tsx: then replace
 * it with its children and delete `.ui-admin-sheet`. The HeroUI forms are drawn for
 * white, and their menus must open inside the dialog, since the page behind a modal
 * dialog cannot be pressed.
 */
function HeroUiSheet({ children }: { children: React.ReactNode }) {
  const sheet = useRef<HTMLDivElement>(null);
  return (
    <UNSAFE_PortalProvider getContainer={() => sheet.current?.closest("dialog") ?? null}>
      <div ref={sheet} className="ui-admin-sheet">
        {children}
      </div>
    </UNSAFE_PortalProvider>
  );
}
