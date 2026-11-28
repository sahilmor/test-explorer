import type { Metadata } from 'next'
import LegalPage from '@/components/layout/legal-page'

export const metadata: Metadata = { title: 'Privacy policy' }

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy policy"
      intro="This policy describes how Test Explorer collects, uses and protects your personal information when you use the platform."
      updated="28 November 2026"
      sections={[
        { id: 'collection', title: 'Information we collect', body: <>
          <p>We collect the information you give us:</p>
          <ul>
            <li><strong>Account data:</strong> name, email address, phone number, stream, state and city.</li>
            <li><strong>Performance data:</strong> your answers, test scores and results.</li>
            <li><strong>Technical data:</strong> IP address, browser type and device information.</li>
          </ul>
        </> },
        { id: 'usage', title: 'How we use it', body: <>
          <p>We use your information to run your account, score your tests, show your results and history, and show the exams that suit your stream first.</p>
        </> },
        { id: 'protection', title: 'Data security', body: <>
          <p>Data is sent over encrypted connections and stored with Supabase. No method of transmission over the internet is completely secure.</p>
        </> },
        { id: 'contact', title: 'Questions', body: <p>Write to <a className="link" href="mailto:privacy@testexplorer.space">privacy@testexplorer.space</a>.</p> },
      ]}
    />
  )
}
