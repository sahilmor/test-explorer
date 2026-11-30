import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import ProfileForm from './profile-form'

export const metadata: Metadata = { title: 'Profile' }

export default async function ProfilePage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return redirect('/login?next=/profile')

  const { data: profile } = await supabase.from('profiles').select('full_name, phone, stream, state, city, whatsapp_opt_in, parent_phone, parent_whatsapp_opt_in').eq('id', user.id).single()

  return (
    <div className="page max-w-3xl py-10 sm:py-14">
      <p className="eyebrow">Account</p>
      <h1 className="heading mt-2 text-3xl sm:text-4xl">Your profile</h1>

      <section className="card mt-8 p-6 sm:p-8">
        <ProfileForm profile={profile} email={user.email} whatsapp={!!process.env.WHATSAPP_TOKEN} />
      </section>

      <section className="card mt-6 flex flex-wrap items-center justify-between gap-4 p-6 sm:p-8">
        <div>
          <h2 className="font-semibold">Password</h2>
          <p className="mt-1 text-sm text-ink-2">Change the password you use to log in.</p>
        </div>
        <Link href="/update-password" className="btn btn-secondary">Change password</Link>
      </section>
    </div>
  )
}
