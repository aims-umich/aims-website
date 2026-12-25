'use server'

import { createClient } from '@/lib/supabase/server'
import { isAdmin } from '@/lib/supabase/admin'
import { whoAmI } from '@/lib/supabase/identity'
import { RETURN_COOKIE } from '@/lib/supabase/return-cookie'
import { ADMIN_ALONE, publicIdentity, returnPath, type PublicIdentity } from '@/lib/supabase/rules'
import { cookies, headers } from 'next/headers'
import { redirect } from 'next/navigation'

/**
 * Starts the sign-in with Google. `next` is the page to come back to. As the action of a
 * form, it takes the form's `next` field.
 */
export async function login(next?: string | FormData) {
  const supabase = await createClient()
  const host = (await headers()).get('host')
  const protocol = host?.includes('localhost') ? 'http' : 'https'
  const siteUrl = `${protocol}://${host}`

  // In a cookie, because Supabase may not accept a redirect address with a query.
  const page = returnPath(next instanceof FormData ? next.get('next') : next)
  const cookieStore = await cookies()
  if (page === '/') cookieStore.delete(RETURN_COOKIE)
  else {
    cookieStore.set({
      ...RETURN_COOKIE,
      value: page,
      maxAge: 10 * 60,
      httpOnly: true,
      // Not "strict": the way back from Google starts on another site.
      sameSite: 'lax',
      secure: protocol === 'https',
    })
  }

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: `${siteUrl}/auth/callback`,
    },
  })

  if (error) {
    console.error('Error logging in:', error)
    return redirect('/')
  }

  if (data.url) {
    redirect(data.url)
  }
}

export async function logout() {
  const supabase = await createClient()
  await supabase.auth.signOut()
  redirect('/')
}

/**
 * Who is signed in, as far as the browser may know. Null when nobody is.
 *
 * The admin forms ask `isAdmin` and nothing more, so their buttons must not ask for more
 * either: an admin whom `whoAmI` does not accept is still shown as an admin, with no page
 * of their own. This grants nothing, because the admin actions accept that session already.
 */
export async function getIdentity(): Promise<PublicIdentity | null> {
  const identity = await whoAmI()
  if (identity) return publicIdentity(identity)
  return (await isAdmin(await createClient())) ? ADMIN_ALONE : null
}
