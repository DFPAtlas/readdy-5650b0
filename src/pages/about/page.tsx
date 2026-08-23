import PageLayout from '@/components/feature/PageLayout';
import AboutHero from '@/pages/about/components/AboutHero';
import {
  WhyGarageFlowSection,
  BuiltForGaragesSection,
  OperatingFlowSection,
  ProductPrinciplesSection,
} from '@/pages/about/components/AboutSectionsA';
import {
  FoundingProgrammeSection,
  OutcomesSection,
  ResponsibleDevelopmentSection,
} from '@/pages/about/components/AboutSectionsB';
import ProductAreasSection from '@/pages/about/components/AboutSectionsC';
import AboutClosing from '@/pages/about/components/AboutClosing';

export default function About() {
  return (
    <PageLayout>
      <AboutHero />
      <WhyGarageFlowSection />
      <BuiltForGaragesSection />
      <OperatingFlowSection />
      <ProductPrinciplesSection />
      <FoundingProgrammeSection />
      <OutcomesSection />
      <ResponsibleDevelopmentSection />
      <ProductAreasSection />
      <AboutClosing />
    </PageLayout>
  );
}