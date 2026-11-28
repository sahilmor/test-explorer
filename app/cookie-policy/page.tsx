import type { Metadata } from 'next'
import LegalPage from '@/components/layout/legal-page'

export const metadata: Metadata = { title: 'Cookie policy' }

export default function CookiePolicy() {
  return (
    <LegalPage
      title="Cookie policy"
      intro="We use a small number of cookies so you can log in and take tests."
      updated="28 November 2026"
      sections={[
        { id: 'what-are-cookies', title: '1. What cookies are', body: <p>Cookies are small text files stored on your device when you visit a website. They let the site recognise your device. Test Explorer only sets its own cookies.</p> },
        { id: 'how-we-use', title: '2. What we store', body: (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[480px] text-sm">
              <thead className="text-left text-ink"><tr className="border-b border-line"><th className="py-2 pr-4">Item</th><th className="py-2 pr-4">Purpose</th><th className="py-2">Kept for</th></tr></thead>
              <tbody>
                <tr className="border-b border-line"><td className="py-2 pr-4">Login session (essential cookie)</td><td className="py-2 pr-4">Keeps you logged in</td><td className="py-2">Until you log out or it expires</td></tr>
                <tr><td className="py-2 pr-4">Theme (browser storage)</td><td className="py-2 pr-4">Remembers light or dark mode</td><td className="py-2">Until you clear it</td></tr>
              </tbody>
            </table>
          </div>
        ) },
        { id: 'your-choices', title: '3. Your choices', body: <>
          <p>Most browsers let you delete cookies, block them, or warn you before one is set.</p>
          <p>If you block essential cookies, you will not be able to log in.</p>
        </> },
      ]}
    />
  )
}
