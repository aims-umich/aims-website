"use client";

import { type CSSProperties, type ReactNode, useId } from "react";

export type Choice<T extends string> = { value: T; label: string; icon?: ReactNode };

/** One choice out of a few, such as a filter. Radio buttons, so arrow keys move between them. */
export function Choices<T extends string>({
  legend,
  options,
  value,
  onChange,
}: {
  /** Names the group for screen readers, for example "Research group". */
  legend: string;
  options: readonly Choice<T>[];
  value: T;
  onChange: (value: T) => void;
}) {
  const name = useId();
  return (
    <fieldset className="ui-choices">
      <legend className="sr-only">{legend}</legend>
      <div>
        {options.map((option) => (
          <label key={option.value}>
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={option.value === value}
              onChange={(event) => {
                onChange(option.value);
                // On a phone the choices scroll sideways; show the chosen one whole.
                event.target.parentElement?.scrollIntoView({ block: "nearest", inline: "nearest" });
              }}
            />
            {option.icon}
            {option.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/** Joined buttons for two or three ways to see the same things. */
export function ViewSwitch<T extends string>({
  label,
  options,
  value,
  onChange,
  iconsOnly = false,
}: {
  label: string;
  options: readonly Choice<T>[];
  value: T;
  onChange: (value: T) => void;
  /** Hides the words, except from screen readers and the tooltip. */
  iconsOnly?: boolean;
}) {
  const active = options.findIndex((option) => option.value === value);
  return (
    <div
      className="ui-switch"
      role="group"
      aria-label={label}
      data-icons={iconsOnly || undefined}
      style={{ "--views": options.length, "--active": active } as CSSProperties}
    >
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={option.value === value}
          title={iconsOnly ? option.label : undefined}
          onClick={() => onChange(option.value)}
        >
          {option.icon}
          {iconsOnly ? <span className="sr-only">{option.label}</span> : option.label}
        </button>
      ))}
    </div>
  );
}
