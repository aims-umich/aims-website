"use client";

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

export default function MemberForm({ initialData = {}, onChange }: FormProps) {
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
    }),
    // Only the list being edited goes out as a list. The pages that save a member
    // turn the others, still text here, into lists themselves.
    (fields, key) =>
      onChange(isList(key) ? { ...fields, [key]: splitList(fields[key], LISTS[key]) } : fields),
  );
  const required = useRequired(data);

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
          onValue={(url) => change("hero_image_url", url)}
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
      </FieldGroup>
    </FieldStack>
  );
}
