import type { Metadata } from 'next'
import LegalPage from '@/components/layout/legal-page'

export const metadata: Metadata = { title: 'Terms of service' }

export default function TermsPage() {
  return (
    <LegalPage
      title="Terms of service"
      intro="These terms govern your use of Test Explorer. By using the platform, you agree to them."
      updated="28 November 2026"
      sections={[
        { id: 'acceptance', title: '1. Acceptance of terms', body: <p>By accessing or using Test Explorer, you agree to be bound by these terms. If you do not agree, please do not use the platform.</p> },
        { id: 'accounts', title: '2. Your account', body: <ul>
          <li>You must give accurate and complete information when you create an account.</li>
          <li>You are responsible for keeping your account secure.</li>
          <li>We may suspend accounts that give false information.</li>
          <li>Tell us straight away about any unauthorised use of your account.</li>
        </ul> },
        { id: 'usage', title: '3. Acceptable use', body: <>
          <p>You agree not to use the platform for any unlawful purpose. In particular:</p>
          <ul>
            <li><strong>No scraping.</strong> Automated collection of questions or user information is not allowed.</li>
            <li><strong>Academic integrity.</strong> The platform must not be used to help anyone cheat or gain unauthorised access to an exam.</li>
          </ul>
        </> },
        { id: 'liability', title: '4. Limitation of liability', body: <p>Test Explorer is provided as is, without warranties. Rank and percentile figures are estimates. We are not liable for indirect, incidental or consequential damages from using, or being unable to use, the platform.</p> },
      ]}
    />
  )
}
