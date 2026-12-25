import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'
import { RETURN_COOKIE } from '@/lib/supabase/return-cookie'
import { returnPath } from '@/lib/supabase/rules'
import { createClient } from '@/lib/supabase/server'

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get('code')
  // login() leaves the page to return to in a cookie. Only a path on this site may follow
  // sign-in: without the check, "?next=@other.example" would send the visitor to another host.
  const cookieStore = await cookies()
  const next = returnPath(cookieStore.get(RETURN_COOKIE.name)?.value ?? searchParams.get('next'))
  cookieStore.delete(RETURN_COOKIE)

  if (code) {
    const supabase = await createClient()
    const { error } = await supabase.auth.exchangeCodeForSession(code)
    if (!error) {
      return NextResponse.redirect(`${origin}${next}`)
    }
  }

  // return the user to an error page with instructions
  return NextResponse.redirect(`${origin}/auth/auth-code-error`)
}
