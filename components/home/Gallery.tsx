"use client";

import Image from "next/image";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Maximize2 } from "lucide-react";
import AdminModal from "@/components/admin/AdminModal";
import AdminWrapper from "@/components/admin/AdminWrapper";
import GalleryForm from "@/components/admin/forms/GalleryForm";
import { getAdminStatus } from "@/lib/supabase/actions";
import {
  deleteGalleryItem,
  getHomepageGalleryItems,
  upsertGalleryItem,
} from "@/lib/supabase/actions/media";
import GalleryViewer from "./GalleryViewer";
import { rowHeight, splitIntoRows, type RowRules } from "./gallery-rows";
import { ButtonLink, Section, TextLink } from "@/components/ui/primitives";
import "./gallery.css";

type Item = { id: string; src: string; title: string | null; url?: string | null };

export type Photo = {
  id: string;
  src: string;
  caption: string;
  alt: string;
  url?: string | null;
  width: number;
  height: number;
  item: Item;
};

type Size = { width: number; height: number };

/** Shapes to hold the space with until the photos are measured. */
const TYPICAL: Size[] = [16 / 9, 3 / 4, 4 / 3, 16 / 9, 4 / 3, 16 / 9, 3 / 4, 4 / 3].map(
  (ratio) => ({ width: ratio * 1000, height: 1000 }),
);

const rulesFor = (width: number): RowRules =>
  width < 620
    ? { width, gap: 0, target: width, tallest: 480, narrowest: width }
    : {
        width,
        gap: 20,
        target: Math.min(430, width * 0.32),
        tallest: 560,
        narrowest: 210,
      };

/** The stored rows carry no dimensions, so each photo is loaded once to measure it. */
function measure(src: string) {
  return new Promise<Size>((resolve) => {
    const image = new window.Image();
    image.onload = () => resolve({ width: image.naturalWidth, height: image.naturalHeight });
    image.onerror = () => resolve({ width: 1500, height: 1000 });
    image.src = src;
  });
}

