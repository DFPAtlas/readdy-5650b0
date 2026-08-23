import PageLayout from '@/components/feature/PageLayout';
import PricingHero from './components/PricingHero';
import PricingCards from './components/PricingCards';
import PlanComparison from './components/PlanComparison';
import AIReceptionistAddon from './components/AIReceptionistAddon';
import OptionalAddons from './components/OptionalAddons';
import FoundingProgramme from './components/FoundingProgramme';
import PricingFAQ from './components/PricingFAQ';
import PricingFinalCTA from './components/PricingFinalCTA';

export default function Pricing() {
  return (
    <PageLayout>
      <PricingHero />
      <PricingCards />
      <PlanComparison />
      <AIReceptionistAddon />
      <OptionalAddons />
      <FoundingProgramme />
      <PricingFAQ />
      <PricingFinalCTA />
    </PageLayout>
  );
}