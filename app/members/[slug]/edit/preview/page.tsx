import type { Metadata } from "next";
import { enterEditor, type EditorPageProps } from "@/components/members/editor/access";
import LivePreview from "@/components/members/editor/LivePreview";

export const metadata: Metadata = {
  title: "Preview of your page",
  robots: { index: false, follow: false },
  alternates: { canonical: null },
};

/** What the editor shows in its iframe: the real profile, which then takes the draft. */
export default async function PreviewPage(props: EditorPageProps) {
  const { dossier } = await enterEditor(props);
  return <LivePreview dossier={dossier} />;
}
