import PageLayout from '@/components/feature/PageLayout';
import FoundingAnnouncement from './components/FoundingAnnouncement';
import PricingHero from './components/PricingHero';
import PricingCards from './components/PricingCards';
import AIReceptionistAddon from './components/AIReceptionistAddon';
import OptionalAddons from './components/OptionalAddons';
import PlanComparison from './components/PlanComparison';
import FoundingProgramme from './components/FoundingProgramme';
import PricingFAQ from './components/PricingFAQ';
import PricingFinalCTA from './components/PricingFinalCTA';

export default function Pricing() {
  return (
    <PageLayout>
      <FoundingAnnouncement />
      <PricingHero />
      <PricingCards />
      <AIReceptionistAddon />
      <OptionalAddons />
      <PlanComparison />
      <FoundingProgramme />
      <PricingFAQ />
      <PricingFinalCTA />
    </PageLayout>
  );
}