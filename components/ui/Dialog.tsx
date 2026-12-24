"use client";

import { X } from "lucide-react";
import { type ComponentProps, type ReactNode, useEffect, useId, useRef } from "react";

type ShellProps = Omit<ComponentProps<"dialog">, "open" | "onClose"> & {
  open: boolean;
  /** Called for Escape and a press outside; the caller then sets `open` to false. */
  onClose: () => void;
  /** Whether a press on this element counts as outside. The backdrop is the dialog itself. */
  isOutside?: (target: Element) => boolean;
};

/**
 * The native dialog, kept in step with `open`: it holds the focus, gives it back on
 * closing, and stops the page behind from scrolling. The content is only mounted
 * while it is open. Use Dialog for a window; use this one for another shape.
 */
export function DialogShell({
  open,
  onClose,
  isOutside,
  className = "",
  children,
  ...props
}: ShellProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  /** Where the press began: selecting text and letting go outside must not close it. */
  const pressed = useRef<EventTarget | null>(null);

  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    if (open && !element.open) element.showModal();
    else if (!open && element.open) element.close();
  }, [open]);

  return (
    <dialog
      {...props}
      ref={dialog}
      className={`ui-dialog ${className}`}
      onClose={() => {
        // Not when the caller closed it, who already knows.
        if (open) onClose();
      }}
      onPointerDown={(event) => {
        pressed.current = event.target;
      }}
      onClick={(event) => {
        const target = event.target as Element;
        if (target !== pressed.current) return;
        if (isOutside ? isOutside(target) : target === event.currentTarget) onClose();
      }}
    >
      {open && children}
    </dialog>
  );
}

/** A window with a title, a body that scrolls, and a fixed row of buttons under it. */
export default function Dialog({
  title,
  size = "normal",
  footer,
  children,
  ...shell
}: Pick<ShellProps, "open" | "onClose"> & {
  title: string;
  /** 480, 780 or 1120px wide. The larger two fill a phone's screen. */
  size?: "small" | "normal" | "wide";
  /** Buttons, the main one last. One with `data-start` goes to the left. */
  footer?: ReactNode;
  children: ReactNode;
}) {
  const id = useId();
  const heading = useRef<HTMLHeadingElement>(null);

  // After the shell's own effect has opened it, which focuses the first button.
  useEffect(() => {
    if (shell.open) heading.current?.focus();
  }, [shell.open]);

  return (
    <DialogShell {...shell} className="ui-window" data-size={size} aria-labelledby={id}>
      <div className="ui-window-head">
        <h2 ref={heading} id={id} tabIndex={-1}>
          {title}
        </h2>
        <button type="button" onClick={shell.onClose}>
          Close
          <X size={20} strokeWidth={1.75} aria-hidden />
        </button>
      </div>
      <div className="ui-window-body">{children}</div>
      {footer && <div className="ui-window-foot">{footer}</div>}
    </DialogShell>
  );
}
