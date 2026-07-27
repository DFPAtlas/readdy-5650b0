import PageLayout from '@/components/feature/PageLayout';
import AIHeroSection from './components/AIHeroSection';
import { CallWorkflowSection, CallInterfaceSection } from './components/CallInterfaceSection';
import DataCollectionSection from './components/DataCollectionSection';
import { StaffTransferSection, BookingCallbackSection } from './components/TransferBookingSection';
import { ReturningCustomerSection, SafetySection } from './components/CustomerSafetySection';
import CallDashboardSection from './components/CallDashboardSection';
import { BenefitsSection, FAQSection, FinalCTA } from './components/AIClosingSections';

export default function AiReceptionistPage() {
  return (
    <PageLayout>
      <AIHeroSection />
      <CallWorkflowSection />
      <CallInterfaceSection />
      <DataCollectionSection />
      <StaffTransferSection />
      <BookingCallbackSection />
      <ReturningCustomerSection />
      <SafetySection />
      <CallDashboardSection />
      <BenefitsSection />
      <FAQSection />
      <FinalCTA />
    </PageLayout>
  );
}