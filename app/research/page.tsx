import ResearchDirectory from "@/components/research/directory/ResearchDirectory";
import { Page } from "@/components/ui/primitives";
import { getResearch } from "@/lib/supabase/actions/research";

export default function ResearchPage() {
  // Not awaited: the head is sent at once, and the items follow in the same response.
  return (
    <Page>
      <ResearchDirectory items={getResearch()} />
    </Page>
  );
}
