"use client";

import { CheckboxField, FieldStack, TextField } from "@/components/ui/Fields";
import { type FormProps, useFields, useRequired } from "./shared";

export default function ProjectForm({ initialData = {}, onChange }: FormProps) {
  const [data, change] = useFields(
    () => ({
      id: initialData.id || "",
      title: initialData.title || "",
      link: initialData.link || "",
      group_name: initialData.group_name || "reactors",
      is_wip: initialData.is_wip ?? false,
    }),
    onChange,
  );
  const required = useRequired(data);

  return (
    <FieldStack>
      <TextField
        label="Project Title"
        placeholder="e.g., Machine Learning for Nuclear Reactors"
        value={data.title}
        onChange={(event) => change("title", event.target.value)}
        {...required("title", "Enter the title of the project.")}
      />
      <TextField
        label="Link / Further Read"
        hint="Leave it empty if the work is in progress."
        placeholder="https://..."
        inputMode="url"
        value={data.link}
        onChange={(event) => change("link", event.target.value)}
      />
      <CheckboxField
        label="Work in Progress"
        checked={data.is_wip}
        onChange={(event) => change("is_wip", event.target.checked)}
      />
      {!initialData.group_name && (
        <p className="ui-field-hint">
          Note: This project will be added to the current research group.
        </p>
      )}
    </FieldStack>
  );
}
