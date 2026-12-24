"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import Bone from "@/components/ui/Bone";
import { Choices } from "@/components/ui/Choices";
import Directory, { RecordsViewSwitch } from "@/components/ui/Directory";
import { SearchField } from "@/components/ui/Fields";
import { EmptyState } from "@/components/ui/parts";
import { Button, Section } from "@/components/ui/primitives";
import { RecordBones, Records, type RecordsView } from "@/components/ui/Records";
import { byStage, CATEGORIES, type Category, inCategory, matches, type Member } from "./member";
import MemberRecord from "./MemberRecord";
import QuickView from "./QuickView";
import { useMemberEditor } from "./useMemberEditor";

/** Everyone in the lab by career stage, to search and filter. `null` while they load. */
export default function MemberDirectory({ members }: { members: Member[] | null }) {
  const router = useRouter();
  const [category, setCategory] = useState<Category>("all");
  const [query, setQuery] = useState("");
  const [view, setView] = useState<RecordsView>("grid");
  const [viewing, setViewing] = useState<Member | null>(null);
  const section = useRef<HTMLElement>(null);
  const refresh = () => router.refresh();
  const { edit, editor } = useMemberEditor({ onSaved: refresh, onDeleted: refresh });

  const found = (members ?? []).filter((member) => matches(member, query));
  const shown = found.filter((member) => inCategory(member, category));
  /** "All Members" is the lab today, so it says where the others are. */
  const alumni = category === "all" ? found.length - shown.length : 0;

  // The button goes away with the list it closes, so the focus moves to the filter.
  const showAlumni = () => {
    setCategory("Alumni");
    section.current?.scrollIntoView({ behavior: "instant" });
    section.current
      ?.querySelector<HTMLInputElement>('input[value="Alumni"]')
      ?.focus({ preventScroll: true });
  };

  const alumniButton = (
    <Button small onClick={showAlumni}>
      Show alumni
    </Button>
  );

  return (
    <Section ref={section} labelledBy="members-list" aria-busy={members === null || undefined}>
      <h2 id="members-list" className="sr-only">
        Members
      </h2>
      <Directory
        search={
          <SearchField
            label="Search members"
            hideLabel
            placeholder="Search members..."
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        }
        filters={
          <Choices legend="Status" options={CATEGORIES} value={category} onChange={setCategory} />
        }
        view={<RecordsViewSwitch value={view} onChange={setView} />}
        count={
          members
            ? `Showing ${shown.length} ${shown.length === 1 ? "member" : "members"}`
            : "Loading members"
        }
      >
        {members === null ? (
          <LoadingGroups />
        ) : members.length === 0 ? (
          <EmptyState
            title="The members could not be loaded."
            action={<Button onClick={refresh}>Try again</Button>}
          />
        ) : (
          <>
            {byStage(shown).map((group) => (
              <section
                key={group.stage}
                className="ui-ledger members-group"
                data-view={view}
                aria-label={group.stage}
              >
                <h3 className="ui-subheading">
                  {group.stage} <span>{group.members.length}</span>
                </h3>
                <Records view={view} shape="portrait" label={group.stage}>
                  {group.members.map((member) => (
                    <MemberRecord
                      key={member.id}
                      member={member}
                      view={view}
                      onQuickView={() => setViewing(member)}
                      onEdit={() => edit(member)}
                    />
                  ))}
                </Records>
              </section>
            ))}
            {shown.length === 0 && (
              <EmptyState
                title="No members found matching your criteria."
                action={
                  <div className="ui-actions">
                    <Button
                      small
                      onClick={() => {
                        setCategory("all");
                        setQuery("");
                      }}
                    >
                      Reset filters
                    </Button>
                    {alumni > 0 && alumniButton}
                  </div>
                }
              />
            )}
            {shown.length > 0 && alumni > 0 && (
              <div className="ui-ledger members-group" data-view="more">
                <h3 className="ui-subheading">
                  Alumni <span>{alumni}</span>
                </h3>
                <div>{alumniButton}</div>
              </div>
            )}
          </>
        )}
      </Directory>
      <QuickView member={viewing} onClose={() => setViewing(null)} />
      {editor}
    </Section>
  );
}

/** The first two groups of the grid, at their real size. */
function LoadingGroups() {
  return [1, 8].map((count) => (
    <div key={count} className="ui-ledger members-group" data-view="grid" aria-hidden>
      <div className="ui-subheading">
        <Bone lines={1} />
      </div>
      <Records view="grid" shape="portrait">
        <RecordBones count={count} />
      </Records>
    </div>
  ));
}
