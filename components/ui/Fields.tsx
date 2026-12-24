"use client";

import { type ComponentProps, type CSSProperties, type ReactNode, useId } from "react";
import { ChevronDown, CircleAlert, Search, Upload } from "lucide-react";
import { Button } from "./primitives";

// Each field is a label, one native control, a hint and an error. Anything else
// (value, onChange, name, required, placeholder...) goes to the control itself.

type Common = {
  label: string;
  /** Shown under the control for as long as there is no error. */
  hint?: ReactNode;
  /** Turns the border and the text to the alert color, and is read with the field. */
  error?: ReactNode;
  /** For screen readers only, where the place already says what the field is. */
  hideLabel?: boolean;
};

const ids = (id: string, { hint, error }: Common) => ({
  id,
  "aria-invalid": error ? true : undefined,
  "aria-describedby": error || hint ? `${id}-note` : undefined,
});

/** The hint or the error of the control with this id, which refers to it as `<id>-note`. */
export function FieldNote({ id, hint, error }: { id: string } & Pick<Common, "hint" | "error">) {
  if (error)
    return (
      <p id={`${id}-note`} className="ui-field-error" role="alert">
        <CircleAlert size={16} strokeWidth={2} aria-hidden />
        {error}
      </p>
    );
  if (!hint) return null;
  return (
    <p id={`${id}-note`} className="ui-field-hint">
      {hint}
    </p>
  );
}

function Field({
  id,
  required,
  children,
  ...common
}: Common & { id: string; required?: boolean; children: ReactNode }) {
  return (
    <div className="ui-field">
      <label htmlFor={id} className={common.hideLabel ? "sr-only" : undefined}>
        {common.label}
        {required && <span> (required)</span>}
      </label>
      {children}
      <FieldNote id={id} hint={common.hint} error={common.error} />
    </div>
  );
}

/** One line of text, a date, an address: set `type` as on an input. */
export function TextField({
  label,
  hint,
  error,
  hideLabel,
  className = "",
  ...input
}: Common & ComponentProps<"input">) {
  const own = useId();
  const id = input.id ?? own;
  const common = { label, hint, error, hideLabel };
  return (
    <Field {...common} id={id} required={input.required}>
      <input type="text" {...input} {...ids(id, common)} className={`ui-input ${className}`} />
    </Field>
  );
}

export function SearchField({
  label,
  hint,
  error,
  hideLabel,
  className = "",
  ...input
}: Common & Omit<ComponentProps<"input">, "type">) {
  const own = useId();
  const id = input.id ?? own;
  const common = { label, hint, error, hideLabel };
  return (
    <Field {...common} id={id} required={input.required}>
      <div className="ui-input-box" data-search>
        <Search size={18} strokeWidth={1.75} aria-hidden />
        <input
          autoComplete="off"
          enterKeyHint="search"
          {...input}
          {...ids(id, common)}
          type="search"
          className={`ui-input ${className}`}
        />
      </div>
    </Field>
  );
}

/** `grow` starts it `rows` high and lets it grow with the text, for a title or a list of names. */
export function TextArea({
  label,
  hint,
  error,
  hideLabel,
  grow = false,
  className = "",
  ...input
}: Common & { grow?: boolean } & ComponentProps<"textarea">) {
  const own = useId();
  const id = input.id ?? own;
  const common = { label, hint, error, hideLabel };
  return (
    <Field {...common} id={id} required={input.required}>
      <textarea
        rows={4}
        {...input}
        {...ids(id, common)}
        data-grow={grow || undefined}
        style={grow ? ({ "--rows": input.rows ?? 4 } as CSSProperties) : undefined}
        className={`ui-input ${className}`}
      />
    </Field>
  );
}

/** Holds plain option elements. */
export function SelectField({
  label,
  hint,
  error,
  hideLabel,
  className = "",
  ...input
}: Common & ComponentProps<"select">) {
  const own = useId();
  const id = input.id ?? own;
  const common = { label, hint, error, hideLabel };
  return (
    <Field {...common} id={id} required={input.required}>
      <div className="ui-input-box">
        <select {...input} {...ids(id, common)} className={`ui-input ${className}`} />
        <ChevronDown size={18} strokeWidth={1.75} aria-hidden />
      </div>
    </Field>
  );
}

export function CheckboxField({
  label,
  hint,
  error,
  ...input
}: Omit<Common, "hideLabel"> & Omit<ComponentProps<"input">, "type">) {
  const own = useId();
  const id = input.id ?? own;
  return (
    <div className="ui-check">
      <input {...input} {...ids(id, { label, hint, error })} type="checkbox" />
      <label htmlFor={id}>{label}</label>
      <FieldNote id={id} hint={hint} error={error} />
    </div>
  );
}

