import PageLayout from '@/components/feature/PageLayout';
import SecurityHero from '@/pages/security/components/SecurityHero';
import { SecurityApproachSection, AccountProtectionSection } from '@/pages/security/components/SecuritySectionsA';
import { RolesAndAccessSection, CustomerVehicleInfoSection, DataResponsibilitiesSection } from '@/pages/security/components/SecuritySectionsB';
import {
  PaymentsSection,
  FilesAndDocumentsSection,
  ServiceResilienceSection,
  SecurityReportingSection,
  IncidentCommunicationSection,
  ThirdPartyServicesSection,
} from '@/pages/security/components/SecuritySectionsC';
import { SecurityFAQ, SecurityFinalCTA } from '@/pages/security/components/SecurityClosing';

export default function Security() {
  return (
    <PageLayout>
      <SecurityHero />
      <SecurityApproachSection />
      <AccountProtectionSection />
      <RolesAndAccessSection />
      <CustomerVehicleInfoSection />
      <DataResponsibilitiesSection />
      <PaymentsSection />
      <FilesAndDocumentsSection />
      <ServiceResilienceSection />
      <SecurityReportingSection />
      <IncidentCommunicationSection />
      <ThirdPartyServicesSection />
      <SecurityFAQ />
      <SecurityFinalCTA />
    </PageLayout>
  );
}