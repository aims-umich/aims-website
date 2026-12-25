"use client";

import { useTransition } from "react";
import { signIn, useIdentity } from "@/components/admin/useIdentity";
import { TextButton } from "@/components/ui/primitives";

/** The way in for the member whose page it is. Nothing for a visitor who is signed in. */
export default function SignInLine({ slug }: { slug: string }) {
  const identity = useIdentity();
  const [isLeaving, startLeaving] = useTransition();
  if (identity) return null;
  return (
    <p className="member-sign-in">
      <span>Is this your page?</span>{" "}
      <TextButton
        disabled={isLeaving}
        onClick={() =>
          startLeaving(async () => {
            await signIn(`/members/${slug}`);
          })
        }
      >
        Sign in to edit it.
      </TextButton>
    </p>
  );
}
