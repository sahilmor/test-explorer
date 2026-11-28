'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { getSafeInternalPath } from '@/lib/security/internal-redirect'

async function getRedirectPath(userId: string) {
  const supabase = await createClient()
  
  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', userId)
    .single()

  return profile?.role === 'super_admin' ? '/dashboard/admin' : '/categories'
}

export async function login(formData: FormData) {
  const supabase = await createClient()

  const email = formData.get('email') as string
  const password = formData.get('password') as string
  
  // Optional: support redirect on login too if you decide to add the hidden input there
  const customRedirect = getSafeInternalPath(formData.get('redirectTo'))

  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  })

  if (error) {
    if (error.code === 'email_not_confirmed') {
      return { error: 'Confirm your email first. Open the link we sent you, then log in.', unconfirmed: true }
    }
    return { error: error.message }
  }

  revalidatePath('/', 'layout')

  // 1. Check for custom redirect (Ad Funnel)
  if (customRedirect) {
    return { success: true, redirectUrl: customRedirect }
  }

  // 2. Default redirect
  const destination = await getRedirectPath(data.user.id)
  
  return { success: true, redirectUrl: destination }
}

export async function signup(formData: FormData) {
  // 1. EXTRACT CUSTOM REDIRECT (For Ad Funnel)
  const customRedirect = getSafeInternalPath(formData.get('redirectTo'))

  const supabase = await createClient()

  const email = formData.get('email') as string
  const password = formData.get('password') as string
  const fullName = formData.get('fullName') as string
  const phone = formData.get('phone') as string
  const stream = formData.get('stream') as string
  const state = formData.get('state') as string
  const city = formData.get('city') as string

  let userId: string | null = null;

  try {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
          phone: phone,
          stream: stream,
          state: state,
          city: city,
        },
      },
    })

    if (error) {
      console.error("Supabase Auth Error:", error.message)
      return { error: error.message }
    }

    // Email confirmation is on: no session until the link in the email is opened
    if (data.user && !data.session) return { confirmEmail: true, email }
    if (data.user) userId = data.user.id
  } catch (err) {
    console.error("UNEXPECTED ERROR in signup action:", err)
    return { error: "An unexpected error occurred during signup." }
  }

  revalidatePath('/', 'layout')
  
  if (userId) {
    // 2. CHECK CUSTOM REDIRECT FIRST
    if (customRedirect) {
        return { success: true, redirectUrl: customRedirect }
    }

    // 3. Fallback to default logic
    const destination = await getRedirectPath(userId)
    return { success: true, redirectUrl: destination }
  } else {
    return { error: "Signup failed to retrieve user ID." }
  }
}

export async function signout() {
  const supabase = await createClient()
  await supabase.auth.signOut()
  revalidatePath('/', 'layout')
  return { success: true }
}

export async function resendConfirmation(email: string) {
  const supabase = await createClient()
  const { error } = await supabase.auth.resend({ type: 'signup', email })
  return error ? { error: error.message } : { success: true }
}

export async function forgotPassword(formData: FormData) {
  const supabase = await createClient()
  const email = formData.get('email') as string
  // The link in the email comes from supabase/templates/recovery.html
  const { error } = await supabase.auth.resetPasswordForEmail(email)

  if (error) {
    return { error: error.message }
  }

  return { success: true }
}
