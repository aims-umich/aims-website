"use client";

import { useEffect, useRef, useState } from "react";
import { CircleAlert } from "lucide-react";
import AdminModal from "@/components/admin/AdminModal";
import { signIn } from "@/components/admin/useIdentity";
import { FieldNote, FieldStack, TextField, UploadButton } from "@/components/ui/Fields";
import { TextButton } from "@/components/ui/primitives";
import { PictureError, toUpload } from "@/lib/images/scale";
import {
  addGalleryPhoto,
  removeGalleryPhoto,
  updateGalleryPhoto,
} from "@/lib/supabase/actions/gallery";
import { checkLink, type FieldErrors, LIMITS, type Refusal, type Result } from "@/lib/supabase/rules";
import type { GalleryItem } from "./photos";

/** The refusal is over the fields, and the button that led to it is under them. */
const bringIntoView = (element: HTMLElement | null) => element?.scrollIntoView({ block: "nearest" });

/**
 * Where a member of the lab adds a photo, or changes or deletes any of them. Admins have
 * their own form, which also chooses for the home page. Only there while it is open.
 */
export default function PhotoEditor({
  photo,
  onClose,
  onDone,
}: {
  /** The photo to change, or null for a new one. */
  photo: GalleryItem | null;
  onClose: () => void;
  /** After a change was made. */
  onDone: () => void;
}) {
  const [picture, setPicture] = useState<{ file: Blob; address: string } | null>(null);
  const [title, setTitle] = useState(photo?.title ?? "");
  const [url, setUrl] = useState(photo?.url ?? "");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [refusal, setRefusal] = useState<(Pick<Refusal, "message"> & { reason?: string }) | null>(null);
  const [busy, setBusy] = useState<"reading" | "saving" | "deleting" | null>(null);

  // It goes away as a whole, and a dialog that does so gives the focus back to nobody.
  const [opener] = useState(() => document.activeElement);
  useEffect(
    () => () => {
      if (opener instanceof HTMLElement) opener.focus();
    },
    [opener],
  );

  const address = useRef<string | null>(null);
  const show = (file: Blob) => {
    if (address.current) URL.revokeObjectURL(address.current);
    address.current = URL.createObjectURL(file);
    setPicture({ file, address: address.current });
  };
  useEffect(
    () => () => {
      if (address.current) URL.revokeObjectURL(address.current);
    },
    [],
  );

  const say = (key: string, message?: string) =>
    setErrors(({ [key]: _, ...others }) => (message ? { ...others, [key]: message } : others));

  const choose = async (file: File) => {
    setBusy("reading");
    try {
      show(await toUpload(file));
      say("file");
    } catch (error) {
      say("file", error instanceof PictureError ? error.message : "This file cannot be read.");
    } finally {
      setBusy(null);
    }
  };

  /** The same checks as on the server, which has the last word. */
  const titleError = (text: string) => {
    const { length } = text.trim();
    if (length === 0) return "Enter a title or caption.";
    if (length > LIMITS.caption)
      return `This is ${length} characters long. The most is ${LIMITS.caption}.`;
  };
  const urlError = (text: string) => {
    if (photo && text === (photo.url ?? "")) return undefined;
    const checked = checkLink(text);
    return "error" in checked ? checked.error : undefined;
  };

  const make = async (what: "saving" | "deleting", change: () => Promise<Result>) => {
    setBusy(what);
    setRefusal(null);
    try {
      const result = await change();
      if (result.ok) return onDone();
      setErrors(result.fields ?? {});
      setRefusal(result);
    } catch (error) {
      console.error("Error changing the gallery:", error);
      setRefusal({ message: "The site could not be reached. See whether the change was made before you try again." });
    } finally {
      setBusy(null);
    }
  };

  const save = () => {
    const wrong = {
      file: photo || picture ? undefined : (errors.file ?? "Choose a picture."),
      title: titleError(title),
      url: urlError(url),
    };
    const found = Object.entries(wrong).filter((one): one is [string, string] => Boolean(one[1]));
    setErrors(Object.fromEntries(found));
    setRefusal(null);
    if (found.length > 0) return;

    void make("saving", () => {
      if (photo) return updateGalleryPhoto(photo.id, { title, url });
      const body = new FormData();
      body.append("title", title);
      body.append("url", url);
      if (picture) body.append("file", picture.file, "photo");
      return addGalleryPhoto(body);
    });
  };

  const shown = picture?.address ?? photo?.src;
  return (
    <AdminModal
      isOpen
      onClose={onClose}
      title={photo ? "Edit photo" : "Add a photo"}
      onSave={save}
      isSaving={busy === "saving"}
      onDelete={photo ? () => void make("deleting", () => removeGalleryPhoto(photo.id)) : undefined}
      isDeleting={busy === "deleting"}
      deleteConfirmMessage="Delete this photo from the gallery? It disappears for everybody at once. An admin can restore it."
    >
      <FieldStack>
        {refusal && (
          <div ref={bringIntoView} className="life-refusal" role="alert">
            <CircleAlert size={17} strokeWidth={2} aria-hidden />
            <div>
              <p>{refusal.message}</p>
              {refusal.reason === "signed-out" && (
                <TextButton small onClick={() => void signIn()}>
                  Sign in again
                </TextButton>
              )}
            </div>
          </div>
        )}

        <div role="group" aria-labelledby="life-picture" className="ui-field">
          <span id="life-picture" className="ui-field-label">
            Photo{!photo && <span> (required)</span>}
          </span>
          {shown && (
            // A file of this browser, or a stored photo as it is on the wall.
            // eslint-disable-next-line @next/next/no-img-element
            <img src={shown} alt="The whole photo" className="life-chosen" />
          )}
          {!photo && (
            <div>
              <UploadButton
                accept="image/jpeg,image/png,image/webp,image/heic,image/heif"
                disabled={busy !== null}
                aria-describedby={errors.file ? "life-file-note" : undefined}
                onFile={choose}
              >
                {picture ? "Choose another photo" : "Choose a photo"}
              </UploadButton>
            </div>
          )}
          <FieldNote
            id="life-file"
            error={errors.file}
            hint={photo && "To show another picture, delete this photo and add a new one."}
          />
        </div>

        <TextField
          label="Title / Caption"
          required
          placeholder="Annual Lab BBQ"
          value={title}
          error={errors.title}
          hint={`${title.trim().length} of ${LIMITS.caption}`}
          onChange={({ target }) => {
            setTitle(target.value);
            const error = titleError(target.value);
            // Too long is said at once, and an error that is on the screen follows the text.
            say("title", errors.title || error?.startsWith("This ") ? error : undefined);
          }}
        />
        <TextField
          label="Link"
          placeholder="https://..."
          inputMode="url"
          autoComplete="off"
          spellCheck={false}
          value={url}
          error={errors.url}
          hint="Optional. Adds a link under the photo."
          onChange={({ target }) => {
            setUrl(target.value);
            say("url", errors.url && urlError(target.value));
          }}
          onBlur={() => say("url", urlError(url))}
        />
      </FieldStack>
    </AdminModal>
  );
}
