"use client";

import { useState } from "react";
import { parseCoverFocus } from "@/components/members/profile/cover-focus";
import { FieldGroup, FieldPair, FieldStack, TextArea, TextField } from "@/components/ui/Fields";
import {
  type FormProps,
  ImageUpload,
  OptionsField,
  splitList,
  useFields,
  useRequired,
} from "./shared";

const STATUSES = {
  "Principal Investigator": "Principal Investigator",
  Postdoc: "Postdoc",
  Graduate: "Graduate",
  Undergraduate: "Undergraduate",
  Alumni: "Alumni",
};

/** Stored as lists and edited as text, with this between two items. */
const LISTS = { interests: ",", education: "\n", degrees: "\n" } as const;
const isList = (key: string): key is keyof typeof LISTS => key in LISTS;

/** The columns that supabase/migrations/member_profile_fields.sql adds. */
const NEW_FIELDS = ["tagline", "hometown", "github", "scholar", "cover_focus"] as const;

export default function MemberForm({ initialData = {}, onChange }: FormProps) {
  // Saving a column that the table does not have fails, and until that SQL has been run it
  // has none of the new ones. A stored member shows which it has: a new field goes out
  // only when the member came with it, or when it is filled in. Looked up once, because
  // `initialData` is the draft that this form writes to.
  const [stored] = useState(() => NEW_FIELDS.filter((key) => key in initialData));

  const [data, change] = useFields(
    () => ({
      id: initialData.id || "",
      name: initialData.name || "",
      email: initialData.email || "",
      status: initialData.status || "Graduate",
      role: initialData.role || "",
      joined_date: initialData.joined_date || "",
      image_url: initialData.image_url || "",
      hero_image_url: initialData.hero_image_url || "",
      bio: initialData.bio || "",
      interests: Array.isArray(initialData.interests)
        ? initialData.interests.join(", ")
        : initialData.interests || "",
      education: Array.isArray(initialData.education)
        ? initialData.education.join("\n")
        : initialData.education || "",
      degrees: Array.isArray(initialData.degrees)
        ? initialData.degrees.join("\n")
        : initialData.degrees || "",
      department: initialData.department || "",
      linkedin: initialData.linkedin || "",
      website: initialData.website || "",
      slug: initialData.slug || "",
      tagline: initialData.tagline || "",
      hometown: initialData.hometown || "",
      github: initialData.github || "",
      scholar: initialData.scholar || "",
      cover_focus: initialData.cover_focus || "",
    }),
    (fields, key) => {
      const sent: Partial<typeof fields> = { ...fields };
      for (const field of NEW_FIELDS)
        if (!stored.includes(field) && !fields[field].trim()) delete sent[field];
      // Only the list being edited goes out as a list. The pages that save a member
      // turn the others, still text here, into lists themselves.
      onChange(isList(key) ? { ...sent, [key]: splitList(fields[key], LISTS[key]) } : sent);
    },
  );
  const required = useRequired(data);
  // The photo's focus is checked once it is written, not at every key.
  const [focusLeft, setFocusLeft] = useState(false);

  return (
    <FieldStack>
      <FieldGroup title="Member">
        <FieldPair>
          <TextField
            label="Name"
            placeholder="e.g. Jeremy Moon"
            value={data.name}
            onChange={(event) => change("name", event.target.value)}
            {...required("name", "Enter a name.")}
          />
          <TextField
            label="Email"
            placeholder="e.g. jeremoon@umich.edu"
            inputMode="email"
            autoCapitalize="none"
            value={data.email}
            onChange={(event) => change("email", event.target.value)}
            {...required("email", "Enter an email address.")}
          />
        </FieldPair>
        <FieldPair>
          <OptionsField
            label="Status"
            required
            options={STATUSES}
            value={data.status}
            onValue={(status) => change("status", status)}
          />
          <TextField
            label="Role"
            placeholder="e.g. PhD Student / Research Scholar"
            value={data.role}
            onChange={(event) => change("role", event.target.value)}
            {...required("role", "Enter a role.")}
          />
        </FieldPair>
        <TextField
          label="Tagline"
          hint="One short line about them, shown on the profile."
          placeholder="e.g. Teaching reactors to run themselves"
          value={data.tagline}
          onChange={(event) => change("tagline", event.target.value)}
        />
        <FieldPair>
          <TextField
            label="Joined Date"
            placeholder="e.g. September 2024"
            value={data.joined_date}
            onChange={(event) => change("joined_date", event.target.value)}
            {...required("joined_date", "Enter a month and year.")}
          />
          <TextField
            label="Department"
            placeholder="e.g. NERS"
            value={data.department}
            onChange={(event) => change("department", event.target.value)}
            {...required("department", "Enter a department.")}
          />
        </FieldPair>
        <TextField
          label="Hometown"
          hint="City and state, or city and country."
          placeholder="e.g. Ann Arbor, Michigan"
          value={data.hometown}
          onChange={(event) => change("hometown", event.target.value)}
        />
        <TextField
          label="Slug"
          hint={`The address of the profile: /members/${data.slug || "jeremoon"}`}
          placeholder="e.g. jeremoon"
          autoCapitalize="none"
          spellCheck={false}
          value={data.slug}
          onChange={(event) => change("slug", event.target.value)}
          {...required("slug", "Enter the last part of the profile's address.")}
        />
      </FieldGroup>

      <FieldGroup title="Pictures">
        <ImageUpload
          label="Profile Image"
          required
          folder="members/profile"
          value={data.image_url}
          onValue={(url) => change("image_url", url)}
        />
        <ImageUpload
          label="Hero Image"
          folder="members/hero"
          value={data.hero_image_url}
          onValue={(url) => {
            change("hero_image_url", url);
            // The focus was a point of the photo that was here before.
            change("cover_focus", "");
          }}
        />
        <TextField
          label="Hero Image Focus"
          hint="The part that stays in view, from the left and from the top. Empty means 50% 42%."
          placeholder="e.g. 50% 30%"
          autoComplete="off"
          value={data.cover_focus}
          onChange={(event) => {
            setFocusLeft(false);
            change("cover_focus", event.target.value);
          }}
          onBlur={() => setFocusLeft(true)}
          error={
            focusLeft && data.cover_focus.trim() && !parseCoverFocus(data.cover_focus)
              ? "Enter two percentages from 0 to 100, such as 50% 30%."
              : undefined
          }
        />
      </FieldGroup>

      <FieldGroup title="Profile">
        <TextArea
          label="Bio"
          grow
          rows={4}
          placeholder="Tell us about yourself..."
          value={data.bio}
          onChange={(event) => change("bio", event.target.value)}
        />
        <TextArea
          label="Interests"
          grow
          rows={1}
          hint="Separate them with commas."
          placeholder="e.g. AI, Machine Learning, Physics"
          value={data.interests}
          onChange={(event) => change("interests", event.target.value)}
        />
        <FieldPair>
          <TextArea
            label="Education"
            grow
            rows={3}
            hint="One per line."
            placeholder="e.g. University of Michigan"
            value={data.education}
            onChange={(event) => change("education", event.target.value)}
          />
          <TextArea
            label="Degrees"
            grow
            rows={3}
            hint="One per line."
            placeholder="e.g. B.S. in Data Science, 2027"
            value={data.degrees}
            onChange={(event) => change("degrees", event.target.value)}
          />
        </FieldPair>
        <FieldPair>
          <TextField
            label="LinkedIn URL"
            placeholder="https://linkedin.com/in/..."
            inputMode="url"
            value={data.linkedin}
            onChange={(event) => change("linkedin", event.target.value)}
          />
          <TextField
            label="Website URL"
            placeholder="https://..."
            inputMode="url"
            value={data.website}
            onChange={(event) => change("website", event.target.value)}
          />
        </FieldPair>
        <FieldPair>
          <TextField
            label="GitHub URL"
            hint="The full address, starting with https://"
            placeholder="https://github.com/..."
            inputMode="url"
            value={data.github}
            onChange={(event) => change("github", event.target.value)}
          />
          <TextField
            label="Google Scholar URL"
            hint="The full address, starting with https://"
            placeholder="https://scholar.google.com/citations?user=..."
            inputMode="url"
            value={data.scholar}
            onChange={(event) => change("scholar", event.target.value)}
          />
        </FieldPair>
      </FieldGroup>
    </FieldStack>
  );
}
