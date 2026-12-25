"use client";

import Image from "next/image";
import Link from "next/link";
import { useId, useRef, useState, useSyncExternalStore } from "react";
import { CircleAlert } from "lucide-react";
import Dialog from "@/components/ui/Dialog";
import PageHead from "@/components/ui/PageHead";
import Pagination from "@/components/ui/Pagination";
import { Disclosure, EmptyState } from "@/components/ui/parts";
import { Button, Section } from "@/components/ui/primitives";
import {
  type ActivityEntry,
  type ActivityPage,
  getActivity,
  restoreGalleryPhoto,
} from "@/lib/supabase/actions/activity";
import type { Result } from "@/lib/supabase/rules";
import { fieldChanges, type Shown, timeAgo } from "./values";
import "./activity.css";

const UNREACHABLE: Result<ActivityPage> = {
  ok: false,
  reason: "failed",
  message: "The site could not be reached.",
};

/** The trail of changes, newest first, with what each one changed. */
export default function Activity({ first }: { first: Result<ActivityPage> }) {
  const [answer, setAnswer] = useState(first);
  const [isLoading, setIsLoading] = useState(false);
  const top = useRef<HTMLDivElement>(null);

  const load = async (page: number) => {
    setIsLoading(true);
    setAnswer(await getActivity(page).catch(() => UNREACHABLE));
    setIsLoading(false);
  };

  return (
    <>
      <PageHead
        title="Activity"
        intro="Every change to a member's page or to the gallery, newest first. Only admins see this."
      />
      <Section labelledBy="page-title" className="activity">
        <div ref={top} className="ui-wrap" aria-busy={isLoading}>
          {!answer.ok ? (
            <EmptyState
              title={
                answer.reason === "unavailable"
                  ? "The activity is not set up yet"
                  : "The activity cannot be shown"
              }
              action={
                <Button busy={isLoading} onClick={() => load(1)}>
                  Try again
                </Button>
              }
            >
              {answer.message}
            </EmptyState>
          ) : answer.entries.length === 0 ? (
            <EmptyState title="No changes yet">
              The next change to a member&apos;s page or to the gallery appears here.
            </EmptyState>
          ) : (
            <>
              <p className="ui-caption activity-count" role="status">
                {answer.total} {answer.total === 1 ? "change" : "changes"}
              </p>
              <ul className="ui-rows">
                {answer.entries.map((entry) => (
                  <Entry key={entry.id} entry={entry} onRestored={() => load(1)} />
                ))}
              </ul>
              <Pagination
                page={answer.page}
                total={answer.pageCount}
                onChange={async (page) => {
                  await load(page);
                  top.current?.scrollIntoView({ block: "start" });
                }}
              />
            </>
          )}
        </div>
      </Section>
    </>
  );
}

const never = () => () => {};
/** The server does not know the reader's clock or time zone, so it leaves both to the browser. */
const useIsInBrowser = () =>
  useSyncExternalStore(
    never,
    () => true,
    () => false,
  );

function When({ at }: { at: string }) {
  const isInBrowser = useIsInBrowser();
  const [now] = useState(() => Date.now());
  if (!isInBrowser) return <time dateTime={at}>{at.slice(0, 10)}</time>;
  const exact = new Date(at).toLocaleString("en-US", { dateStyle: "medium", timeStyle: "medium" });
  return (
    <time dateTime={at} tabIndex={0} className="activity-when" aria-label={`${timeAgo(at, now)}, ${exact}`}>
      {timeAgo(at, now)}
      <span aria-hidden>{exact}</span>
    </time>
  );
}

