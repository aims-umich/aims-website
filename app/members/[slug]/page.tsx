import type { Metadata } from "next";
import { cache } from "react";
import { getMemberBySlug } from "@/lib/supabase/actions/members";
import { notFound } from "next/navigation";
import { pageMetadata, toDescription } from "@/lib/seo";
import type { Member } from "@/components/members/member";
import MemberProfile from "@/components/members/MemberProfile";

/** Asked for by the metadata and by the page, fetched once. */
const getMember = cache((slug: string): Promise<Member | null> => getMemberBySlug(slug));

interface MemberPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: MemberPageProps): Promise<Metadata> {
  const { slug } = await params;
  const member = await getMember(slug);

  if (!member) {
    return {
      title: "Member Not Found",
      robots: { index: false, follow: true },
    };
  }

  const role = member.role ?? member.status;
  const image = member.image_url ?? member.hero_image_url;
  const bio = member.bio ?? "";
  const description = bio.trim()
    ? toDescription(bio)
    : `${member.name}${role ? `, ${role},` : ""} at the AIMS Lab at the University of Michigan.`;

  return pageMetadata({
    title: `${member.name}${role ? ` - ${role}` : ""}`,
    description,
    path: `/members/${slug}`,
    image: image && image.startsWith("/") ? image : undefined,
  });
}

export default async function MemberPage({ params }: MemberPageProps) {
  const { slug } = await params;
  const member = await getMember(slug);

  if (!member) notFound();

  return <MemberProfile member={member} />;
}
