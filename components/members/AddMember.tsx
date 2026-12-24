"use client";

import { useRouter } from "next/navigation";
import AdminWrapper from "@/components/admin/AdminWrapper";
import { useMemberEditor } from "./useMemberEditor";

/** The Add button in the page head, for admins. */
export default function AddMember() {
  const router = useRouter();
  const refresh = () => router.refresh();
  const { edit, editor } = useMemberEditor({ onSaved: refresh, onDeleted: refresh });
  return (
    <>
      <div className="members-add">
        <AdminWrapper onEdit={() => edit()} label="Add" variant="add" position="inline" />
      </div>
      {editor}
    </>
  );
}
