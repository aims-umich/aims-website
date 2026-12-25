"use client";

import PageHead from "@/components/ui/PageHead";
import { Button, ButtonLink, Page } from "@/components/ui/primitives";

/**
 * For a page that could not be made: its content was never read, and cannot be read now.
 * An address that does not exist is not-found.tsx.
 */
export default function ErrorPage({ retry }: { error: unknown; retry: () => void }) {
  return (
    <Page>
      <PageHead
        title="This page cannot be loaded right now"
        intro="Its content could not be read. This is usually over in a few minutes."
        actions={
          <>
            <Button primary onClick={() => retry()}>
              Try again
            </Button>
            <ButtonLink href="/">Go to the home page</ButtonLink>
          </>
        }
      />
    </Page>
  );
}