/** `preview` is the picture chosen or stored so far. */
export function FileField({
  label,
  hint,
  error,
  hideLabel,
  preview,
  ...input
}: Common & Omit<ComponentProps<"input">, "type"> & { preview?: ReactNode }) {
  const own = useId();
  const id = input.id ?? own;
  const common = { label, hint, error, hideLabel };
  return (
    <Field {...common} id={id} required={input.required}>
      <div className="ui-file" data-invalid={error ? true : undefined}>
        {preview}
        <input {...input} {...ids(id, common)} type="file" />
      </div>
    </Field>
  );
}

/** Looks like a small Button and opens the file picker. `about` finishes the name for screen readers. */
export function UploadButton({
  busy = false,
  disabled = false,
  about,
  onFile,
  children,
  ...input
}: {
  busy?: boolean;
  about?: string;
  onFile?: (file: File) => void;
  children: ReactNode;
} & Omit<ComponentProps<"input">, "type" | "onChange" | "children">) {
  return (
    <label className="ui-button ui-upload" data-small aria-busy={busy || undefined}>
      <input
        accept="image/*"
        {...input}
        type="file"
        className="sr-only"
        disabled={disabled || busy}
        onChange={(event) => {
          const file = event.target.files?.[0];
          // So that the same file can be chosen again after it was removed.
          event.target.value = "";
          if (file) onFile?.(file);
        }}
      />
      <Upload size={18} strokeWidth={1.75} aria-hidden />
      {busy ? "Uploading..." : children}
      {about && <span className="sr-only"> {about}</span>}
    </label>
  );
}

/** A picture that is uploaded or given by its address. `onFile` uploads; `onValue` takes the address. */
export function ImageField({
  label,
  hint,
  error,
  required,
  value,
  onValue,
  onFile,
  onRemove = () => onValue?.(""),
  busy = false,
  disabled = false,
}: Omit<Common, "hideLabel"> & {
  required?: boolean;
  /** The address of the picture, empty when there is none. */
  value: string;
  onValue?: (value: string) => void;
  onFile?: (file: File) => void;
  /** Empties the address, unless the picture is one of a list and leaves it. */
  onRemove?: () => void;
  /** While a file uploads. */
  busy?: boolean;
  /** Holds the two buttons back, for instance while another picture uploads. */
  disabled?: boolean;
}) {
  const id = useId();
  return (
    <div role="group" aria-labelledby={`${id}-label`} className="ui-field">
      <span id={`${id}-label`} className="ui-field-label">
        {label}
        {required && <span> (required)</span>}
      </span>
      <div className="ui-image">
        <div className="ui-image-picture">
          {value ? (
            // Any address may be pasted here, and next/image loads only known hosts.
            // eslint-disable-next-line @next/next/no-img-element
            <img key={value} src={value} alt="Preview" />
          ) : (
            <span>No image</span>
          )}
        </div>
        <div className="ui-image-actions">
          <UploadButton busy={busy} disabled={disabled} about={`(${label})`} onFile={onFile}>
            {value ? "Replace" : "Upload Image"}
          </UploadButton>
          {value && (
            <Button
              small
              disabled={disabled || busy}
              onClick={(event) => {
                // This button goes away with the picture, so hand the focus on first.
                event.currentTarget.parentElement?.querySelector("input")?.focus();
                onRemove();
              }}
            >
              Remove<span className="sr-only"> ({label})</span>
            </Button>
          )}
        </div>
        <input
          {...ids(id, { label, hint, error })}
          type="text"
          inputMode="url"
          autoComplete="off"
          spellCheck={false}
          required={required}
          aria-label={`${label} URL`}
          placeholder="Or paste image URL..."
          value={value}
          onChange={(event) => onValue?.(event.target.value)}
          className="ui-input"
        />
      </div>
      <p className="sr-only" role="status">
        {busy && `Uploading ${label}`}
      </p>
      <FieldNote id={id} hint={hint} error={error} />
    </div>
  );
}

/** The fields of one form, or of one FieldGroup, under each other. */
export function FieldStack({ children }: { children: ReactNode }) {
  return <div className="ui-form">{children}</div>;
}

/** Fields that belong together under a heading, with a line between two groups. */
export function FieldGroup({ title, children }: { title: string; children: ReactNode }) {
  const id = useId();
  return (
    <div role="group" aria-labelledby={id} className="ui-form ui-form-group">
      <h3 id={id}>{title}</h3>
      {children}
    </div>
  );
}

/** Two fields side by side, under each other on phones unless they are `short`. */
export function FieldPair({ short = false, children }: { short?: boolean; children: ReactNode }) {
  return (
    <div className="ui-form-pair" data-short={short || undefined}>
      {children}
    </div>
  );
}
