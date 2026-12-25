import { Pencil } from "lucide-react";
import { GlyphLink } from "@/components/ui/primitives";

/** Tells a member who is signed in that this page is theirs. Nothing for everybody else. */
export default function OwnerBar({ isOwner, editHref }: { isOwner: boolean; editHref: string }) {
  if (!isOwner) return null;
  return (
    <p className="member-owner">
      This is you.
      <GlyphLink href={editHref} icon={<Pencil size={15} strokeWidth={2} color="var(--color-maize)" aria-hidden />}>
        Edit your page
      </GlyphLink>
    </p>
  );
}
