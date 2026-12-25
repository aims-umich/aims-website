import { Maximize2 } from "lucide-react";
import AdminWrapper from "@/components/admin/AdminWrapper";
import { IconButton, More } from "@/components/ui/parts";
import { Record, type RecordsView } from "@/components/ui/Records";
import { creditOf, leadOf, type Member } from "./member";
import { Background, ContactIcons, Credit, Portrait } from "./MemberParts";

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
        <div className="members-photo">
          <Portrait
            member={member}
            sizes={
              view === "grid"
                ? "(min-width: 1080px) 18vw, (min-width: 720px) 32vw, 48vw"
                : "88px"
            }
          />
          {/* On the foot of the photo, so that the card stays as tall as its neighbours. */}
          {view === "grid" && <Credit member={member} />}
        </div>
      }
      meta={[
        member.role,
        leadOf(member),
        view === "rows" && creditOf(member) && (
          <span key="credit" className="members-meta">
            <Credit member={member} />
          </span>
        ),
      ]}
      admin={<AdminWrapper onEdit={onEdit} label="Edit Member" />}
      actions={
        <div className="members-icons">
          {/* As many as the kit's column for them holds. The profile has them all. */}
          <ContactIcons member={member} most={3} />
          {view === "grid" && (
            <IconButton quiet label="Quick view" about={`of ${member.name}`} onClick={onQuickView}>
              <Maximize2 size={18} strokeWidth={1.75} aria-hidden />
            </IconButton>
          )}
        </div>
      }
    >
      {interests.length > 0 && <p className="members-keywords">{interests.join(", ")}</p>}
      {view === "rows" && member.bio && <p className="members-bio">{member.bio}</p>}
      {view === "rows" && hasBackground && (
        <More label="Show more" about={`about ${member.name}`}>
          <Background member={member} level="h5" />
        </More>
      )}
    </Record>
  );
}
