import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import Activity from "@/components/activity/Activity";
import { Page } from "@/components/ui/primitives";
import { isDevDoorOpen } from "@/lib/dev-door";
import { getActivity } from "@/lib/supabase/actions/activity";

export const metadata: Metadata = {
  title: "Activity",
  robots: { index: false, follow: false },
  alternates: { canonical: null },
};

/** What was changed on the site and by whom. For admins; nobody else learns that it exists. */
export default async function ActivityPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const first = await getActivity(1);
  if (!first.ok && first.reason === "not-allowed") {
    const { door } = await searchParams;
    // The door shows the page with the refusal in it, never an entry.
    if (!isDevDoorOpen(process.env.NODE_ENV, (await headers()).get("host"), door)) notFound();
  }
  return (
    <Page>
      <Activity first={first} />
    </Page>
  );
}
