"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { signIn } from "@/components/admin/useIdentity";
import { PictureError, toUpload } from "@/lib/images/scale";
import { saveOwnProfile, uploadOwnImage } from "@/lib/supabase/actions/self";
import type {
  FieldErrors,
  OwnField,
  PictureKind,
  Refusal,
  RefusalReason,
} from "@/lib/supabase/rules";
import type { Member } from "../member";
import {
  changesOf,
  type Draft,
  draftOf,
  isChanged,
  keepOf,
  placed,
  problemsOf,
  rebase,
  resume,
  rowAfter,
} from "./draft";

export type PictureField = "image_url" | "hero_image_url";

export const PICTURES: { field: PictureField; kind: PictureKind; name: string }[] = [
  { field: "image_url", kind: "portrait", name: "portrait" },
  { field: "hero_image_url", kind: "cover", name: "cover photo" },
];

/** A file that was chosen. `link` is there once it is uploaded, so that it goes only once. */
type Chosen = { file: Blob; address: string; link?: string };

/** What the last save, or the last visit, left to say. */
export type Outcome =
  | { kind: "saved"; unavailable: OwnField[] }
  | { kind: "resumed" }
  | { kind: "refused"; reason: RefusalReason | "unreachable"; message: string };

/** A line that was only just added is no mistake yet. */
const isBlankLine = (message: string) => message.startsWith("Enter the ");

