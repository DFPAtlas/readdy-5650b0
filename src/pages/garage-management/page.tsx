import PageLayout from '@/components/feature/PageLayout';
import GarageManagementHero from './components/GarageManagementHero';
import { ProblemsComparisonSection, ConnectedWorkflowSection } from './components/GarageManagementSectionsA';
import { CustomerVehicleSection, WorkshopOfficeSection, ManagerControlSection } from './components/GarageManagementSectionsB';
import { StaffAccessSection, ReportingSection, DataProtectionSection, RelatedFeaturesSection } from './components/GarageManagementSectionsC';
import { GarageManagementFAQ, GarageManagementFinalCTA } from './components/GarageManagementClosing';

export default function GarageManagement() {
  return (
    <PageLayout>
      <GarageManagementHero />
      <ProblemsComparisonSection />
      <ConnectedWorkflowSection />
      <CustomerVehicleSection />
      <WorkshopOfficeSection />
      <ManagerControlSection />
      <StaffAccessSection />
      <ReportingSection />
      <DataProtectionSection />
      <RelatedFeaturesSection />
      <GarageManagementFAQ />
      <GarageManagementFinalCTA />
    </PageLayout>
  );
}