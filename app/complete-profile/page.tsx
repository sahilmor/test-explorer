import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import AuthShell from '@/components/auth/AuthShell'
import CompleteProfileForm from '@/components/complete-profile/complete-profile-form'

export default async function CompleteProfilePage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return redirect('/login')

  const { data: profile } = await supabase.from('profiles').select('full_name, phone, stream, state, city').eq('id', user.id).single()

  return (
    <AuthShell title="Finish your profile" subtitle="A few details so we can show the right exams first.">
      <CompleteProfileForm profile={profile} />
    </AuthShell>
  )
}
