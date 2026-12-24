"use client";

import { useId, useRef } from "react";
import {
  CheckboxField,
  FieldGroup,
  FieldNote,
  FieldPair,
  FieldStack,
  ImageField,
  TextArea,
  TextField,
  UploadButton,
} from "@/components/ui/Fields";
import {
  type FormProps,
  ImageUpload,
  OptionsField,
  useFields,
  useImageUpload,
  useRequired,
} from "./shared";

const CATEGORIES = {
  general: "General",
  reactors: "Reactors",
  computing: "Computing",
  controls: "Controls",
};

export default function NewsForm({ initialData = {}, onChange }: FormProps) {
  const [data, change] = useFields(
    () => ({
      id: initialData.id || "",
      title: initialData.title || "",
      excerpt: initialData.excerpt || "",
      content: initialData.content || "",
      link: initialData.link || "",
      date:
        initialData.date ||
        new Date().toLocaleDateString("en-US", {
          month: "long",
          day: "numeric",
          year: "numeric",
        }),
      timestamp: initialData.timestamp || Math.floor(Date.now() / 1000),
      image_url: initialData.image_url || "",
      images: initialData.images || [],
      category: initialData.category || "general",
      featured: initialData.featured ?? false,
      author: initialData.author || "AIMS Lab",
      slug: initialData.slug || "",
    }),
    onChange,
  );
  const required = useRequired(data);

  return (
    <FieldStack>
      <FieldGroup title="Story">
        <TextArea
          label="Title"
          grow
          rows={1}
          placeholder="Enter news title"
          value={data.title}
          onChange={(event) => change("title", event.target.value)}
          {...required("title", "Enter a title.")}
        />
        <FieldPair>
          <TextField
            label="Date"
            placeholder="e.g., January 24, 2025"
            value={data.date}
            onChange={(event) => change("date", event.target.value)}
            {...required("date", "Enter a date.")}
          />
          <TextField
            label="Author"
            placeholder="Author name"
            value={data.author}
            onChange={(event) => change("author", event.target.value)}
            {...required("author", "Enter an author.")}
          />
        </FieldPair>
        <TextArea
          label="Excerpt"
          grow
          rows={2}
          hint="A brief summary for the home page."
          value={data.excerpt}
          onChange={(event) => change("excerpt", event.target.value)}
          {...required("excerpt", "Enter a summary.")}
        />
        <TextArea
          label="Content"
          grow
          rows={6}
          hint="Leave an empty line between paragraphs."
          placeholder="Full article content..."
          value={data.content}
          onChange={(event) => change("content", event.target.value)}
          {...required("content", "Enter the article.")}
        />
        <TextField
          label="External Link"
          placeholder="https://..."
          inputMode="url"
          value={data.link}
          onChange={(event) => change("link", event.target.value)}
        />
      </FieldGroup>

      <FieldGroup title="Pictures">
        <ImageUpload
          label="Cover Image"
          required
          folder="news"
          value={data.image_url}
          onValue={(url) => change("image_url", url)}
        />
        <BodyImages images={data.images} onImages={(update) => change("images", update)} />
      </FieldGroup>

      <FieldGroup title="Listing">
        <FieldPair>
          <OptionsField
            label="Category"
            required
            options={CATEGORIES}
            value={data.category}
            onValue={(category) => change("category", category)}
          />
        </FieldPair>
        <CheckboxField
          label="Featured Story"
          checked={data.featured}
          onChange={(event) => change("featured", event.target.checked)}
        />
      </FieldGroup>
    </FieldStack>
  );
}

/** Any number of pictures. While one uploads the others keep their places. */
function BodyImages({
  images,
  onImages,
}: {
  images: string[];
  onImages: (update: (images: string[]) => string[]) => void;
}) {
  const { busy, upload, error, clearError } = useImageUpload<number | "new">("news/body");
  const add = useRef<HTMLInputElement>(null);
  const id = useId();

  const replace = (index: number, url: string) =>
    onImages((now) => now.map((image, i) => (i === index ? url : image)));

  return (
    <>
      {images.map((image, index) => (
        <ImageField
          key={index}
          label={`Body Image ${index + 1}`}
          value={image}
          busy={busy === index}
          disabled={busy !== null}
          error={error(index)}
          onFile={(file) => upload(index, file, (url) => replace(index, url))}
          onValue={(url) => {
            clearError();
            replace(index, url);
          }}
          onRemove={() => {
            clearError();
            onImages((now) => now.filter((_, i) => i !== index));
            add.current?.focus();
          }}
        />
      ))}
      <div className="ui-field">
        <div>
          <UploadButton
            ref={add}
            busy={busy === "new"}
            disabled={busy !== null}
            aria-describedby={error("new") ? `${id}-note` : undefined}
            onFile={(file) => upload("new", file, (url) => onImages((now) => [...now, url]))}
          >
            Add Body Image
          </UploadButton>
        </div>
        <FieldNote id={id} error={error("new")} />
      </div>
    </>
  );
}
