import type { AppRole } from '@/lib/auth/roles'

export interface DashboardNavItem {
  label: string
  href: string
}

export interface DashboardNavGroup {
  label?: string
  items: DashboardNavItem[]
}

const studentWorkspace: DashboardNavGroup[] = [
  {
    items: [
      { label: 'Exams', href: '/categories' },
      { label: 'My Attempts', href: '/dashboard/exams' },
      { label: 'Profile', href: '/profile' },
    ],
  },
]

const adminWorkspace: DashboardNavGroup[] = [
  {
    items: [
      { label: 'Overview', href: '/dashboard/admin' },
      { label: 'Messages', href: '/dashboard/admin/messages' },
    ],
  },
  {
    label: 'Content',
    items: [
      { label: 'Exams and Subjects', href: '/dashboard/admin/manage-content' },
      { label: 'Question Upload', href: '/dashboard/admin/question-uploads' },
      { label: 'Mock Blueprints', href: '/dashboard/admin/blueprints' },
      { label: 'Mock Tests', href: '/dashboard/admin/mocktest' },
      { label: 'Rank Data', href: '/dashboard/admin/rank-prediction' },
    ],
  },
]

export function getDashboardNavigation(role: AppRole): DashboardNavGroup[] {
  return role === 'super_admin' ? adminWorkspace : studentWorkspace
}
