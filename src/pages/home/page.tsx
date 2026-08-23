import PageLayout from '@/components/feature/PageLayout';
import { HeroSection } from '@/components/feature/HeroSection';
import AnnouncementBar from './components/AnnouncementBar';
import DashboardPreview from './components/DashboardPreview';
import { TrustStrip, ProductOverview, HowItWorks } from './components/HomeSectionsA';
import AIReceptionistSection from './components/AIReceptionistSection';
import WorkshopBoardSection from './components/WorkshopBoardSection';
import { StaffMobileSection, ManagerControlSection } from './components/StaffAndManagerSections';
import { PartsStockSection, CustomerPortalSection } from './components/PartsAndPortalSections';
import { PaymentsFinanceSection, KeyBenefitsSection } from './components/PaymentsAndBenefits';
import {
  ProductPreviewSection,
  TrustAndValuesSection,
  PricingPreviewSection,
  HomeFAQSection,
  FinalCTASection,
} from './components/ClosingSections';

export default function Home() {
  return (
    <PageLayout>
      <AnnouncementBar />

      <HeroSection
        imageOnly
        heading="The AI operating system for independent garages."
        description="Answer calls, manage bookings, organise workshop jobs, order parts, update customers and take payments — from one straightforward platform."
        primaryCta={{ label: 'Apply for Founding Access', href: '/founding-application' }}
        imageUrl="https://storage.helloreaddy.io/project_files/d587cbb7-6e2b-4048-b8d8-ff55f2077597/3babf622-08fb-45e7-aa3b-2479696675dc_compressed_hero-image-for-GF.webp"
        imageAlt="GarageFlow logo"
      />

      <TrustStrip />
      <ProductOverview />
      <HowItWorks />
      <AIReceptionistSection />
      <WorkshopBoardSection />
      <StaffMobileSection />
      <ManagerControlSection />
      <PartsStockSection />
      <CustomerPortalSection />
      <PaymentsFinanceSection />
      <KeyBenefitsSection />
      <ProductPreviewSection />
      <TrustAndValuesSection />
      <PricingPreviewSection />
      <HomeFAQSection />
      <FinalCTASection />
    </PageLayout>
  );
}