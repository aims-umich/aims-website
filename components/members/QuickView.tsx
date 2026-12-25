import Dialog from "@/components/ui/Dialog";
import { ButtonLink } from "@/components/ui/primitives";
import { leadOf, type Member } from "./member";
import { Background, ContactIcons, Credit, Portrait } from "./MemberParts";

/** A member at a glance, without leaving the directory. */
export default function QuickView({
  member,
  onClose,
}: {
  member: Member | null;
  onClose: () => void;
}) {
  return (
    <Dialog
      open={member !== null}
      onClose={onClose}
      title={member?.name ?? ""}
      footer={
        member && (
          <>
            <div className="members-icons" data-start>
              <ContactIcons member={member} />
            </div>
            <ButtonLink primary href={`/members/${member.slug}`}>
              View Full Profile
            </ButtonLink>
          </>
        )
      }
    >
      {member && (
        <div className="members-quick">
          <Portrait member={member} sizes="(min-width: 720px) 260px, 100vw" />
          <div>
            <p className="ui-row-title">{member.role}</p>
            {leadOf(member) && <p className="members-quick-lead">{leadOf(member)}</p>}
            <Credit member={member} />
            {member.bio && <p className="members-bio">{member.bio}</p>}
            <Background member={member} level="h3" />
          </div>
        </div>
      )}
    </Dialog>
  );
}
