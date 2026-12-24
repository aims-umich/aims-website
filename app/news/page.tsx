import Newsroom from "@/components/news/Newsroom";
import { Page } from "@/components/ui/primitives";
import { getNews } from "@/lib/supabase/actions/news";

export default function NewsPage() {
  // Not awaited: the head is sent at once, and the stories follow in the same response.
  return (
    <Page>
      <Newsroom stories={getNews()} />
    </Page>
  );
}
