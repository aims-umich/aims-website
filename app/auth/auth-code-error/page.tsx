import type { Metadata } from "next";
import PageHead from "@/components/ui/PageHead";
import { Button, ButtonLink, Ledger, Page, Section } from "@/components/ui/primitives";
import { login } from "@/lib/supabase/actions";

export const metadata: Metadata = {
  title: "Sign-in did not complete",
  robots: { index: false, follow: false },
  alternates: { canonical: null },
};

/** Where app/auth/callback/route.ts sends a sign-in that it could not finish. */
export default function AuthCodeError() {
  return (
    <Page>
      <PageHead
        title="Sign-in did not complete"
        intro="You are not signed in, and nothing on the site has changed."
        actions={
          <>
            <form action={login}>
              <Button type="submit" primary>
                Try signing in again
              </Button>
            </form>
            <ButtonLink href="/">Go to the home page</ButtonLink>
          </>
        }
      />
      <Section labelledBy="auth-help-title" pad>
        <Ledger
          name={
            <h2 id="auth-help-title" className="ui-title">
              If it happens again
            </h2>
          }
        >
          <div className="ui-prose">
            <ul>
              <li>Start and finish in the same browser window. The sign-in link works only once.</li>
              <li>Allow cookies for this site. Sign-in needs one to finish.</li>
              <li>
                Signing in is only for lab members who edit this website. Everything else is open to
                everyone.
              </li>
            </ul>
          </div>
        </Ledger>
      </Section>
    </Page>
  );
}
