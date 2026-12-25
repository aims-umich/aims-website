"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  type FormEvent,
  type MouseEvent,
  type ReactNode,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { CircleAlert, Eye, Pencil } from "lucide-react";
import { ViewSwitch } from "@/components/ui/Choices";
import Dialog from "@/components/ui/Dialog";
import { FieldNote, TextArea, TextField } from "@/components/ui/Fields";
import { BackLink, Fact, Facts } from "@/components/ui/parts";
import { Button, TextButton } from "@/components/ui/primitives";
import { LIMITS, type OwnField } from "@/lib/supabase/rules";
import { labelOf } from "@/lib/supabase/trail";
import { type Member, portraitOf } from "../member";
import { type Draft, previewOf, type School } from "./draft";
import ListEditor from "./ListEditor";
import type { Section } from "./messages";
import { CoverFocusPicker, NOT_YET, PhotoField } from "./PhotoFields";
import PreviewPane from "./PreviewPane";
import { type ProfileDraft, useProfileDraft } from "./useProfileDraft";
import "./editor.css";

/** The groups are found by this, from the preview and by the focus. */
function Group({
  section,
  title,
  children,
}: {
  section: Section;
  title: string;
  children: ReactNode;
}) {
  return (
    <section
      className="editor-group"
      data-section={section}
      aria-labelledby={`edit-${section}`}
    >
      <h2 id={`edit-${section}`} tabIndex={-1}>
        {title}
      </h2>
      {children}
    </section>
  );
}

/**
 * The tool in which members write their own page: the fields on the left, the real page on
 * the right, changing as they type. On a phone the two take turns.
 */
export default function ProfileEditor({
  stored,
  missing,
  previewHref,
}: {
  stored: Member;
  /** Fields that the database has no column for yet. */
  missing: OwnField[];
  previewHref: string;
}) {
  const router = useRouter();
  const editor = useProfileDraft(stored, missing);
  const { draft, isDirty, step, outcome, save } = editor;

  const [side, setSide] = useState<"edit" | "preview">("edit");
  const [section, setSection] = useState<Section | null>(null);
  const [asking, setAsking] = useState<{ to: string } | "discard" | null>(null);
  const root = useRef<HTMLElement>(null);
  const profileHref = `/members/${stored.slug}`;
  const profile = useMemo(() => previewOf(draft), [draft]);

  /** A press on the preview brings the fields of that part, ready to type in. */
  const goTo = useCallback((wanted: Section) => {
    setSide("edit");
    setSection(wanted);
    // Once the fields are on the screen: a phone was showing the preview.
    requestAnimationFrame(() => {
      const group = root.current?.querySelector(`[data-section="${wanted}"]`);
      group?.scrollIntoView({ block: "start" });
      group
        ?.querySelector<HTMLElement>(":is(input, textarea, button, [role=slider]):not(:disabled)")
        ?.focus({ preventScroll: true });
    });
  }, []);

  const submit = async (event?: FormEvent) => {
    event?.preventDefault();
    if (await save()) return;
    // The first field with an error, once it says so.
    requestAnimationFrame(() => {
      const wrong = root.current?.querySelector<HTMLElement>(
        '.editor-fields [aria-invalid="true"], .editor-fields .ui-field-error',
      );
      if (!wrong) return;
      setSide("edit");
      requestAnimationFrame(() => {
        wrong.scrollIntoView({ block: "center" });
        wrong.focus({ preventScroll: true });
      });
    });
  };

  // What the browser's own save does here.
  const latestSubmit = useRef(submit);
  useEffect(() => {
    latestSubmit.current = submit;
  });
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "s" || !(event.metaKey || event.ctrlKey) || event.altKey) return;
      event.preventDefault();
      void latestSubmit.current();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  const askBeforeLeaving = (event: MouseEvent) => {
    const link = (event.target as Element).closest("a");
    // A new tab leaves this one as it is.
    if (!link || !isDirty || event.metaKey || event.ctrlKey || event.shiftKey) return;
    event.preventDefault();
    setAsking({ to: link.getAttribute("href") ?? profileHref });
  };

  return (
    <main
      ref={root}
      className="ui-page editor"
      data-side={side}
      onClickCapture={askBeforeLeaving}
    >
      <div className="editor-side">
        <header className="editor-head">
          <BackLink href={profileHref}>Back to your page</BackLink>
          <h1>Edit your page</h1>
        </header>

        <form
          className="editor-fields"
          noValidate
          aria-label="Your page"
          onSubmit={submit}
          onFocus={({ target }) => {
            const group = target.closest<HTMLElement>("[data-section]");
            if (group) setSection(group.dataset.section as Section);
          }}
        >
          <Fields editor={editor} />
        </form>
      </div>

      <PreviewPane src={previewHref} profile={profile} section={section} onEdit={goTo} />

      <footer className="editor-foot">
        <Said editor={editor} profileHref={profileHref} />
        <div className="editor-actions" data-idle={(!isDirty && !step) || undefined}>
          <div className="editor-turns">
            <ViewSwitch
              label="Show"
              options={[
                { value: "edit", label: "Edit", icon: <Pencil size={16} strokeWidth={1.75} aria-hidden /> },
                { value: "preview", label: "Preview", icon: <Eye size={17} strokeWidth={1.75} aria-hidden /> },
              ]}
              value={side}
              onChange={setSide}
            />
          </div>
          <p className="editor-state" role="status" data-dirty={(isDirty && !step) || undefined}>
            {step ?? (isDirty ? "Unsaved changes" : outcome?.kind === "saved" ? "Saved" : "No changes")}
          </p>
          <Button
            small
            disabled={!isDirty || step !== null}
            className="editor-discard"
            onClick={() => setAsking("discard")}
          >
            Discard
          </Button>
          <Button small primary disabled={!isDirty} busy={step !== null} onClick={() => submit()}>
            Save
          </Button>
        </div>
      </footer>

      <Dialog
        open={asking !== null}
        onClose={() => setAsking(null)}
        title={asking === "discard" ? "Discard your changes?" : "Leave without saving?"}
        size="small"
        footer={
          <>
            <Button onClick={() => setAsking(null)}>Keep editing</Button>
            <Button
              danger
              primary
              onClick={() => {
                setAsking(null);
                if (asking === "discard") editor.discard();
                else if (asking) {
                  editor.abandon();
                  router.push(asking.to);
                }
              }}
            >
              {asking === "discard" ? "Discard" : "Leave"}
            </Button>
          </>
        }
      >
        <p>
          {asking === "discard"
            ? "Every field goes back to what is on your page now."
            : "What you changed is not on your page yet and will be lost."}
        </p>
      </Dialog>
    </main>
  );
}

