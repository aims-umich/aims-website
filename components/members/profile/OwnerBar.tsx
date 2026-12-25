"use client";

import { Pencil } from "lucide-react";
import { useIdentity } from "@/components/admin/useIdentity";
import { GlyphLink } from "@/components/ui/primitives";

/** Tells a member who is signed in that this page is theirs. Nothing for everybody else. */
export default function OwnerBar({ slug }: { slug: string }) {
  if (useIdentity()?.member?.slug !== slug) return null;
  return (
    <p className="member-owner">
      This is you.
      <GlyphLink
        href={`/members/${slug}/edit`}
        icon={<Pencil size={15} strokeWidth={2} color="var(--color-maize)" aria-hidden />}
      >
        Edit your page
      </GlyphLink>
    </p>
  );
}
