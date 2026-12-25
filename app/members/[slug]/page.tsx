import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { dossierOf } from "@/components/members/dossier";
import MemberProfile from "@/components/members/profile/MemberProfile";
import OwnerBar from "@/components/members/profile/OwnerBar";
import ProfileBar from "@/components/members/profile/ProfileBar";
import SignInLine from "@/components/members/profile/SignInLine";
import { Page } from "@/components/ui/primitives";
import { pageMetadata, toDescription } from "@/lib/seo";
import { getMembers } from "@/lib/supabase/actions/members";

interface MemberPageProps {
  params: Promise<{ slug: string }>;
}

/** Every page there is when the site is built. One added later is made on its first visit. */
export async function generateStaticParams() {
  return (await getMembers()).map(({ slug }) => ({ slug }));
}

export async function generateMetadata({
  params,
}: MemberPageProps): Promise<Metadata> {
  const { slug } = await params;
  // The page asks for the same dossier, which is put together once per request.
  const member = (await dossierOf(slug))?.member;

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
  const dossier = await dossierOf(slug);

  if (!dossier) notFound();

  return (
    <Page>
      <ProfileBar member={dossier.member}>
        <OwnerBar slug={slug} />
      </ProfileBar>
      <MemberProfile dossier={dossier} />
      <div className="member-foot">
        <div className="ui-wrap">
          <SignInLine slug={slug} />
        </div>
      </div>
    </Page>
  );
}
