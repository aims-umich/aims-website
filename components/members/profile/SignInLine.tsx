"use client";

import { TextButton } from "@/components/ui/primitives";

/** The way in for the member whose page it is. Nothing for a visitor who is signed in. */
export default function SignInLine({
  isShown,
  onSignIn,
}: {
  isShown: boolean;
  onSignIn?: () => void;
}) {
  if (!isShown) return null;
  return (
    <p className="member-sign-in">
      <span>Is this your page?</span> <TextButton onClick={onSignIn}>Sign in to edit it.</TextButton>
    </p>
  );
}