/** The draft of a member's page, what is wrong with it, and how it is saved. */
export function useProfileDraft(stored: Member, missing: OwnField[]) {
  const [row, setRow] = useState(stored);
  const base = useMemo(() => draftOf(row), [row]);
  const [draft, setDraft] = useState(base);
  const [unavailable, setUnavailable] = useState(missing);

  const files = useRef<Partial<Record<PictureField, Chosen>>>({});
  const [reading, setReading] = useState<PictureField | null>(null);
  /** What the server or the file itself said, until the field is changed. */
  const [told, setTold] = useState<FieldErrors>({});
  /** Lines that somebody has left once. Before that, half an address is not an error. */
  const [left, setLeft] = useState<ReadonlySet<string>>(new Set());
  const [isAttempted, setIsAttempted] = useState(false);

  const [step, setStep] = useState<string | null>(null);
  const [outcome, setOutcome] = useState<Outcome | null>(null);

  const isDirty = isChanged(draft, base);
  const problems = useMemo(() => problemsOf(draft, base, row), [draft, base, row]);

  /** Too much is said at once, a wrong address when its line is left, a blank line on Save. */
  const errorOf = (key: string): string | undefined => {
    const problem = problems[key];
    if (!problem) return told[key];
    const isTooMuch = problem.startsWith("This ");
    const isDue = isAttempted || isTooMuch || (left.has(key) && !isBlankLine(problem));
    return isDue ? problem : undefined;
  };

  const change = <Key extends keyof Draft>(key: Key, value: Draft[Key]) => {
    setDraft((now) => ({ ...now, [key]: value }));
    setTold((now) =>
      Object.fromEntries(Object.entries(now).filter(([name]) => name.split(".")[0] !== key)),
    );
    // Other refusals are not about a field, so they stay until the next try.
    setOutcome((now) => (now?.kind === "refused" && now.reason !== "invalid" ? now : null));
  };

  const leave = (key: string) => setLeft((now) => (now.has(key) ? now : new Set(now).add(key)));

  /* -------------------------------------------------------------- Photos */

  const forget = (field: PictureField) => {
    const chosen = files.current[field];
    if (chosen) URL.revokeObjectURL(chosen.address);
    delete files.current[field];
  };

  const setPicture = (field: PictureField, address: string) => {
    change(field, address);
    // The point was chosen on the photo before. Empty is the usual part.
    if (field === "hero_image_url") change("cover_focus", "");
  };

  const choose = async (field: PictureField, file: File) => {
    setReading(field);
    try {
      const upload = await toUpload(file);
      forget(field);
      const address = URL.createObjectURL(upload);
      files.current[field] = { file: upload, address };
      setPicture(field, address);
    } catch (error) {
      const message = error instanceof PictureError ? error.message : "This file cannot be read.";
      setTold((now) => ({ ...now, [field]: message }));
    } finally {
      setReading(null);
    }
  };

  const removePicture = (field: PictureField) => {
    forget(field);
    setPicture(field, "");
  };

  useEffect(() => {
    const chosen = files.current;
    return () => {
      for (const one of Object.values(chosen)) URL.revokeObjectURL(one.address);
    };
  }, []);

  /* ------------------------------------------------- Kept for the next visit */

  const storageKey = `aims-profile-draft:${stored.slug}`;
  const [isResumed, setIsResumed] = useState(false);

  // After a trip to Google, or back from another page. The server cannot know about it, so
  // it is read once the page is there.
  useEffect(() => {
    let kept: unknown = null;
    try {
      kept = JSON.parse(sessionStorage.getItem(storageKey) ?? "null");
    } catch {}
    const before = draftOf(stored);
    const after = resume(before, kept);
    if (isChanged(after, before)) {
      setDraft(after);
      setOutcome({ kind: "resumed" });
    }
    setIsResumed(true);
  }, [stored, storageKey]);

  useEffect(() => {
    if (!isResumed) return;
    try {
      const kept = keepOf(draft, base);
      if (Object.keys(kept).length > 0) sessionStorage.setItem(storageKey, JSON.stringify(kept));
      else sessionStorage.removeItem(storageKey);
    } catch {}
  }, [isResumed, draft, base, storageKey]);

  const isLeaving = useRef(false);
  useEffect(() => {
    if (!isDirty) return;
    const warn = (event: BeforeUnloadEvent) => {
      if (!isLeaving.current) event.preventDefault();
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [isDirty]);

  /** Back to what is stored. */
  const discard = () => {
    for (const { field } of PICTURES) forget(field);
    setDraft(base);
    setTold({});
    setLeft(new Set());
    setIsAttempted(false);
    setOutcome(null);
  };

  const signInAgain = async () => {
    isLeaving.current = true;
    isLeaving.current = await signIn(`/members/${stored.slug}/edit`);
  };

  /* ---------------------------------------------------------------- Save */

  const refused = ({ reason, message, fields = {} }: Refusal, sent: Draft, of?: PictureField) => {
    const errors = placed(fields, sent);
    // An upload calls its picture "file".
    if (of && errors.file) {
      errors[of] = errors.file;
      delete errors.file;
    }
    for (const { field } of PICTURES) {
      // The stored file is not there, so its link is worth nothing.
      const chosen = files.current[field];
      if (errors[field] && chosen) delete chosen.link;
    }
    setTold(errors);
    setOutcome({ kind: "refused", reason, message });
  };

  /** Answers whether the page is saved. */
  const save = async (): Promise<boolean> => {
    if (step !== null || !isDirty) return false;
    setIsAttempted(true);
    setOutcome(null);
    if (Object.keys(problems).length > 0) {
      setOutcome({
        kind: "refused",
        reason: "invalid",
        message: "Some fields need another look. Nothing was saved.",
      });
      return false;
    }

    const sent = draft;
    const input = changesOf(sent, base);
    try {
      for (const { field, kind, name } of PICTURES) {
        const chosen = files.current[field];
        if (!chosen || input[field] !== chosen.address) continue;
        if (!chosen.link) {
          setStep(`Uploading the ${name}...`);
          const body = new FormData();
          body.append("kind", kind);
          body.append("file", chosen.file, kind);
          const uploaded = await uploadOwnImage(body);
          if (!uploaded.ok) {
            refused(uploaded, sent, field);
            return false;
          }
          chosen.link = uploaded.url;
        }
        input[field] = chosen.link;
      }

      setStep("Saving...");
      const saved = await saveOwnProfile(input);
      if (!saved.ok) {
        refused(saved, sent);
        return false;
      }
      const after = rowAfter(row, input);
      setRow(after);
      setDraft((now) => rebase(now, sent, draftOf(after)));
      setUnavailable((now) => [...new Set([...now, ...saved.unavailable])]);
      setTold({});
      setLeft(new Set());
      setIsAttempted(false);
      setOutcome({ kind: "saved", unavailable: saved.unavailable });
      return true;
    } catch (error) {
      console.error("Error saving the page:", error);
      setOutcome({
        kind: "refused",
        reason: "unreachable",
        message: "The site could not be reached, so the save is not confirmed. Your changes are still here.",
      });
      return false;
    } finally {
      setStep(null);
    }
  };

  return {
    row,
    draft,
    isDirty,
    /** What it is doing at the moment, or null. */
    step,
    outcome,
    reading,
    change,
    leave,
    errorOf,
    isMissing: (field: OwnField) => unavailable.includes(field),
    choose,
    removePicture,
    save,
    discard,
    signInAgain,
    /** For a leave that was confirmed: nothing is kept, and nothing asks again. */
    abandon: () => {
      isLeaving.current = true;
      try {
        sessionStorage.removeItem(storageKey);
      } catch {}
    },
  };
}

export type ProfileDraft = ReturnType<typeof useProfileDraft>;
