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

interface ResearchFormProps extends FormProps {
  /** Has no effect: the form has no such checkbox any more. */
  hideRecentCheckbox?: boolean;
}

const TYPES = { publication: "Publication", project: "Project" };
const GROUPS = { reactors: "Reactors", computing: "Computing", controls: "Controls" };
const STATUSES = { Completed: "Completed", Ongoing: "Ongoing" };

export default function ResearchForm({ initialData = {}, onChange }: ResearchFormProps) {
  const [data, change] = useFields(
    () => ({
      id: initialData.id || "",
      type: initialData.type || "publication",
      title: initialData.title || "",
      group_name: initialData.group_name || "reactors",
      image_url: initialData.image_url || "",
      authors: initialData.authors?.join(", ") || "",
      journal: initialData.journal || "",
      year: initialData.year || new Date().getFullYear(),
      timestamp: initialData.timestamp || Math.floor(Date.now() / 1000),
      abstract: initialData.abstract || "",
      keywords: initialData.keywords?.join(", ") || "",
      doi: initialData.doi || "",
      pdf_url: initialData.pdf_url || "",
      status: initialData.status || "Completed",
    }),
    (fields) =>
      onChange({
        ...fields,
        authors: splitList(fields.authors, ","),
        keywords: splitList(fields.keywords, ","),
      }),
  );
  const required = useRequired(data);

  return (
    <FieldStack>
      <FieldGroup title="Paper or project">
        <TextArea
          label="Title"
          grow
          rows={1}
          placeholder="Enter paper or project title"
          value={data.title}
          onChange={(event) => change("title", event.target.value)}
          {...required("title", "Enter a title.")}
        />
        <FieldPair>
          <OptionsField
            label="Type"
            required
            options={TYPES}
            value={data.type}
            onValue={(type) => change("type", type)}
          />
          <OptionsField
            label="Research Group"
            required
            options={GROUPS}
            value={data.group_name}
            onValue={(group) => change("group_name", group)}
          />
        </FieldPair>
        <TextArea
          label="Authors"
          grow
          rows={1}
          hint="Separate them with commas."
          placeholder="Author 1, Author 2, Author 3"
          value={data.authors}
          onChange={(event) => change("authors", event.target.value)}
        />
        <TextField
          label="Journal / Venue"
          placeholder="e.g., Nature, ANS M&C"
          value={data.journal}
          onChange={(event) => change("journal", event.target.value)}
        />
        <FieldPair>
          <TextField
            label="Year"
            type="number"
            value={data.year.toString()}
            onChange={(event) => change("year", parseInt(event.target.value) || 0)}
          />
          <OptionsField
            label="Status"
            options={STATUSES}
            value={data.status}
            onValue={(status) => change("status", status)}
          />
        </FieldPair>
      </FieldGroup>

      <FieldGroup title="Summary">
        <TextArea
          label="Abstract / Description"
          grow
          rows={4}
          placeholder="Detailed summary..."
          value={data.abstract}
          onChange={(event) => change("abstract", event.target.value)}
        />
        <TextArea
          label="Keywords"
          grow
          rows={1}
          hint="Separate them with commas."
          placeholder="AI, Nuclear, CFD"
          value={data.keywords}
          onChange={(event) => change("keywords", event.target.value)}
        />
        <ImageUpload
          label="Cover Image"
          required
          folder="research"
          value={data.image_url}
          onValue={(url) => change("image_url", url)}
        />
      </FieldGroup>

      <FieldGroup title="Links">
        <FieldPair>
          <TextField
            label="DOI"
            placeholder="https://doi.org/..."
            inputMode="url"
            value={data.doi}
            onChange={(event) => change("doi", event.target.value)}
          />
          <TextField
            label="PDF URL"
            placeholder="/pdfs/paper.pdf or https://..."
            inputMode="url"
            value={data.pdf_url}
            onChange={(event) => change("pdf_url", event.target.value)}
          />
        </FieldPair>
      </FieldGroup>
    </FieldStack>
  );
}
