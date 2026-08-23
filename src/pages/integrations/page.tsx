import PageLayout from '@/components/feature/PageLayout';
import IntegrationsHero from '@/pages/integrations/components/IntegrationsHero';
import { IntegrationDirectorySection, PaymentIntegrationsSection } from '@/pages/integrations/components/IntegrationsSectionsA';
import { AccountingIntegrationsSection, CustomerCommunicationsSection, VehicleWorkshopServicesSection } from '@/pages/integrations/components/IntegrationsSectionsB';
import {
  AutomationWebhooksSection,
  PlatformServicesSection,
  HowConnectionsWorkSection,
  IntegrationControlPrinciplesSection,
  RequestIntegrationSection,
} from '@/pages/integrations/components/IntegrationsSectionsC';
import { IntegrationsFAQ, IntegrationsFinalCTA } from '@/pages/integrations/components/IntegrationsClosing';

export default function Integrations() {
  return (
    <PageLayout>
      <IntegrationsHero />
      <IntegrationDirectorySection />
      <PaymentIntegrationsSection />
      <AccountingIntegrationsSection />
      <CustomerCommunicationsSection />
      <VehicleWorkshopServicesSection />
      <AutomationWebhooksSection />
      <PlatformServicesSection />
      <HowConnectionsWorkSection />
      <IntegrationControlPrinciplesSection />
      <RequestIntegrationSection />
      <IntegrationsFAQ />
      <IntegrationsFinalCTA />
    </PageLayout>
  );
}