export default function Gallery() {
  // null until the first answer arrives.
  const [items, setItems] = useState<Item[] | null>(null);
  const [sizes, setSizes] = useState<Record<string, Size>>({});
  const [near, setNear] = useState(false);
  const [width, setWidth] = useState(0);
  const [viewing, setViewing] = useState<number | null>(null);
  const wall = useRef<HTMLDivElement>(null);

  const [isAdmin, setIsAdmin] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [formData, setFormData] = useState<any>(null);

  const fetchImages = async () => {
    setItems(await getHomepageGalleryItems());
  };

  useEffect(() => {
    let live = true;
    getHomepageGalleryItems().then(
      (data) => live && setItems(data),
      () => live && setItems([]),
    );
    // Asked once here, so visitors do not send one request per photo.
    getAdminStatus().then(
      (admin) => live && setIsAdmin(admin),
      () => {},
    );
    return () => {
      live = false;
    };
  }, []);

  useEffect(() => {
    if (!wall.current) return;
    const resize = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    resize.observe(wall.current);
    // Far enough ahead that the rows are settled before anyone sees them.
    const approach = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setNear(true);
        approach.disconnect();
      },
      { rootMargin: "250% 0px" },
    );
    approach.observe(wall.current);
    return () => {
      resize.disconnect();
      approach.disconnect();
    };
  }, []);

  useEffect(() => {
    if (!near || !items) return;
    let live = true;
    const wanted = [...new Set(items.map((item) => item.src))];
    Promise.all(wanted.map(async (src) => [src, await measure(src)] as const)).then(
      (measured) => live && setSizes(Object.fromEntries(measured)),
    );
    return () => {
      live = false;
    };
  }, [near, items]);

  /** null while loading; every photo appears at once, already in its place. */
  const photos = useMemo<Photo[] | null>(() => {
    if (!items || items.some((item) => !sizes[item.src])) return null;
    return items.map((item) => {
      const caption = item.title?.trim() ?? "";
      return {
        id: item.id,
        src: item.src,
        caption,
        alt: caption || "Photo from the lab gallery",
        url: item.url,
        item,
        ...sizes[item.src],
      };
    });
  }, [items, sizes]);

  const handleAdd = () => {
    setFormData({ is_homepage: true });
    setIsModalOpen(true);
  };

  const handleEdit = (item: Item) => {
    setFormData(item);
    setIsModalOpen(true);
  };

  // The form reports only its own fields. Keep the rest, above all the id:
  // without it, saving an edit would add a second photo.
  const handleChange = useCallback(
    (fields: any) => setFormData((current: any) => ({ ...current, ...fields })),
    [],
  );

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await upsertGalleryItem(formData);
      await fetchImages();
      setIsModalOpen(false);
    } catch {
      alert("Error saving gallery item");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!formData?.id) return;
    setIsDeleting(true);
    try {
      await deleteGalleryItem(formData.id);
      await fetchImages();
      setIsModalOpen(false);
    } catch {
      alert("Error deleting gallery item");
    } finally {
      setIsDeleting(false);
    }
  };

  const shapes: Size[] =
    photos ?? items?.map((_, i) => TYPICAL[i % TYPICAL.length]) ?? TYPICAL;
  const ratios = shapes.map((shape) => shape.width / shape.height);
  // Before the wall is measured, split as if it were a desktop and let CSS size it.
  const rules = rulesFor(width || 1340);
  let next = 0;
  const rows = splitIntoRows(ratios, rules).map((size) => {
    const start = next;
    next += size;
    return { start, size, height: rowHeight(ratios.slice(start, next), rules) };
  });

  const renderPhoto = (photo: Photo, index: number) => {
    const picture = (
      <button
        type="button"
        className="gallery-open"
        aria-haspopup="dialog"
        onClick={() => setViewing(index)}
      >
        <Image
          src={photo.src}
          alt={photo.alt}
          width={photo.width}
          height={photo.height}
          sizes="(min-width: 620px) 50vw, 100vw"
        />
        <span className="gallery-open-mark" aria-hidden>
          <Maximize2 size={17} strokeWidth={1.75} />
        </span>
      </button>
    );
    return (
      <>
        {isAdmin ? (
          <AdminWrapper onEdit={() => handleEdit(photo.item)} label="Edit">
            {picture}
          </AdminWrapper>
        ) : (
          picture
        )}
        {(photo.caption || photo.url) && (
          <figcaption>
            {photo.caption}
            {photo.url && (
              <TextLink href={photo.url} about={photo.caption && `for: ${photo.caption}`}>
                Visit link
              </TextLink>
            )}
          </figcaption>
        )}
      </>
    );
  };

  return (
    <Section labelledBy="gallery-title" className="gallery">
      <div className="ui-wrap">
        <div className="gallery-head">
          <AdminWrapper onEdit={handleAdd} label="Add" variant="add" position="header">
            <h2 id="gallery-title" className="ui-heading">
              Our Gallery
            </h2>
          </AdminWrapper>
          <ButtonLink href="/gallery">View Full Gallery</ButtonLink>
        </div>

        <div ref={wall} className="gallery-wall" aria-busy={photos === null}>
          {photos === null && (
            <p className="sr-only" role="status">
              Loading photos
            </p>
          )}
          {photos?.length === 0 ? (
            <p className="ui-body gallery-empty">
              No photos to show right now. The full gallery may still have some.
            </p>
          ) : (
            rows.map(({ start, size, height }) => (
              <div
                key={start}
                className="gallery-row"
                style={{ columnGap: rules.gap }}
                data-unmeasured={!width || undefined}
              >
                {ratios.slice(start, start + size).map((ratio, i) => (
                  <figure
                    key={items?.[start + i]?.id ?? i}
                    style={width ? { width: ratio * height } : { flex: `${ratio} 1 0` }}
                  >
                    {photos ? (
                      renderPhoto(photos[start + i], start + i)
                    ) : (
                      <>
                        <div className="gallery-blank" style={{ aspectRatio: ratio }} />
                        {/* The words are known first; they hold their own space. */}
                        {items?.[start + i]?.title && (
                          <figcaption>{items[start + i].title}</figcaption>
                        )}
                      </>
                    )}
                  </figure>
                ))}
              </div>
            ))
          )}
        </div>
      </div>

      <GalleryViewer
        photos={photos ?? []}
        index={viewing}
        onShow={setViewing}
        onClose={() => setViewing(null)}
      />

      <AdminModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={formData?.id ? "Edit Gallery Image" : "Add Gallery Image"}
        onSave={handleSave}
        isSaving={isSaving}
        onDelete={formData?.id ? handleDelete : undefined}
        isDeleting={isDeleting}
      >
        <GalleryForm initialData={formData} onChange={handleChange} />
      </AdminModal>
    </Section>
  );
}
