import PageLayout from '@/components/feature/PageLayout';
import CustomerPortalHero from './components/CustomerPortalHero';
import { CustomerPortalPreviewSection, CustomerAccessJourneySection } from './components/CustomerPortalSectionsA';
import { VehicleHistorySection, BookingsAndJobProgressSection, QuotesAndApprovalsSection, InvoicesAndPaymentsSection } from './components/CustomerPortalSectionsB';
import { CommunicationPreferencesSection, GarageBrandingSection, PrivacySafeguardsSection, RelatedFeaturesSection } from './components/CustomerPortalSectionsC';
import { CustomerPortalFAQ, CustomerPortalFinalCTA } from './components/CustomerPortalClosing';

export default function CustomerPortal() {
  return (
    <PageLayout>
      <CustomerPortalHero />
      <CustomerPortalPreviewSection />
      <CustomerAccessJourneySection />
      <VehicleHistorySection />
      <BookingsAndJobProgressSection />
      <QuotesAndApprovalsSection />
      <InvoicesAndPaymentsSection />
      <CommunicationPreferencesSection />
      <GarageBrandingSection />
      <PrivacySafeguardsSection />
      <RelatedFeaturesSection />
      <CustomerPortalFAQ />
      <CustomerPortalFinalCTA />
    </PageLayout>
  );
}