import PageLayout from '@/components/feature/PageLayout';
import PaymentsHero from './components/PaymentsHero';
import { QuoteApprovalSection, JobToInvoiceSection, SecurePaymentsSection } from './components/PaymentsSectionsA';
import { DepositsAndBalancesSection, PaymentSetupSection } from './components/PaymentsSectionsB';
import { ReconciliationSection, ReportingSection, ControlTraceabilitySection, RelatedFeaturesSection } from './components/PaymentsSectionsC';
import { PaymentsFAQ, PaymentsFinalCTA } from './components/PaymentsClosing';

export default function Payments() {
  return (
    <PageLayout>
      <PaymentsHero />
      <QuoteApprovalSection />
      <JobToInvoiceSection />
      <SecurePaymentsSection />
      <DepositsAndBalancesSection />
      <PaymentSetupSection />
      <ReconciliationSection />
      <ReportingSection />
      <ControlTraceabilitySection />
      <RelatedFeaturesSection />
      <PaymentsFAQ />
      <PaymentsFinalCTA />
    </PageLayout>
  );
}