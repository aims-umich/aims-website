"use client";

import { useSyncExternalStore } from "react";
import { getIdentity, login, logout } from "@/lib/supabase/actions";
import type { PublicIdentity } from "@/lib/supabase/rules";

/*
 * Who is signed in, asked once per page load and shared by everything on the page. Going
 * to Google and back loads the page again, and signing out is heard here. This only
 * decides what is shown: every action asks the server again.
 */

/** undefined until the answer is there, null when nobody is signed in. */
type Known = PublicIdentity | null | undefined;

let known: Known;
let isAsked = false;
const listeners = new Set<() => void>();

function learn(identity: Known) {
  known = identity;
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (!isAsked) {
    isAsked = true;
    getIdentity().then(learn, () => {
      // Whatever appears next asks again.
      isAsked = false;
    });
  }
  return () => {
    listeners.delete(listener);
  };
}

export const useIdentity = (): Known =>
  useSyncExternalStore(
    subscribe,
    () => known,
    () => undefined,
  );

/** An action that redirects is refused with this, after the router has set off by itself. */
const isRedirect = (error: unknown) =>
  error instanceof Error && String((error as { digest?: string }).digest).startsWith("NEXT_REDIRECT");

/** Whether it set off. A press that fails says so and leaves the page as it is. */
async function setOff(action: Promise<unknown>): Promise<boolean> {
  try {
    await action;
    return true;
  } catch (error) {
    if (isRedirect(error)) return true;
    console.error("Error signing in or out:", error);
    alert("The site could not be reached. Try again.");
    return false;
  }
}

/** Goes to Google and comes back to `page`, or to the page that is open. */
export const signIn = (page?: string) =>
  setOff(login(page ?? window.location.pathname + window.location.search + window.location.hash));

/** Ends on the home page, which does not load anew, so the answer is forgotten here. */
export async function signOut() {
  if (await setOff(logout())) learn(null);
}
