"use client"

import React, { useState, useEffect } from "react"
import { Pencil, Plus } from "lucide-react"
import { getAdminStatus } from "@/lib/supabase/actions"

interface AdminWrapperProps {
  /** What the button belongs to. Leave it out to place the button alone, as in a Record. */
  children?: React.ReactNode
  onEdit: () => void
  label?: string
  className?: string
  variant?: "edit" | "add"
  /**
   * `header`: on a line of its own under a heading. `top-right`: over a large picture.
   * `row`: after the words of a row, whose picture is too small to cover. `inline`:
   * among other buttons.
   */
  position?: "top-right" | "header" | "row" | "inline"
}

/** Asked once for all the wrappers that appear together, then again for later ones. */
let asking: Promise<boolean> | null = null
const askOnce = () =>
  (asking ??= getAdminStatus().finally(() => {
    asking = null
  }))

/** Adds an Edit or Add button for signed-in admins. Everyone else gets the children alone. */
export default function AdminWrapper({
  children,
  onEdit,
  label,
  className = "",
  variant = "edit",
  position = "top-right",
}: AdminWrapperProps) {
  const [isAdmin, setIsAdmin] = useState(false)

  useEffect(() => {
    let live = true
    askOnce().then(
      (admin) => live && setIsAdmin(admin),
      () => {},
    )
    return () => {
      live = false
    }
  }, [])

  if (!isAdmin) {
    return <>{children}</>
  }

  const button = (
    <AdminButton
      variant={variant}
      position={position}
      label={label}
      onClick={(e) => {
        e.preventDefault()
        e.stopPropagation()
        onEdit()
      }}
    />
  )

  if (children === undefined) return button

  return (
    <div className={`${position === "header" ? "ui-admin-heading" : "relative"} ${className}`}>
      {children}
      {button}
    </div>
  )
}

/** The button by itself, for the kit page. Pages use AdminWrapper, which checks who is looking. */
export function AdminButton({
  variant = "edit",
  position = "inline",
  label,
  ...props
}: Pick<AdminWrapperProps, "variant" | "position" | "label"> &
  Omit<React.ComponentProps<"button">, "children">) {
  const Icon = variant === "add" ? Plus : Pencil
  const name = label || (variant === "add" ? "Add" : "Edit")
  return (
    <button
      type="button"
      {...props}
      className="ui-admin"
      data-position={position}
      title={name}
    >
      <Icon size={15} strokeWidth={2} aria-hidden />
      {label && <span>{label}</span>}
    </button>
  )
}
