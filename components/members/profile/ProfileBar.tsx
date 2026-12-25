"use client";

import { useRouter } from "next/navigation";
import type { ReactNode } from "react";
import AdminWrapper from "@/components/admin/AdminWrapper";
import type { Member } from "../member";
import { useMemberEditor } from "../useMemberEditor";

/**
 * The slim bar between the site's header and a profile, for those who may change it: the
 * OwnerBar as `children`, and the admins' button. It is not there for anybody else.
 */
export default function ProfileBar({ member, children }: { member: Member; children?: ReactNode }) {
  const router = useRouter();
  const { edit, editor } = useMemberEditor({
    onSaved: (slug) => {
      // A profile whose address was changed is no longer here.
      if (slug && slug !== member.slug) router.replace(`/members/${slug}`);
      else router.refresh();
    },
    onDeleted: () => window.location.assign("/members"),
  });

  return (
    <>
      <div className="member-bar">
        <div className="ui-wrap">
          {children}
          <AdminWrapper onEdit={() => edit(member)} label="Edit Member Profile" position="inline" />
        </div>
      </div>
      {editor}
    </>
  );
}
