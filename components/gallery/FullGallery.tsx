"use client";

import { Maximize2 } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { type CSSProperties, Fragment, Suspense, use, useEffect, useRef, useState } from "react";
import AdminModal from "@/components/admin/AdminModal";
import AdminWrapper from "@/components/admin/AdminWrapper";
import GalleryForm from "@/components/admin/forms/GalleryForm";
import type { Photo } from "@/components/home/Gallery";
import Bone from "@/components/ui/Bone";
import PageHead from "@/components/ui/PageHead";
import { EmptyState } from "@/components/ui/parts";
import { Button, Section, TextLink } from "@/components/ui/primitives";
import { deleteGalleryItem, upsertGalleryItem } from "@/lib/supabase/actions/media";
import { type GalleryItem, type GalleryPhoto, rowEnds, type Size, TYPICAL } from "./photos";
import PhotoViewer from "./PhotoViewer";
// The viewer and the button on a photo are the home page's.
import "@/components/home/gallery.css";
import "./gallery.css";

/** What the form edits: a stored photo, or the start of a new one. */
type Draft = Partial<GalleryItem>;

/** The words of the page are there at once; the photos follow. */
export default function FullGallery({ photos }: { photos: Promise<GalleryPhoto[]> }) {
  const router = useRouter();
  const [draft, setDraft] = useState<Draft | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const save = async () => {
    setIsSaving(true);
    try {
      await upsertGalleryItem(draft);
      setDraft(null);
      router.refresh();
    } catch {
      alert("Error saving gallery item");
    } finally {
      setIsSaving(false);
    }
  };

  const remove = async () => {
    if (!draft?.id) return;
    setIsDeleting(true);
    try {
      await deleteGalleryItem(draft.id);
      setDraft(null);
      router.refresh();
    } catch {
      alert("Error deleting gallery item");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <>
      <PageHead
        title="The Gallery"
        intro="Showcasing some of our favorite moments!"
        admin={
          <AdminWrapper
            onEdit={() => setDraft({ is_homepage: false })}
            label="Add"
            variant="add"
            position="header"
          />
        }
      />

      <Section labelledBy="page-title" className="life-gallery">
        <div className="ui-wrap">
          <Suspense fallback={<WallLoading />}>
            <Wall photos={photos} onEdit={setDraft} />
          </Suspense>
        </div>
      </Section>

      <AdminModal
        isOpen={draft !== null}
        onClose={() => setDraft(null)}
        title={draft?.id ? "Edit Gallery Image" : "Add Gallery Image"}
        onSave={save}
        isSaving={isSaving}
        onDelete={draft?.id ? remove : undefined}
        isDeleting={isDeleting}
      >
        {/* The form reports only its own fields. The rest is kept, above all the id:
            without it, saving an edit would add a second photo. */}
        <GalleryForm
          initialData={draft ?? {}}
          onChange={(fields: Draft) => setDraft((now) => ({ ...now, ...fields }))}
        />
      </AdminModal>
    </>
  );
}

function Wall({
  photos: sent,
  onEdit,
}: {
  photos: Promise<GalleryPhoto[]>;
  onEdit: (item: GalleryItem) => void;
}) {
  const router = useRouter();
  /** Shapes of the photos that have loaded, by address, for when the server could not tell. */
  const [measured, setMeasured] = useState<Record<string, Size>>({});
  const [viewing, setViewing] = useState<number | null>(null);
  const opens = useRef<(HTMLButtonElement | null)[]>([]);
  const seen = useRef<number | null>(null);

  // Back on the wall at the photo last seen, not at the one first opened. The viewer has
  // closed by the time this runs, and has given the focus back to the latter.
  useEffect(() => {
    if (viewing === null && seen.current !== null) opens.current[seen.current]?.focus();
    seen.current = viewing;
  }, [viewing]);

  const stored = use(sent);
  const photos = stored.map(({ item, size }): Photo => {
    const caption = item.title?.trim() ?? "";
    return {
      id: item.id,
      src: item.src,
      caption,
      alt: caption || "Photo from the lab gallery",
      url: item.url,
      item,
      ...(size ?? measured[item.src] ?? TYPICAL),
    };
  });
  const ends = rowEnds(photos.map(({ width, height }) => width / height));

  if (photos.length === 0)
    return (
      <EmptyState
        title="No photos to show right now."
        action={<Button onClick={() => router.refresh()}>Try again</Button>}
      />
    );

  return (
    <>
      <div className="life-wall">
        {photos.map((photo, i) => (
          <Fragment key={photo.id}>
            <figure style={shape(photo)}>
              <AdminWrapper onEdit={() => onEdit(stored[i].item)} label="Edit Image">
                <button
                  ref={(element) => {
                    opens.current[i] = element;
                  }}
                  type="button"
                  className="gallery-open"
                  aria-haspopup="dialog"
                  onClick={() => setViewing(i)}
                >
                  <Image
                    src={photo.src}
                    alt={photo.alt}
                    width={photo.width}
                    height={photo.height}
                    sizes="(min-width: 620px) 50vw, 100vw"
                    loading={i < 3 ? "eager" : undefined}
                    onLoad={({ currentTarget: { naturalWidth: width, naturalHeight: height } }) => {
                      if (height)
                        setMeasured((now) =>
                          now[photo.src] ? now : { ...now, [photo.src]: { width, height } },
                        );
                    }}
                  />
                  <span className="gallery-open-mark" aria-hidden>
                    <Maximize2 size={17} strokeWidth={1.75} />
                  </span>
                </button>
              </AdminWrapper>
              {(photo.caption || photo.url) && (
                <figcaption>
                  {photo.caption}
                  {photo.url && (
                    <div>
                      <TextLink href={photo.url} about={photo.caption && `for: ${photo.caption}`}>
                        Visit link
                      </TextLink>
                    </div>
                  )}
                </figcaption>
              )}
            </figure>
            {ends[i] && <span className="life-row-end" data-walls={ends[i]} aria-hidden />}
          </Fragment>
        ))}
      </div>
      <PhotoViewer
        photos={photos}
        index={viewing}
        onShow={setViewing}
        onClose={() => setViewing(null)}
      />
    </>
  );
}

const shape = ({ width, height }: Size) => ({ "--ratio": width / height }) as CSSProperties;

/** Shapes to hold the first screens with until the photos are known. */
const LOADING: Size[] = [16 / 9, 3 / 4, 4 / 3, 4 / 3, 16 / 9, 3 / 4, 4 / 3, 16 / 9].map((ratio) => ({
  width: ratio,
  height: 1,
}));

function WallLoading() {
  const ends = rowEnds(LOADING.map(({ width }) => width));
  return (
    <div className="life-wall">
      <p className="sr-only" role="status">
        Loading photos
      </p>
      {LOADING.map((size, i) => (
        <Fragment key={i}>
          <figure style={shape(size)}>
            <div className="life-blank">
              <Bone />
            </div>
            <figcaption>
              <Bone lines={1} />
            </figcaption>
          </figure>
          {ends[i] && <span className="life-row-end" data-walls={ends[i]} aria-hidden />}
        </Fragment>
      ))}
    </div>
  );
}
