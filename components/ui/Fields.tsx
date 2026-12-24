import { type ComponentProps, type ReactNode, useId } from "react";
import { ChevronDown, CircleAlert, Search } from "lucide-react";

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

function Note({ id, hint, error }: { id: string } & Pick<Common, "hint" | "error">) {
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
      <Note id={id} hint={common.hint} error={common.error} />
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

export function TextArea({
  label,
  hint,
  error,
  hideLabel,
  className = "",
  ...input
}: Common & ComponentProps<"textarea">) {
  const own = useId();
  const id = input.id ?? own;
  const common = { label, hint, error, hideLabel };
  return (
    <Field {...common} id={id} required={input.required}>
      <textarea rows={4} {...input} {...ids(id, common)} className={`ui-input ${className}`} />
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
      <Note id={id} hint={hint} error={error} />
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
