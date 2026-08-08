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
  TestimonialPlaceholderSection,
  PricingPreviewSection,
  HomeFAQSection,
  FinalCTASection,
} from './components/ClosingSections';

export default function Home() {
  return (
    <PageLayout>
      <AnnouncementBar />

      <HeroSection
        eyebrow="Garage management made simpler"
        heading="The AI operating system for independent garages."
        description="Answer calls, manage bookings, organise workshop jobs, order parts, update customers and take payments — from one straightforward platform."
        primaryCta={{ label: 'Apply for Founding Access', href: '/signup' }}
        secondaryCta={{ label: 'Book a Demo', href: '/demo' }}
        trustNote="60-day free pilot. No card required. Built for small garage teams."
        previewContent={<DashboardPreview />}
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
      <TestimonialPlaceholderSection />
      <PricingPreviewSection />
      <HomeFAQSection />
      <FinalCTASection />
    </PageLayout>
  );
}