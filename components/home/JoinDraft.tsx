"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";

/** The career stages the section speaks to. */
const STATUSES = ["PhD student", "MS student", "Undergrad", "Postdoc"];

const BLANK_STATUS = "[Your academic status]";
const BLANK_NAME = "[Your name]";

/**
 * An empty place in the lab's tree. Filling it in writes the subject line the
 * professor asks for; the email itself is written and sent from the visitor's
 * own mail app, and nothing is stored.
 */
export default function JoinDraft({ email, lead }: { email: string; lead: ReactNode }) {
  const [status, setStatus] = useState("");
  const [name, setName] = useState("");
  const [copied, setCopied] = useState(false);
  /** An action was pressed before the subject line was complete. */
  const [asked, setAsked] = useState(false);
  const timer = useRef(0);
  const nameField = useRef<HTMLInputElement>(null);
  const statusField = useRef<HTMLInputElement>(null);

  useEffect(() => () => clearTimeout(timer.current), []);

  const who = name.trim();
  const subject = `Joining AIMS Lab as a ${status || BLANK_STATUS} - ${who || BLANK_NAME}`;
  const missing = [!who && "add your name", !status && "choose your academic status"].filter(Boolean).join(" and ");
  const initials = who
    .split(/\s+/)
    .map((word) => Array.from(word)[0] ?? "")
    .filter((_, i, all) => i === 0 || i === all.length - 1)
    .join("")
    .toUpperCase();

  /** Takes the visitor to the first empty field instead of sending it empty. */
  const ask = () => {
    setAsked(true);
    (who ? statusField : nameField).current?.focus();
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(subject);
    } catch {
      return;
    }
    setCopied(true);
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="join-draft">
      {lead}
      <div className="join-open">
        <div className="join-node">
          <span className="join-photo" data-open aria-hidden>
            {initials}
          </span>
          <label className="join-name">
            <span>Your name</span>
            <input
              ref={nameField}
              type="text"
              name="name"
              autoComplete="name"
              maxLength={60}
              value={name}
              onChange={(event) => setName(event.target.value)}
            />
          </label>
        </div>

        <fieldset>
          <legend>Your academic status</legend>
          {STATUSES.map((item, i) => (
            <label key={item}>
              <input
                ref={i === 0 ? statusField : undefined}
                type="radio"
                name="status"
                value={item}
                checked={status === item}
                onChange={() => setStatus(item)}
              />
              {item}
            </label>
          ))}
        </fieldset>

        <div className="join-subject">
          <span>Subject line</span>
          <output>
            Joining AIMS Lab as a <b data-blank={!status || undefined}>{status || BLANK_STATUS}</b> -{" "}
            <b data-blank={!who || undefined}>{who || BLANK_NAME}</b>
          </output>
        </div>

        <div className="join-actions">
          {missing ? (
            <button
              type="button"
              className="ui-button"
              aria-disabled
              aria-describedby="join-missing"
              onClick={ask}
            >
              Open the email
            </button>
          ) : (
            <a
              className="ui-button ui-button-primary"
              href={`mailto:${email}?subject=${encodeURIComponent(subject)}`}
            >
              Open the email
            </a>
          )}
          <button
            type="button"
            className="ui-button join-copy"
            aria-disabled={Boolean(missing) || undefined}
            aria-describedby={missing ? "join-missing" : undefined}
            onClick={missing ? ask : copy}
          >
            <span aria-live="polite">{copied ? "Copied" : "Copy subject line"}</span>
          </button>
        </div>
        <p id="join-missing" className="ui-caption join-missing" data-asked={asked || undefined} aria-live="polite">
          {missing && `First, ${missing}.`}
        </p>
      </div>
    </div>
  );
}
