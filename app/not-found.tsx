import type { Metadata } from "next";
import PageHead from "@/components/ui/PageHead";
import SiteLinks from "@/components/site/SiteLinks";
import { ButtonLink, Page } from "@/components/ui/primitives";

export const metadata: Metadata = {
  title: "Page not found",
  // Not the home page's address, which the root layout would give it.
  alternates: { canonical: null },
};

export default function NotFound() {
  return (
    <Page>
      <PageHead
        title="Page not found"
        intro="There is no page at this address. It may have moved, or the link may be mistyped."
        actions={
          <ButtonLink href="/" primary>
            Go to the home page
          </ButtonLink>
        }
      />
      <SiteLinks />
    </Page>
  );
}
