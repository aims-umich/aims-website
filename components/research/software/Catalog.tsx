"use client";

import { Code, Database } from "lucide-react";
import { useState } from "react";
import { GroupGlyph } from "@/components/site/Glyphs";
import { Choices } from "@/components/ui/Choices";
import Directory from "@/components/ui/Directory";
import { SearchField } from "@/components/ui/Fields";
import { EmptyState } from "@/components/ui/parts";
import { Button } from "@/components/ui/primitives";
import DatasetTable from "./DatasetTable";
import { type Filters, select } from "./resources";
import ToolList from "./ToolList";

const KINDS = [
  { value: "all", label: "All Resources" },
  { value: "software", label: "Software", icon: <Code size={18} strokeWidth={1.5} aria-hidden /> },
  {
    value: "datasets",
    label: "Datasets",
    icon: <Database size={18} strokeWidth={1.5} aria-hidden />,
  },
] as const;

const CATEGORIES = [
  { value: "all", label: "All Categories" },
  { value: "reactors", label: "Reactors", icon: <GroupGlyph id="reactors" width={18} height={18} /> },
  {
    value: "computing",
    label: "Computing",
    icon: <GroupGlyph id="computing" width={18} height={18} />,
  },
  { value: "controls", label: "Controls", icon: <GroupGlyph id="controls" width={18} height={18} /> },
] as const;

const NO_FILTERS: Filters = { kind: "all", category: "all", query: "" };

/** Everything the lab gives away: tools to install, then datasets to download. */
export default function Catalog() {
  const [filters, setFilters] = useState(NO_FILTERS);
  const change = (some: Partial<Filters>) => setFilters((now) => ({ ...now, ...some }));

  const { tools, datasets, pymaise } = select(filters);
  const total = tools.length + datasets.length + pymaise.length;
  const query = filters.query.trim();

  return (
    <Directory
      search={
        <SearchField
          label="Search resources"
          hideLabel
          placeholder="Search resources..."
          value={filters.query}
          onChange={(event) => change({ query: event.target.value })}
        />
      }
      filters={
        <>
          <Choices
            legend="Type"
            options={KINDS}
            value={filters.kind}
            onChange={(kind) => change({ kind })}
          />
          <Choices
            legend="Research group"
            options={CATEGORIES}
            value={filters.category}
            onChange={(category) => change({ category })}
          />
        </>
      }
      count={
        `Showing ${total} ${total === 1 ? "resource" : "resources"}` +
        (filters.kind === "all" ? "" : ` in ${filters.kind}`) +
        (filters.category === "all" ? "" : ` for ${filters.category}`) +
        (query && ` matching "${query}"`)
      }
    >
      {total === 0 && (
        <EmptyState
          title="No resources found"
          action={<Button onClick={() => setFilters(NO_FILTERS)}>Reset filters</Button>}
        >
          We couldn&apos;t find any resources matching your current filters.
        </EmptyState>
      )}

      {tools.length > 0 && (
        <section className="software-part" aria-labelledby="software">
          <h2 id="software" className="ui-heading">
            Software
          </h2>
          <ToolList tools={tools} />
        </section>
      )}

      {datasets.length + pymaise.length > 0 && (
        <section className="software-part" aria-labelledby="datasets">
          <h2 id="datasets" className="ui-heading">
            Datasets
          </h2>
          {datasets.length > 0 && <DatasetTable datasets={datasets} labelledBy="datasets" />}
          {pymaise.length > 0 && (
            <>
              <h3 id="pymaise-datasets" className="ui-subheading">
                PyMAISE Datasets
              </h3>
              <DatasetTable datasets={pymaise} labelledBy="pymaise-datasets" level={4} />
            </>
          )}
        </section>
      )}
    </Directory>
  );
}
