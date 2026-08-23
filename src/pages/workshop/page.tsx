import { Link } from 'react-router-dom';
import PageLayout from '@/components/feature/PageLayout';
import BookingCalendar from '@/components/feature/BookingCalendar';
import WorkshopHero from './components/WorkshopHero';
import { WorkshopBoardSection, WorkflowSection, DigitalJobCardsSection } from './components/WorkshopSectionsA';
import { TechnicianMobileSection, InspectionsFindingsSection, TimeLabourSection, CustomerApprovalsSection } from './components/WorkshopSectionsB';
import { PartsJobsSection, ManagerVisibilitySection, WorkshopSafeguardsSection, WorkshopRelatedSection } from './components/WorkshopSectionsC';
import { WorkshopFAQ, WorkshopFinalCTA } from './components/WorkshopClosing';

export default function Workshop() {
  return (
    <PageLayout>
      <WorkshopHero />
      <WorkshopBoardSection />
      <WorkflowSection />
      <DigitalJobCardsSection />
      <TechnicianMobileSection />
      <InspectionsFindingsSection />
      <TimeLabourSection />
      <CustomerApprovalsSection />
      <PartsJobsSection />
      <ManagerVisibilitySection />
      <WorkshopSafeguardsSection />
      <WorkshopRelatedSection />
      <WorkshopFAQ />
      <WorkshopFinalCTA />
    </PageLayout>
  );
}