/** What came of the last save, above the buttons. */
function Said({ editor, profileHref }: { editor: ProfileDraft; profileHref: string }) {
  const { outcome, isDirty } = editor;
  const [isLeaving, setIsLeaving] = useState(false);
  if (!outcome) return null;

  if (outcome.kind === "resumed")
    return (
      <p className="editor-said" role="status">
        Your unsaved changes from before are back. Photos have to be chosen again.
      </p>
    );

  if (outcome.kind === "saved")
    return (
      <p className="editor-said" role="status">
        {isDirty ? "What you had when you pressed Save is on your page." : "Your page is up to date."}{" "}
        <Link href={profileHref}>See your page</Link>
        {outcome.unavailable.length > 0 &&
          ` Not saved, because the database has no place for it yet: ${outcome.unavailable.map(labelOf).join(", ")}.`}
      </p>
    );

  const isSignedOut = outcome.reason === "signed-out";
  return (
    <div className="editor-said" data-refused role="alert">
      <CircleAlert size={17} strokeWidth={2} aria-hidden />
      <div>
        <p>
          {isSignedOut
            ? "You are signed out, so nothing was saved. What you wrote is kept while you sign in again; photos have to be chosen again."
            : outcome.message}
        </p>
        {isSignedOut && (
          <TextButton
            small
            disabled={isLeaving}
            onClick={() => {
              setIsLeaving(true);
              editor.signInAgain().finally(() => setIsLeaving(false));
            }}
          >
            Sign in again
          </TextButton>
        )}
      </div>
    </div>
  );
}

/* ----------------------------------------------------------------- The fields */

type TextKey = Exclude<keyof Draft, "interests" | "schools" | "image_url" | "hero_image_url">;

const LINKS: { field: TextKey; label: string; placeholder: string }[] = [
  { field: "linkedin", label: "LinkedIn", placeholder: "https://www.linkedin.com/in/..." },
  { field: "website", label: "Website", placeholder: "https://..." },
  { field: "github", label: "GitHub", placeholder: "https://github.com/..." },
  { field: "scholar", label: "Google Scholar", placeholder: "https://scholar.google.com/..." },
];

