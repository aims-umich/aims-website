'use server'

import { createClient } from '@/lib/supabase/server'
import { isAdmin } from '@/lib/supabase/admin'
import { whoAmI } from '@/lib/supabase/identity'
import { RETURN_COOKIE } from '@/lib/supabase/return-cookie'
import { publicIdentity, returnPath, type PublicIdentity } from '@/lib/supabase/rules'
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

export async function getAdminStatus() {
  const supabase = await createClient()
  return isAdmin(supabase)
}

/** Who is signed in, as far as the browser may know. Null when nobody is. */
export async function getIdentity(): Promise<PublicIdentity | null> {
  const identity = await whoAmI()
  return identity && publicIdentity(identity)
}