function Entry({ entry, onRestored }: { entry: ActivityEntry; onRestored: () => void }) {
  const { actor, profile, summary, before, after, failed, restorable } = entry;
  const [isOpen, setIsOpen] = useState(false);
  const panel = useId();
  const changes = fieldChanges(before, after);
  const isAbout = profile && profile.slug !== actor.slug;

  return (
    <li className="activity-entry" data-failed={failed || undefined}>
      <When at={entry.at} />
      <div className="activity-who">
        {actor.slug ? (
          <Link href={`/members/${actor.slug}`}>{actor.name}</Link>
        ) : (
          <span>{actor.email}</span>
        )}
        <span>{actor.kind === "admin" ? "Admin" : "Member"}</span>
      </div>
      <div className="activity-what">
        <p>
          {summary}
          {isAbout && (
            <>
              {" "}
              of <Link href={`/members/${profile.slug}`}>{profile.name}</Link>
            </>
          )}
        </p>
        {failed && <p className="activity-failed">This change was not made.</p>}
      </div>
      <div className="activity-do" data-restorable={restorable || undefined}>
        {restorable && <Restore entry={entry} onRestored={onRestored} />}
        {changes.length > 0 && (
          <Disclosure
            label={isOpen ? "Hide" : "Show change"}
            about={`: ${summary}`}
            open={isOpen}
            panel={panel}
            onToggle={() => setIsOpen(!isOpen)}
          />
        )}
      </div>
      <div id={panel} className="activity-change" hidden={!isOpen}>
        {isOpen && (
          <table>
            <thead>
              <tr>
                <th scope="col">Field</th>
                {before && <th scope="col">{after ? "Before" : "What was deleted"}</th>}
                {after && <th scope="col">{before ? "After" : "What was added"}</th>}
              </tr>
            </thead>
            <tbody>
              {changes.map(({ field, label, old, now }) => (
                <tr key={field}>
                  <th scope="row">{label}</th>
                  {before && (
                    <td data-side={after ? "Before" : undefined}>
                      <Value shown={old} what={`${label}, before`} />
                    </td>
                  )}
                  {after && (
                    <td data-side={before ? "After" : undefined}>
                      <Value shown={now} what={`${label}, after`} />
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </li>
  );
}

function Value({ shown, what }: { shown: Shown; what: string }) {
  const [isGone, setIsGone] = useState(false);
  if (shown.kind === "nothing") return <span className="activity-nothing">Empty</span>;
  if (shown.kind === "text") return <p>{shown.text}</p>;
  if (isGone) return <span className="activity-nothing">The file is not stored any more.</span>;
  return (
    <a href={shown.text} target="_blank" rel="noopener noreferrer" className="activity-picture">
      <Image src={shown.text} alt={what} fill sizes="200px" onError={() => setIsGone(true)} />
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}

/** Puts a deleted photo back into the gallery, once that is confirmed. */
function Restore({ entry, onRestored }: { entry: ActivityEntry; onRestored: () => void }) {
  const [isAsking, setIsAsking] = useState(false);
  const [isBusy, setIsBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const title = typeof entry.before?.title === "string" ? entry.before.title : "";
  const src = typeof entry.before?.src === "string" ? entry.before.src : "";

  const restore = async () => {
    setIsBusy(true);
    setProblem(null);
    const answer = await restoreGalleryPhoto(entry.id).catch(() => UNREACHABLE);
    setIsBusy(false);
    if (!answer.ok) return setProblem(answer.message);
    setIsAsking(false);
    onRestored();
  };

  return (
    <>
      <Button small onClick={() => setIsAsking(true)}>
        Restore<span className="sr-only"> the photo {title}</span>
      </Button>
      <Dialog
        open={isAsking}
        onClose={() => setIsAsking(false)}
        title="Restore this photo?"
        size="small"
        footer={
          <>
            <Button onClick={() => setIsAsking(false)}>Cancel</Button>
            <Button primary busy={isBusy} onClick={restore}>
              {isBusy ? "Restoring..." : "Restore"}
            </Button>
          </>
        }
      >
        <div className="activity-restore">
          {src.startsWith("/") && (
            <div className="activity-picture">
              <Image src={src} alt="" fill sizes="200px" />
            </div>
          )}
          <p>{title ? `"${title}" goes back into the gallery as it was.` : "It goes back into the gallery as it was."}</p>
          {problem && (
            <p className="activity-problem" role="alert">
              <CircleAlert size={16} strokeWidth={2} aria-hidden />
              {problem}
            </p>
          )}
        </div>
      </Dialog>
    </>
  );
}
