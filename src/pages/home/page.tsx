import PageLayout from '@/components/feature/PageLayout';
import DarkHero from './components/DarkHero';
import LogoCloud from './components/LogoCloud';
import AIReceptionistSplit from './components/AIReceptionistSplit';
import FeatureGrid from './components/FeatureGrid';
import MetricsSection from './components/MetricsSection';
import Testimonials from './components/Testimonials';
import DarkPricing from './components/DarkPricing';
import FinalCTA from './components/FinalCTA';

export default function Home() {
  return (
    <PageLayout>
      <DarkHero />
      <LogoCloud />
      <AIReceptionistSplit />
      <FeatureGrid />
      <MetricsSection />
      <Testimonials />
      <DarkPricing />
      <FinalCTA />
    </PageLayout>
  );
}