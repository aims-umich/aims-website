import Image from "next/image";
import { Suspense } from "react";
import AddMember from "@/components/members/AddMember";
import MemberDirectory from "@/components/members/MemberDirectory";
import PageHead from "@/components/ui/PageHead";
import { Page } from "@/components/ui/primitives";
import { getMembers } from "@/lib/supabase/actions/members";
import "@/components/members/members.css";

export default function MembersPage() {
  return (
    <Page>
      <PageHead
        title="Member Directory"
        intro={
          <>
            <p className="ui-body">
              Our group follows a hierarchy where our students step up to support Majdi in
              administering AIMS especially after we became a 20+ member group. Student leaders make
              a lot of day-to-day management and communications of their respective groups, while
              Majdi is kept for final approvals on major items related to each group.
            </p>
            <AddMember />
          </>
        }
        visual={
          <div className="members-stage">
            <div className="members-cover" data-group>
              <Image
                src="/group_photo.jpg"
                alt="The members of the lab, standing and sitting in two rows in a meeting room"
                fill
                priority
                sizes="(min-width: 900px) 50vw, 100vw"
              />
            </div>
          </div>
        }
      />
      <Suspense fallback={<MemberDirectory members={null} />}>
        <LiveDirectory />
      </Suspense>
    </Page>
  );
}

async function LiveDirectory() {
  return <MemberDirectory members={await getMembers()} />;
}
