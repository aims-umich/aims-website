"use client";

import { type KeyboardEvent, type PointerEvent, type ReactNode, useId, useState } from "react";
import { FieldNote, UploadButton } from "@/components/ui/Fields";
import { Button } from "@/components/ui/primitives";
import {
  type CoverFocus,
  DEFAULT_COVER_FOCUS,
  formatCoverFocus,
  parseCoverFocus,
} from "../profile/cover-focus";

/** A photo of the page: how it is now, a button to choose another one, and one to remove it. */
export function PhotoField({
  label,
  hint,
  error,
  hasPhoto,
  isReading,
  beside = false,
  onFile,
  onRemove,
  children,
}: {
  label: string;
  hint: string;
  error?: string;
  hasPhoto: boolean;
  isReading: boolean;
  /** The words and the buttons stand to the right of a slim photo. */
  beside?: boolean;
  onFile: (file: File) => void;
  onRemove: () => void;
  /** The photo as it is shown here. */
  children: ReactNode;
}) {
  const id = useId();
  return (
    <div role="group" aria-labelledby={`${id}-label`} className="ui-field">
      <span id={`${id}-label`} className="ui-field-label">
        {label}
      </span>
      <div className="editor-photo" data-beside={beside || undefined}>
        {children}
        <div>
          <div className="editor-photo-actions">
            <UploadButton
              accept="image/jpeg,image/png,image/webp,image/heic,image/heif"
              disabled={isReading}
              about={`(${label})`}
              aria-describedby={`${id}-note`}
              aria-invalid={error ? true : undefined}
              onFile={onFile}
            >
              {hasPhoto ? "Replace" : "Choose a photo"}
            </UploadButton>
            {hasPhoto && (
              <Button
                small
                disabled={isReading}
                onClick={(event) => {
                  // This button goes away with the photo, so the focus is handed on first.
                  event.currentTarget.parentElement?.querySelector("input")?.focus();
                  onRemove();
                }}
              >
                Remove<span className="sr-only"> ({label})</span>
              </Button>
            )}
          </div>
          <FieldNote id={id} hint={hint} error={error} />
        </div>
      </div>
    </div>
  );
}

const between = (value: number) => Math.min(100, Math.max(0, value));

const STEPS: Record<string, [number, number]> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
};

/**
 * The whole cover photo with the point that is never cropped away. The point is dragged,
 * moved with the arrow keys (ten at a time with Shift), or put where the photo is pressed.
 */
export function CoverFocusPicker({
  src,
  value,
  disabled,
  onChange,
}: {
  src: string;
  /** As it is stored: "50% 30%", or empty for the usual part. */
  value: string;
  disabled: boolean;
  onChange: (value: string) => void;
}) {
  const id = useId();
  const [broken, setBroken] = useState<string | null>(null);
  const focus = parseCoverFocus(value) ?? DEFAULT_COVER_FOCUS;

  if (broken === src)
    return (
      <p className="editor-cover-lost">
        The file of this photo cannot be found, so the page is shown without it. Choose another one.
      </p>
    );

  const put = (point: CoverFocus) => onChange(formatCoverFocus(point));
  const follow = (event: PointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    put({
      x: between(((event.clientX - box.left) / box.width) * 100),
      y: between(((event.clientY - box.top) / box.height) * 100),
    });
  };
  const step = (event: KeyboardEvent) => {
    const by = STEPS[event.key];
    if (!by) return;
    event.preventDefault();
    const far = event.shiftKey ? 10 : 1;
    put({ x: between(focus.x + by[0] * far), y: between(focus.y + by[1] * far) });
  };

  return (
    <div className="editor-focus">
      <div
        className="editor-focus-photo"
        data-off={disabled || undefined}
        onPointerDown={(event) => {
          if (disabled || event.button !== 0) return;
          event.currentTarget.setPointerCapture(event.pointerId);
          event.currentTarget.querySelector<HTMLElement>("[role=slider]")?.focus();
          // Or the browser gives the focus to nothing.
          event.preventDefault();
          follow(event);
        }}
        onPointerMove={(event) => {
          if (event.currentTarget.hasPointerCapture(event.pointerId)) follow(event);
        }}
      >
        {/* A file of this browser, whose size nobody knows yet. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={src}
          alt="Your whole cover photo"
          draggable={false}
          ref={(image) => {
            if (image?.complete && image.naturalWidth === 0) setBroken(src);
          }}
          onError={() => setBroken(src)}
        />
        <span
          role="slider"
          tabIndex={disabled ? -1 : 0}
          aria-disabled={disabled || undefined}
          className="editor-focus-point"
          style={{ left: `${focus.x}%`, top: `${focus.y}%` }}
          aria-label="Focal point of the cover photo"
          aria-describedby={`${id}-note`}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={focus.y}
          aria-valuetext={`${focus.x}% from the left, ${focus.y}% from the top`}
          onKeyDown={disabled ? undefined : step}
        />
      </div>
      <FieldNote
        id={id}
        hint={
          disabled
            ? `The focal point is not available yet. ${WHY_NOT}`
            : "Drag the point onto what has to stay in view when the photo is cropped. The arrow keys move it too."
        }
      />
    </div>
  );
}

/** For a field that the database cannot hold until the owner has run its SQL. */
const WHY_NOT = "The site's owner has to add this field to the database first.";
export const NOT_YET = `Not available yet. ${WHY_NOT}`;
