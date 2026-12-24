"use client";

import { useState } from "react";
import { FieldGroup, FieldPair, FieldStack, TextField } from "@/components/ui/Fields";
import { type FormProps, useFields } from "./shared";

interface Place {
  lat: number;
  lng: number;
  country: string;
}

const nowhere = (): Place => ({ lat: 0, lng: 0, country: "" });

export default function MapConnectionForm({ initialData = {}, onChange }: FormProps) {
  const [data, change] = useFields<{ start: Place; end: Place }>(
    () => ({ start: initialData.start || nowhere(), end: initialData.end || nowhere() }),
    onChange,
  );

  return (
    <FieldStack>
      <PlaceFields
        title="Start Location"
        example="Dubai, UAE"
        place={data.start}
        onPlace={(fields) => change("start", (place) => ({ ...place, ...fields }))}
      />
      <PlaceFields
        title="End Location"
        example="Ann Arbor, MI, USA"
        place={data.end}
        onPlace={(fields) => change("end", (place) => ({ ...place, ...fields }))}
      />
    </FieldStack>
  );
}

function PlaceFields({
  title,
  example,
  place,
  onPlace,
}: {
  title: string;
  example: string;
  place: Place;
  onPlace: (fields: Partial<Place>) => void;
}) {
  return (
    <FieldGroup title={title}>
      <TextField
        label="Country / City Name"
        placeholder={example}
        value={place.country}
        onChange={(event) => onPlace({ country: event.target.value })}
      />
      <FieldPair short>
        <DegreesField label="Latitude" value={place.lat} onValue={(lat) => onPlace({ lat })} />
        <DegreesField label="Longitude" value={place.lng} onValue={(lng) => onPlace({ lng })} />
      </FieldPair>
    </FieldGroup>
  );
}

/** Keeps what is typed as text: "-" and "." are no numbers yet, but lead to one. */
function DegreesField({
  label,
  value,
  onValue,
}: {
  label: string;
  value: number;
  onValue: (value: number) => void;
}) {
  const [text, setText] = useState(String(value));
  return (
    <TextField
      label={label}
      type="number"
      step="any"
      value={text}
      error={Number.isNaN(value) ? "Enter a number." : undefined}
      onChange={(event) => {
        setText(event.target.value);
        onValue(parseFloat(event.target.value));
      }}
    />
  );
}
