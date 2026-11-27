import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import DashboardShell from '@/components/dashboard/dashboard-shell'
import { getDashboardNavigation } from '@/lib/dashboard/navigation'
import { isAppRole } from '@/lib/auth/roles'

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()

  // 1. Verify Session
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return redirect('/login')

  // 2. Fetch Profile & Role
  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  if (!profile) return redirect('/complete-profile')

  const role = isAppRole(profile.role) ? profile.role : 'student'
  const navigation = getDashboardNavigation(role)

  return (
    <DashboardShell
      groups={navigation}
      profile={profile}
      email={user.email}
    >
      {children}
    </DashboardShell>
  )
}
