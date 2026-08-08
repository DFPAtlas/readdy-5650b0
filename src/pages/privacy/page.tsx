import PageLayout from '@/components/feature/PageLayout';

export default function Privacy() {
  return (
    <PageLayout>
      <section className="pt-24 pb-16 md:pt-32 md:pb-20">
        <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto">
            <h1 className="text-2xl md:text-3xl font-bold text-foreground-950 font-heading tracking-tight">
              Privacy Policy
            </h1>
            <p className="mt-2 text-sm text-foreground-500">
              Last updated: August 2026
            </p>

            <div className="mt-8 space-y-8 text-sm text-foreground-700 leading-relaxed">
              <section>
                <h2 className="text-lg font-semibold text-foreground-900 mb-3">1. Introduction</h2>
                <p>
                  GarageFlow (&ldquo;we&rdquo;, &ldquo;our&rdquo;, &ldquo;us&rdquo;) is committed to protecting your privacy.
                  This policy explains how we collect, use and safeguard personal data when you use our website, services
                  and platform.
                </p>
              </section>

              <section>
                <h2 className="text-lg font-semibold text-foreground-900 mb-3">2. Data we collect</h2>
                <p>We may collect the following types of personal data:</p>
                <ul className="list-disc list-inside mt-2 space-y-1">
                  <li>Contact information such as name, email address and telephone number</li>
                  <li>Garage and business details including trading name, address and staff information</li>
                  <li>Vehicle and customer records you enter into the platform</li>
                  <li>Usage data, including how you interact with the platform</li>
                  <li>Communications between you and GarageFlow</li>
                </ul>
              </section>

              <section>
                <h2 className="text-lg font-semibold text-foreground-900 mb-3">3. How we use your data</h2>
                <p>We use your data to:</p>
                <ul className="list-disc list-inside mt-2 space-y-1">
                  <li>Provide, maintain and improve our services</li>
                  <li>Process and manage your account</li>
                  <li>Communicate with you about your account and our services</li>
                  <li>Comply with legal obligations</li>
                  <li>Prevent fraud and abuse</li>
                </ul>
              </section>

              <section>
                <h2 className="text-lg font-semibold text-foreground-900 mb-3">4. Data sharing</h2>
                <p>
                  We do not sell your personal data. We may share data with service providers who assist us in operating
                  our platform, such as cloud hosting, payment processing and communication services. These providers
                  are contractually required to protect your data.
                </p>
              </section>

              <section>
                <h2 className="text-lg font-semibold text-foreground-900 mb-3">5. Data retention</h2>
                <p>
                  We retain personal data only for as long as necessary to fulfil the purposes described in this policy,
                  or as required by law. When data is no longer needed, it is securely deleted or anonymised.
                </p>
              </section>

              <section>
                <h2 className="text-lg font-semibold text-foreground-900 mb-3">6. Your rights</h2>
                <p>
                  Under UK data protection law, you have the right to access, correct, delete or restrict processing of
                  your personal data. You may also object to processing and request data portability. To exercise these
                  rights, please contact us.
                </p>
              </section>

              <section>
                <h2 className="text-lg font-semibold text-foreground-900 mb-3">7. Founding Garage Applications</h2>
                <p>
                  When you apply to the Founding Garage Programme, we collect contact details, garage information,
                  current workflows, software requirements, consent records and pilot programme answers.
                </p>
                <p className="mt-2">This data is used to:</p>
                <ul className="list-disc list-inside mt-2 space-y-1">
                  <li>Review your application</li>
                  <li>Contact you about your application</li>
                  <li>Plan onboarding if your application is accepted</li>
                  <li>Prevent abuse and duplicate applications</li>
                  <li>Maintain application records</li>
                </ul>
                <p className="mt-2">
                  Marketing consent is optional and does not affect your application.
                </p>
                <p className="mt-2">
                  Application data is retained only for as long as reasonably required for the programme,
                  legal obligations, security and legitimate business records.
                </p>
              </section>

              <section>
                <h2 className="text-lg font-semibold text-foreground-900 mb-3">8. Cookies</h2>
                <p>
                  We use essential cookies to operate our platform. For more information, see our{' '}
                  <a href="/cookies" className="text-primary-600 hover:text-primary-700 underline">Cookies Policy</a>.
                </p>
              </section>

              <section>
                <h2 className="text-lg font-semibold text-foreground-900 mb-3">9. Changes to this policy</h2>
                <p>
                  We may update this policy from time to time. Material changes will be communicated to active users.
                  Continued use of our services after changes indicates acceptance.
                </p>
              </section>

              <section>
                <h2 className="text-lg font-semibold text-foreground-900 mb-3">10. Contact</h2>
                <p>
                  If you have questions about this policy or wish to exercise your data rights, please contact us
                  through our website or support channels.
                </p>
              </section>
            </div>
          </div>
        </div>
      </section>
    </PageLayout>
  );
}