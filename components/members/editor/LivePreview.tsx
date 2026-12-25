"use client";

import { type MouseEvent, useEffect, useRef, useState } from "react";
import type { Dossier } from "../dossier";
import MemberProfile from "../profile/MemberProfile";
import { type DraftMessage, type PreviewMessage, readDraftMessage, type Section } from "./messages";
import "./preview.css";

/** Where each section of the editor is on the page. The first that holds a press has it. */
const PLACES: [Section, string][] = [
  ["admin", ".member-name, .member-lines > :first-child > p"],
  ["headline", ".member-tagline"],
  ["links", ".member-contacts"],
  ["interests", ":has(> .member-interests)"],
  ["biography", ".member-story > :has(> #biography)"],
  ["education", ".member-rail > :has(> #education)"],
  ["hometown", ".member-rail > :has(> #contact)"],
  ["photos", ".member-opening"],
];

const tell = (message: PreviewMessage) => {
  if (window.parent !== window) window.parent.postMessage(message, window.location.origin);
};

/** The real page of a member, rendered from the draft that the editor around it sends. */
export default function LivePreview({ dossier }: { dossier: Dossier }) {
  const [message, setMessage] = useState<DraftMessage | null>(null);
  /** The section in view, and whether it was on the page when it was asked for. */
  const shown = useRef<Section | null>(null);

  useEffect(() => {
    const listen = ({ origin, source, data }: MessageEvent) => {
      if (origin !== window.location.origin || source !== window.parent) return;
      const read = readDraftMessage(data);
      if (read) setMessage(read);
    };
    window.addEventListener("message", listen);
    tell({ type: "aims-ready" });
    return () => window.removeEventListener("message", listen);
  }, []);

  // Goes to the section somebody works on, once: after that they may scroll where they like.
  // One that is still empty is gone to when its first words appear.
  useEffect(() => {
    const section = message?.section ?? null;
    if (section === shown.current) return;
    if (section === null) {
      shown.current = null;
      return;
    }
    const place = document.querySelector(PLACES.find(([name]) => name === section)?.[1] ?? "");
    if (!place) return;
    shown.current = section;
    const isTall = place.clientHeight > window.innerHeight * 0.8;
    const isStill = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    place.scrollIntoView({
      behavior: isStill ? "auto" : "smooth",
      block: isTall || section === "photos" ? "start" : "center",
    });
  }, [message]);

  const press = (event: MouseEvent) => {
    const target = event.target as Element;
    // A page to work on, not to leave: its links go nowhere, and what unfolds still does.
    if (target.closest("a")) event.preventDefault();
    else if (target.closest("button, summary")) return;
    const section = PLACES.find(([, place]) => target.closest(place))?.[0];
    if (section) tell({ type: "aims-edit", section });
  };

  return (
    <main className="ui-page editor-page" onClickCapture={press}>
      <MemberProfile
        dossier={message ? { ...dossier, member: { ...dossier.member, ...message.profile } } : dossier}
      />
    </main>
  );
}
