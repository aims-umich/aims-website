import { Maximize2 } from "lucide-react";
import AdminWrapper from "@/components/admin/AdminWrapper";
import { More } from "@/components/ui/parts";
import { Record, type RecordsView } from "@/components/ui/Records";
import { leadOf, type Member } from "./member";
import { Background, ContactIcons, Portrait } from "./MemberParts";

/** One member of the directory. The name and the photo lead to the profile. */
export default function MemberRecord({
  member,
  view,
  onQuickView,
  onEdit,
}: {
  member: Member;
  view: RecordsView;
  onQuickView: () => void;
  onEdit: () => void;
}) {
  const interests = member.interests ?? [];
  const hasBackground = interests.length > 0 || Boolean(member.education?.length);
  return (
    <Record
      level={4}
      title={member.name}
      href={`/members/${member.slug}`}
      media={
        <Portrait
          member={member}
          sizes={
            view === "grid"
              ? "(min-width: 1080px) 18vw, (min-width: 720px) 32vw, 48vw"
              : "88px"
          }
        />
      }
      meta={[member.role, leadOf(member)]}
      admin={<AdminWrapper onEdit={onEdit} label="Edit Member" />}
      actions={
        view === "grid" && (
          <div className="members-icons">
            <ContactIcons member={member} />
            <button
              type="button"
              className="members-icon"
              title="Quick view"
              aria-label={`Quick view of ${member.name}`}
              onClick={onQuickView}
            >
              <Maximize2 size={18} strokeWidth={1.75} aria-hidden />
            </button>
          </div>
        )
      }
    >
      {interests.length > 0 && <p className="members-keywords">{interests.join(", ")}</p>}
      {view === "rows" && member.bio && <p className="members-bio">{member.bio}</p>}
      {/* In the text, not in the actions, which would move down beside an open row. */}
      {view === "rows" && (
        <div className="members-foot">
          {hasBackground && (
            <More label="Show more">
              <Background member={member} level="h5" />
            </More>
          )}
          <div className="members-icons">
            <ContactIcons member={member} />
          </div>
        </div>
      )}
    </Record>
  );
}
