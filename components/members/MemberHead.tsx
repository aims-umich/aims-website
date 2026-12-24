"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import AdminWrapper from "@/components/admin/AdminWrapper";
import PageHead from "@/components/ui/PageHead";
import { BackLink } from "@/components/ui/parts";
import { ButtonLink, Plate } from "@/components/ui/primitives";
import { contactsOf, leadOf, type Member } from "./member";
import { Portrait } from "./MemberParts";
import { useMemberEditor } from "./useMemberEditor";

/**
 * The top of a profile. The member's cover photo fills the right half and the
 * portrait stands under the name. Without a cover, the portrait takes its place,
 * over the university's name like the photo on a badge.
 */
export default function MemberHead({ member }: { member: Member }) {
  const router = useRouter();
  const { edit, editor } = useMemberEditor({
    onSaved: (slug) => {
      // A profile whose address was changed is no longer here.
      if (slug && slug !== member.slug) router.replace(`/members/${slug}`);
      else router.refresh();
    },
    onDeleted: () => window.location.assign("/members"),
  });

  // Some stored covers point to files that do not exist.
  const [broken, setBroken] = useState<string | null>(null);
  const cover = member.hero_image_url !== broken && member.hero_image_url;
  const fail = () => setBroken(member.hero_image_url);

  return (
    <>
      <PageHead
        title={member.name}
        back={<BackLink href="/members">Back to Team</BackLink>}
        intro={
          <div className="members-intro">
            {cover && (
              <Portrait member={member} alt={member.name} priority sizes="200px" />
            )}
            <div>
              <p className="ui-lead">{member.role}</p>
              <p className="members-since">
                {member.status === "Alumni" && <span>Alumni</span>}
                {leadOf(member) && <span>{leadOf(member)}</span>}
                {member.joined_date && <span>Joined {member.joined_date}</span>}
              </p>
              <div className="ui-actions">
                {contactsOf(member).map(({ kind, label, href }) => (
                  <ButtonLink key={kind} small primary={kind === "email"} href={href}>
                    {label}
                  </ButtonLink>
                ))}
                <AdminWrapper onEdit={() => edit(member)} label="Edit Member Profile" position="inline" />
              </div>
            </div>
          </div>
        }
        visual={
          cover ? (
            <div className="members-stage">
              <div className="members-cover">
                <Image
                  key={cover}
                  // It may have failed before this code ran, and then onError stays silent.
                  ref={(image) => {
                    if (image?.complete && image.naturalWidth === 0) fail();
                  }}
                  onError={fail}
                  src={cover}
                  alt={`Cover photo of ${member.name}`}
                  fill
                  priority
                  sizes="(min-width: 900px) 50vw, 100vw"
                />
              </div>
            </div>
          ) : (
            <div className="members-badge">
              <Portrait member={member} alt={member.name} priority sizes="(min-width: 900px) 420px, 100vw" />
              <Plate>
                <div>
                  <Image src="/default.webp" alt="University of Michigan" fill sizes="420px" />
                </div>
              </Plate>
            </div>
          )
        }
      />
      {editor}
    </>
  );
}
