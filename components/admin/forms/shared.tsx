"use client";

import { type ComponentProps, type FocusEvent, useEffect, useRef, useState } from "react";
import { ImageField, SelectField } from "@/components/ui/Fields";
import { uploadImage } from "@/lib/supabase/actions/upload";

/** What every admin form takes. `onChange` gets all of the form's fields after each change. */
export interface FormProps {
  initialData?: any;
  onChange: (data: any) => void;
}

/**
 * The fields of a form. They are read from the stored item once, and `onData` hears of
 * changes only, so opening a form and saving it untouched sends the item as it was.
 */
export function useFields<Data extends object>(
  initial: () => Data,
  onData: (data: Data, changed: keyof Data) => void,
) {
  const [data, setData] = useState(initial);
  // An upload ends long after the render it began in. Changes made meanwhile are kept.
  const latest = useRef(data);

  const change = <Key extends keyof Data>(
    key: Key,
    value: Data[Key] | ((now: Data[Key]) => Data[Key]),
  ) => {
    const now = latest.current;
    const next = { ...now, [key]: value instanceof Function ? value(now[key]) : value };
    latest.current = next;
    setData(next);
    onData(next, key);
  };

  return [data, change] as const;
}

/**
 * Marks a field as required, and says so under it once it was emptied or left empty for
 * the next field. This only informs: saving is up to the page.
 */
export function useRequired(data: object) {
  const [seen, setSeen] = useState<ReadonlySet<string>>(new Set());
  const see = (key: string) => setSeen((now) => new Set(now).add(key));

  return (key: string, message: string) => ({
    required: true,
    error:
      seen.has(key) && !String((data as Record<string, unknown>)[key] ?? "").trim()
        ? message
        : undefined,
    onInput: () => see(key),
    onBlur: (event: FocusEvent) => {
      // Not on the way to a button, which the message would push from under the pointer.
      if (event.relatedTarget?.matches(".ui-input")) see(key);
    },
  });
}

/** Uploads pictures to one folder, one at a time. `slot` tells which of several is on its way. */
export function useImageUpload<Slot extends string | number>(folder: string) {
  const [busy, setBusy] = useState<Slot | null>(null);
  const [failed, setFailed] = useState<Slot | null>(null);
  const open = useRef(false);

  useEffect(() => {
    open.current = true;
    return () => {
      open.current = false;
    };
  }, []);

  const upload = async (slot: Slot, file: File, onDone: (url: string) => void) => {
    setBusy(slot);
    setFailed(null);
    try {
      // Stored pictures are cached for a year, so every upload needs a path of its own.
      const name = file.name.replace(/[^a-zA-Z0-9.-]/g, "_");
      const body = new FormData();
      body.append("file", file);
      body.append("path", `${folder}/${Date.now()}-${name}`);

      const url = await uploadImage(body);
      // The page may be editing another item by now.
      if (!open.current) return;
      if (url) onDone(url);
      else setFailed(slot);
    } catch (error) {
      console.error("Error uploading image:", error);
      setFailed(slot);
    } finally {
      setBusy(null);
    }
  };

  return {
    busy,
    upload,
    error: (slot: Slot) =>
      failed === slot ? "The image was not uploaded. Please try again." : undefined,
    clearError: () => setFailed(null),
  };
}

/** One picture of an item. */
export function ImageUpload({
  folder,
  onValue,
  ...field
}: Pick<ComponentProps<typeof ImageField>, "label" | "hint" | "required" | "value"> & {
  /** Where uploads are stored in the media bucket. */
  folder: string;
  onValue: (url: string) => void;
}) {
  const { busy, upload, error: failure, clearError } = useImageUpload<"image">(folder);
  const [touched, setTouched] = useState(false);
  const missing = field.required && touched && !field.value.trim() ? "Add an image." : undefined;
  return (
    <ImageField
      {...field}
      busy={busy !== null}
      error={failure("image") ?? missing}
      onFile={(file) => upload("image", file, onValue)}
      onValue={(url) => {
        clearError();
        setTouched(true);
        onValue(url);
      }}
    />
  );
}

/** A list to choose from. A stored value that is not on it is shown as it is, not as the first option. */
export function OptionsField({
  options,
  value,
  onValue,
  ...field
}: Omit<ComponentProps<typeof SelectField>, "value" | "onChange" | "children"> & {
  /** Stored value and shown name. */
  options: Record<string, string>;
  value: string;
  onValue: (value: string) => void;
}) {
  return (
    <SelectField {...field} value={value} onChange={(event) => onValue(event.target.value)}>
      {!Object.hasOwn(options, value) && <option value={value}>{value}</option>}
      {Object.entries(options).map(([key, name]) => (
        <option key={key} value={key}>
          {name}
        </option>
      ))}
    </SelectField>
  );
}

/** "a, b" or one item per line, as the list that is stored. */
export const splitList = (text: string, separator: "," | "\n") =>
  text
    .split(separator)
    .map((item) => item.trim())
    .filter(Boolean);
