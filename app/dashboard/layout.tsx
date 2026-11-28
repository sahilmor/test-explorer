import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import DashboardShell from '@/components/dashboard/dashboard-shell'
import { getDashboardNavigation } from '@/lib/dashboard/navigation'

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return redirect('/login')

  const { data: profile } = await supabase.from('profiles').select('full_name, role').eq('id', user.id).single()
  if (!profile) return redirect('/complete-profile')

  // Students use the normal site header; only admins get the sidebar workspace
  if (profile.role !== 'super_admin') return children

  return (
    <DashboardShell groups={getDashboardNavigation()} profile={profile} email={user.email}>
      {children}
    </DashboardShell>
  )
}
