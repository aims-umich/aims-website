"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useTransition } from "react";
import { ChevronDown, History, LogOut, ShieldCheck, UserRound } from "lucide-react";
import { signIn, signOut, useIdentity } from "@/components/admin/useIdentity";
import type { PublicIdentity } from "@/lib/supabase/rules";

/** Signed in, but neither a member nor an admin: there is nothing for them here. */
const isStranger = ({ admin, member }: PublicIdentity) => !admin && !member;

const NOT_ON_A_PROFILE =
  "Signed in as an address that is not on any profile. Ask an admin to set your profile's email to it.";

function SignOut({ className }: { className?: string }) {
  const [isLeaving, startLeaving] = useTransition();
  return (
    <button
      type="button"
      className={className}
      disabled={isLeaving}
      onClick={() => startLeaving(signOut)}
    >
      <LogOut size={18} strokeWidth={1.75} aria-hidden />
      Sign out
    </button>
  );
}

function AccountLinks({
  identity: { admin, member },
  onNavigate,
}: {
  identity: PublicIdentity;
  onNavigate: () => void;
}) {
  return (
    <ul className="site-submenu-list">
      {member && (
        <li>
          <Link href={`/members/${member.slug}`} onClick={onNavigate}>
            <UserRound size={18} strokeWidth={1.75} aria-hidden />
            My page
          </Link>
        </li>
      )}
      {admin && (
        <li>
          <Link href="/activity" onClick={onNavigate}>
            <History size={18} strokeWidth={1.75} aria-hidden />
            Activity
          </Link>
        </li>
      )}
      <li>
        <SignOut />
      </li>
    </ul>
  );
}

/**
 * Who is signed in, beside the logo, where there is room that nothing else uses: it comes
 * after the page has loaded, and the navigation must not move. Give it the path as its key,
 * so that it closes when the page changes.
 */
export function AccountMenu() {
  const identity = useIdentity();
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      button.current?.focus();
    };
    const onPointer = (event: PointerEvent) => {
      if (!box.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [open]);

  if (!identity || isStranger(identity)) return null;

  const { admin, member } = identity;
  return (
    <div
      ref={box}
      className="site-account"
      onBlur={(event) => {
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
    >
      <button
        ref={button}
        type="button"
        className={admin ? "site-admin" : "site-admin site-member"}
        aria-expanded={open}
        aria-controls="site-account-menu"
        aria-label={admin ? "Admin account" : `Account of ${member?.name}`}
        onClick={() => setOpen(!open)}
      >
        {admin ? (
          <ShieldCheck size={15} strokeWidth={2} aria-hidden />
        ) : (
          <UserRound size={15} strokeWidth={2} aria-hidden />
        )}
        <span>{admin ? "Admin" : member?.name.split(" ")[0]}</span>
        <ChevronDown size={14} strokeWidth={2} aria-hidden />
      </button>
      <div id="site-account-menu" className="site-submenu" data-open={open || undefined}>
        {member && <p className="site-account-name">{member.name}</p>}
        <AccountLinks identity={identity} onNavigate={() => setOpen(false)} />
      </div>
    </div>
  );
}

/** Under the header, for somebody whose address is on no profile. */
export function AccountNotice() {
  const identity = useIdentity();
  if (!identity || !isStranger(identity)) return null;
  return (
    <div className="site-notice" role="status">
      <p>{NOT_ON_A_PROFILE}</p>
      <SignOut className="site-notice-out" />
    </div>
  );
}

/** The same in the phone's menu, under the pages. */
export function MobileAccount({ onNavigate }: { onNavigate: () => void }) {
  const identity = useIdentity();
  if (!identity) return null;
  const { admin, member } = identity;
  return (
    <section className="site-mobile-account" aria-label="Account">
      <p>
        {isStranger(identity)
          ? NOT_ON_A_PROFILE
          : ["Signed in", member && `as ${member.name}`, admin && "(admin)"].filter(Boolean).join(" ")}
      </p>
      <AccountLinks identity={identity} onNavigate={onNavigate} />
    </section>
  );
}

/** For members and admins who are not signed in yet. Comes back to the page it was pressed on. */
export function MemberSignIn() {
  const identity = useIdentity();
  const [isLeaving, startLeaving] = useTransition();
  if (identity) return null;
  return (
    <button
      type="button"
      disabled={isLeaving}
      onClick={() =>
        startLeaving(async () => {
          await signIn();
        })
      }
    >
      Member sign-in
    </button>
  );
}
