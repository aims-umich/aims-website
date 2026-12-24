"use client";

import { CheckboxField, FieldStack, TextField } from "@/components/ui/Fields";
import { type FormProps, ImageUpload, useFields, useRequired } from "./shared";

export default function GalleryForm({ initialData = {}, onChange }: FormProps) {
  const [data, change] = useFields(
    () => ({
      src: initialData.src || "",
      title: initialData.title || "",
      url: initialData.url || "",
      is_homepage: initialData.is_homepage ?? false,
    }),
    onChange,
  );
  const required = useRequired(data);

  return (
    <FieldStack>
      <ImageUpload
        label="Gallery Image"
        required
        folder="gallery"
        value={data.src}
        onValue={(url) => change("src", url)}
      />
      <TextField
        label="Title / Caption"
        placeholder="Annual Lab BBQ"
        value={data.title}
        onChange={(event) => change("title", event.target.value)}
        {...required("title", "Enter a title or caption.")}
      />
      <TextField
        label="Redirect URL"
        hint="Adds a link under the photo."
        placeholder="https://..."
        inputMode="url"
        value={data.url}
        onChange={(event) => change("url", event.target.value)}
      />
      <CheckboxField
        label="Show on Homepage"
        checked={data.is_homepage}
        onChange={(event) => change("is_homepage", event.target.checked)}
      />
    </FieldStack>
  );
}