function Fields({ editor }: { editor: ProfileDraft }) {
  const { draft, row, change, leave, errorOf, isMissing } = editor;

  /** One plain field, with how much of its room is used. */
  const text = (field: TextKey, hint?: string, most?: number) => ({
    value: draft[field],
    onChange: (event: { target: { value: string } }) => change(field, event.target.value),
    onBlur: () => leave(field),
    disabled: isMissing(field),
    error: errorOf(field),
    hint: isMissing(field) ? NOT_YET : <Room hint={hint} used={draft[field]} most={most} />,
  });

  /** One line of a list, whose label is only heard. */
  const line = (key: string, label: string) => ({
    label,
    hideLabel: true,
    grow: true,
    rows: 1,
    error: errorOf(key),
    onBlur: () => leave(key),
  });

  const photo = (field: "image_url" | "hero_image_url") => ({
    hasPhoto: draft[field] !== "",
    isReading: editor.reading === field,
    error: errorOf(field),
    onFile: (file: File) => editor.choose(field, file),
    onRemove: () => editor.removePicture(field),
  });

  const setSchool = (at: number, school: School) =>
    change("schools", draft.schools.map((one, i) => (i === at ? school : one)));

  return (
    <>
      <Group section="photos" title="Photos">
        <PhotoField
          beside
          label="Portrait"
          hint="It is cropped to an upright 4:5 around its upper part. Leave some room above the head, so that the whole face stays in it."
          {...photo("image_url")}
        >
          <div className="editor-portrait">
            {/* A file of this browser, or a stored one: neither is resized. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={portraitOf({ ...row, image_url: draft.image_url })} alt="Your portrait as it is cropped" />
          </div>
        </PhotoField>
        <PhotoField
          label="Cover photo"
          hint="A wide photo across the top of your page. Without one, your portrait takes that place."
          {...photo("hero_image_url")}
        >
          {draft.hero_image_url && (
            <CoverFocusPicker
              src={draft.hero_image_url}
              value={draft.cover_focus}
              disabled={isMissing("cover_focus")}
              onChange={(value) => change("cover_focus", value)}
            />
          )}
        </PhotoField>
      </Group>

      <Group section="headline" title="Headline">
        <TextField label="Tagline" {...text("tagline", "One line under your name.", LIMITS.tagline)} />
      </Group>

      <Group section="biography" title="Biography">
        <TextArea
          label="Biography"
          hideLabel
          grow
          rows={7}
          {...text("bio", "The first sentence is set large. A blank line starts a paragraph.", LIMITS.bio)}
        />
      </Group>

      <Group section="interests" title="Research Interests">
        <ListEditor
          noun="interest"
          items={draft.interests}
          blank=""
          nameOf={(interest) => interest}
          most={LIMITS.interests.items}
          onChange={(interests) => change("interests", interests)}
          field={(interest, i, keys) => (
            <TextArea
              {...line(`interests.${i}`, `Interest ${i + 1}`)}
              {...keys}
              value={interest}
              onChange={({ target }) =>
                change("interests", draft.interests.map((one, j) => (j === i ? target.value : one)))
              }
            />
          )}
        />
        <FieldNote id="interests" error={errorOf("interests")} />
      </Group>

      <Group section="education" title="Education">
        <ListEditor
          noun="school"
          items={draft.schools}
          blank={{ school: "", degrees: [""] }}
          nameOf={({ school }) => school}
          most={LIMITS.education.items}
          onChange={(schools) => change("schools", schools)}
          field={(school, i, keys) => (
            <TextArea
              {...line(`schools.${i}`, `School ${i + 1}`)}
              {...keys}
              placeholder="School"
              value={school.school}
              onChange={({ target }) => setSchool(i, { ...school, school: target.value })}
            />
          )}
          below={(school, i) => (
            <ListEditor
              noun="degree"
              within={`at ${school.school.trim() || `school ${i + 1}`}`}
              items={school.degrees}
              blank=""
              nameOf={(degree) => degree}
              most={LIMITS.degrees.items}
              least={1}
              onChange={(degrees) => setSchool(i, { ...school, degrees })}
              field={(degree, j, keys) => (
                <TextArea
                  {...line(`schools.${i}.${j}`, `Degree ${j + 1} at ${school.school.trim() || `school ${i + 1}`}`)}
                  {...keys}
                  placeholder="Degree and year"
                  value={degree}
                  onChange={({ target }) =>
                    setSchool(i, {
                      ...school,
                      degrees: school.degrees.map((one, k) => (k === j ? target.value : one)),
                    })
                  }
                />
              )}
            />
          )}
        />
        <FieldNote id="schools" error={errorOf("schools")} />
      </Group>

      <Group section="hometown" title="Hometown">
        <TextField
          label="Hometown"
          hideLabel
          {...text("hometown", "City and state or country.", LIMITS.hometown)}
        />
      </Group>

      <Group section="links" title="Links">
        {LINKS.map(({ field, label, placeholder }) => (
          <TextField
            key={field}
            label={label}
            placeholder={placeholder}
            inputMode="url"
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            {...text(field)}
          />
        ))}
      </Group>

      <Group section="admin" title="Set by the lab">
        <p className="ui-field-hint">An admin changes these.</p>
        <Facts>
          <Fact name="Name">{row.name}</Fact>
          <Fact name="Role">{row.role}</Fact>
          <Fact name="Status">{row.status}</Fact>
          <Fact name="Email">{row.email}</Fact>
          <Fact name="Joined">{row.joined_date}</Fact>
          <Fact name="Department">{row.department}</Fact>
        </Facts>
      </Group>
    </>
  );
}

/** A hint, and how many characters are used of those there are. */
function Room({ hint, used, most }: { hint?: string; used: string; most?: number }) {
  if (!most) return hint ?? null;
  return (
    <span className="editor-room">
      <span>{hint}</span>
      <span>
        {used.trim().length} of {most}
      </span>
    </span>
  );
}
