import PageLayout from '@/components/feature/PageLayout';
import PartsStockHero from './components/PartsStockHero';
import { ConnectedPartsWorkflowSection, StockManagementSection, DigitalStockCardSection } from './components/PartsStockSectionsA';
import { PurchaseOrdersSection, SupplierManagementSection, LowStockAndMovementsSection, JobPartsAllocationSection } from './components/PartsStockSectionsB';
import { ReportingSection, SafeguardsSection, RelatedPartsPagesSection } from './components/PartsStockSectionsC';
import { PartsStockFAQ, PartsStockFinalCTA } from './components/PartsStockClosing';

export default function PartsStock() {
  return (
    <PageLayout>
      <PartsStockHero />
      <ConnectedPartsWorkflowSection />
      <StockManagementSection />
      <DigitalStockCardSection />
      <PurchaseOrdersSection />
      <SupplierManagementSection />
      <LowStockAndMovementsSection />
      <JobPartsAllocationSection />
      <ReportingSection />
      <SafeguardsSection />
      <RelatedPartsPagesSection />
      <PartsStockFAQ />
      <PartsStockFinalCTA />
    </PageLayout>
  );
}