import type { Metadata } from "next";
import { enterEditor, type EditorPageProps } from "@/components/members/editor/access";
import ProfileEditor from "@/components/members/editor/ProfileEditor";
import { missingFields } from "@/lib/supabase/rules";

export const metadata: Metadata = {
  title: "Edit your page",
  robots: { index: false, follow: false },
  alternates: { canonical: null },
};

export default async function EditPage(props: EditorPageProps) {
  const { slug, dossier, query } = await enterEditor(props);
  return (
    <ProfileEditor
      stored={dossier.member}
      missing={missingFields(dossier.member)}
      previewHref={`/members/${encodeURIComponent(slug)}/edit/preview${query}`}
    />
  );
}
