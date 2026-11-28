export interface DashboardNavItem {
  label: string
  href: string
}

export interface DashboardNavGroup {
  label?: string
  items: DashboardNavItem[]
}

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

// Students use the site header, so only admins have a sidebar
export function getDashboardNavigation(): DashboardNavGroup[] {
  return adminWorkspace
}
