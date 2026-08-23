import type { RouteObject } from "react-router-dom";
import NotFound from "../pages/NotFound";
import Home from "../pages/home/page";
import LazyPage from "@/components/feature/LazyPage";
import Login from "../pages/login/page";
import Signup from "../pages/signup/page";
import CustomerLogin from "../pages/customer-login/page";
import StaffLogin from "../pages/staff-login/page";
import FoundingApplicationSuccess from "../pages/founding-application/success/page";
import CheckoutSuccess from "../pages/checkout/success/page";
import CheckoutCancel from "../pages/checkout/cancel/page";
import DashboardInvoices from "../pages/dashboard/invoices/page";
import NewInvoicePage from "../pages/dashboard/invoices/new/page";
import InvoiceDetailPage from "../pages/dashboard/invoices/[invoiceId]/page";
import DashboardPayments from "../pages/dashboard/payments/page";
import PaymentSettingsPage from "../pages/dashboard/settings/payments/page";
import CustomerInvoicePage from "../pages/invoice/page";
import ProfitabilityDashboard from "../pages/dashboard/profitability/page";
import TeamPage from "../pages/dashboard/team/page";
import SettingsTeamPage from "../pages/dashboard/settings/team/page";
import SettingsSecurityPage from "../pages/dashboard/settings/security/page";
import AdminTeamAccessPage from "../pages/admin/team-access/page";
import AdminCustomerPayments from "@/pages/admin/customer-payments/page";
import AdminReminderOperations from "@/pages/admin/reminder-operations/page";
import AnalyticsOwnerDashboard from "../pages/dashboard/analytics/page";
import AnalyticsWorkshop from "../pages/dashboard/analytics/workshop/page";
import AnalyticsFinance from "../pages/dashboard/analytics/finance/page";
import AnalyticsCustomers from "../pages/dashboard/analytics/customers/page";
import AnalyticsStock from "../pages/dashboard/analytics/stock/page";
import AnalyticsBranches from "../pages/dashboard/analytics/branches/page";
import AnalyticsTargets from "../pages/dashboard/analytics/targets/page";
import BranchSettingsPage from "../pages/dashboard/settings/branches/page";
import GroupReportsPage from "../pages/dashboard/reports/group/page";
import AdminGarageGroupsPage from "../pages/admin/garage-groups/page";
import TechnicianPage from "../pages/dashboard/technician/page";
import ReportsPage from "../pages/dashboard/reports/page";
import FinancialReportPage from "../pages/dashboard/reports/financial/page";
import VATReportPage from "../pages/dashboard/reports/vat/page";
import WorkshopReportPage from "../pages/dashboard/reports/workshop/page";
import TechnicianReportPage from "../pages/dashboard/reports/technicians/page";
import QuoteReportPage from "../pages/dashboard/reports/quotes/page";
import CustomerReportPage from "../pages/dashboard/reports/customers/page";
import StockReportPage from "../pages/dashboard/reports/stock/page";
import ReminderReportPage from "../pages/dashboard/reports/reminders/page";
import ReceptionistReportPage from "../pages/dashboard/reports/receptionist/page";
import ExportsPage from "../pages/dashboard/reports/exports/page";
import SavedReportsPage from "../pages/dashboard/reports/saved/page";
import ReportingSettingsPage from "../pages/dashboard/settings/reporting/page";
import TeamInvitePage from "../pages/team-invite/page";
import TeamWelcomePage from "../pages/team-welcome/page";
import WorkshopHome from "../pages/dashboard/workshop/page";
import WorkshopCalendar from "../pages/dashboard/workshop/calendar/page";
import WorkshopBookingsList from "../pages/dashboard/workshop/bookings/page";
import WorkshopBookingDetail from "../pages/dashboard/workshop/bookings/[bookingId]/page";
import QuickBookWizard from "../pages/dashboard/workshop/bookings/new/page";
import JobDetailPage from "../pages/dashboard/jobs/[jobId]/page";
import TechnicianJobPage from "../pages/dashboard/technician/jobs/[jobId]/page";
import InspectionTemplatesPage from "../pages/dashboard/inspections/templates/page";
import TechLayout from "@/layouts/TechLayout";
import TechHomePage from "@/pages/tech/page";
import TechJobsPage from "@/pages/tech/jobs/page";
import TechJobPage from "@/pages/tech/jobs/[id]/page";
import TechInspectionPage from "@/pages/tech/jobs/[id]/inspection/page";
import TechTimePage from "@/pages/tech/jobs/[id]/time/page";
import TechHistoryPage from "@/pages/tech/history/page";
import QuotesListPage from "../pages/dashboard/quotes/page";
import NewQuotePage from "../pages/dashboard/quotes/new/page";
import QuoteDetailPage from "../pages/dashboard/quotes/[quoteId]/page";
import CustomerQuotePage from "../pages/quote/page";
import PreferenceCentre from "../pages/preferences/[token]/page";

import PartsDashboard from "../pages/dashboard/parts/page";
import PartsCatalogue from "../pages/dashboard/parts/catalogue/page";
import PartDetail from "../pages/dashboard/parts/[partId]/page";
import StockOverview from "../pages/dashboard/parts/stock/page";
import SuppliersList from "../pages/dashboard/parts/suppliers/page";
import SupplierDetail from "../pages/dashboard/parts/suppliers/[supplierId]/page";
import PurchaseOrdersList from "../pages/dashboard/parts/purchase-orders/page";
import PurchaseOrderDetail from "../pages/dashboard/parts/purchase-orders/[purchaseOrderId]/page";
import DeliveriesPage from "../pages/dashboard/parts/deliveries/page";
import StockReportsPage from "../pages/dashboard/parts/reports/page";
import InventoryCountsList from "../pages/dashboard/parts/stock/counts/page";
import InventoryCountDetail from "../pages/dashboard/parts/stock/counts/[countId]/page";

import ProtectedRoute from "./ProtectedRoute";
import DashboardLayout from "../layouts/DashboardLayout";
import DashboardOverview from "../pages/dashboard/page";
import CustomersPage from "../pages/dashboard/customers/page";
import VehiclesPage from "../pages/dashboard/vehicles/page";
import JobsPage from "../pages/dashboard/jobs/page";
import StaffPage from "../pages/dashboard/staff/page";
import SettingsPage from "../pages/dashboard/settings/page";
import CustomerPortal from "../pages/portal/page";
import PortalInvitePage from "../pages/portal/invite/page";
import PortalVehiclePage from "../pages/portal/vehicles/[id]/page";
import PortalJobPage from "../pages/portal/jobs/[id]/page";
import PortalEstimatePage from "../pages/portal/estimates/[id]/page";
import PortalDocumentsPage from "../pages/portal/documents/page";
import PortalMessagesPage from "../pages/portal/messages/page";
import PortalProfilePage from "../pages/portal/profile/page";
import RemindersDashboard from "../pages/dashboard/reminders/page";
import ReminderCalendar from "../pages/dashboard/reminders/calendar/page";
import ReminderRulesPage from "../pages/dashboard/reminders/rules/page";
import ReminderTemplatesPage from "../pages/dashboard/reminders/templates/page";
import ReminderCampaignsPage from "../pages/dashboard/reminders/campaigns/page";
import CommunicationsCentre from "../pages/dashboard/communications/page";
import CommunicationTemplates from "../pages/dashboard/communications/templates/page";
import CommunicationSettings from "../pages/dashboard/settings/communications/page";
import ReminderSettings from "../pages/dashboard/settings/reminders/page";
import ReceptionistDashboard from "../pages/dashboard/receptionist/page";
import ReceptionistCalls from "../pages/dashboard/receptionist/calls/page";
import ReceptionistCallDetail from "../pages/dashboard/receptionist/calls/[callId]/page";
import ReceptionistKnowledge from "../pages/dashboard/receptionist/knowledge/page";
import ReceptionistActions from "../pages/dashboard/receptionist/actions/page";
import ReceptionistTest from "../pages/dashboard/receptionist/test/page";
import ReceptionistSettingsPage from "../pages/dashboard/settings/receptionist/page";
import AdminGarageEntitlements from "../pages/admin/garage-entitlements/page";
import BillingSettingsPage from "../pages/dashboard/settings/billing/page";
import ChangePlanPage from "../pages/dashboard/settings/billing/change-plan/page";
import BillingInvoicesPage from "../pages/dashboard/settings/billing/invoices/page";
import BillingCheckoutSuccess from "../pages/billing/checkout/success/page";
import BillingCheckoutCancel from "../pages/billing/checkout/cancel/page";
import BillingReactivate from "../pages/billing/reactivate/page";
import AdminBillingPage from "../pages/admin/billing/page";
import AdminGarageBillingPage from "../pages/admin/billing/garages/[garageId]/page";
import AdminBillingPlans from "../pages/admin/billing/plans/page";
import AdminBillingEvents from "../pages/admin/billing/events/page";
import AdminDataImportsPage from "@/pages/admin/data-imports/page";
import NetworkDashboardPage from "../pages/network/page";
import NetworkLocationsPage from "../pages/network/locations/page";
import NewLocationWizard from "../pages/network/locations/new/page";
import LocationDetailPage from "../pages/network/locations/[locationId]/page";
import NetworkTeamPage from "../pages/network/team/page";
import NetworkCustomersPage from "../pages/network/customers/page";
import NetworkVehiclesPage from "../pages/network/vehicles/page";
import NetworkDiaryPage from "../pages/network/diary/page";
import NetworkStockPage from "../pages/network/stock/page";
import NetworkTransfersPage from "../pages/network/transfers/page";
import NetworkReportsPage from "../pages/network/reports/page";
import NetworkSettingsPage from "../pages/network/settings/page";
import AdminNetworksPage from "../pages/admin/networks/page";
import AdminNetworkDetailPage from "../pages/admin/networks/[organisationId]/page";
import FleetsPage from "../pages/dashboard/fleets/page";
import NewFleetPage from "../pages/dashboard/fleets/new/page";
import FleetDetailPage from "../pages/dashboard/fleets/[fleetId]/page";
import FleetVehiclesPage from "../pages/dashboard/fleets/[fleetId]/vehicles/page";
import FleetDriversPage from "../pages/dashboard/fleets/[fleetId]/drivers/page";
import FleetContactsPage from "../pages/dashboard/fleets/[fleetId]/contacts/page";
import FleetAuthorisationsPage from "../pages/dashboard/fleets/[fleetId]/authorisations/page";
import FleetInvoicesPage from "../pages/dashboard/fleets/[fleetId]/invoices/page";
import FleetStatementsPage from "../pages/dashboard/fleets/[fleetId]/statements/page";
import FleetSettingsPage from "../pages/dashboard/fleets/[fleetId]/settings/page";
import FleetDefectsPage from "../pages/dashboard/fleet-defects/page";
import FleetPortalDashboard from "../pages/fleet/page";
import FleetPortalVehicles from "../pages/fleet/vehicles/page";
import FleetPortalVehicleDetail from "../pages/fleet/vehicles/[vehicleId]/page";
import FleetPortalBookings from "../pages/fleet/bookings/page";
import FleetPortalApprovals from "../pages/fleet/approvals/page";
import FleetPortalInvoices from "../pages/fleet/invoices/page";
import FleetPortalStatements from "../pages/fleet/statements/page";
import FleetPortalDefects from "../pages/fleet/defects/page";
import FleetPortalTeam from "../pages/fleet/team/page";
import FleetPortalSettings from "../pages/fleet/settings/page";
import FleetInvitePage from "../pages/fleet/invite/[token]/page";
import IntegrationsPage from "../pages/dashboard/settings/integrations/page";
import XeroIntegrationPage from "../pages/dashboard/settings/integrations/xero/page";
import XeroConnectPage from "../pages/dashboard/settings/integrations/xero/connect/page";
import XeroMappingPage from "../pages/dashboard/settings/integrations/xero/mapping/page";
import XeroHistoryPage from "../pages/dashboard/settings/integrations/xero/history/page";
import XeroImportPage from "../pages/dashboard/settings/integrations/xero/import/page";
import AccountingSyncPage from "../pages/dashboard/accounting-sync/page";
import AccountingSyncDetailPage from "../pages/dashboard/accounting-sync/[syncId]/page";
import ReconciliationCentrePage from "../pages/dashboard/accounting-sync/reconciliation/page";
import FinanceSyncPage from "../pages/dashboard/finance/sync/page";
import InitialSyncPage from "../pages/dashboard/finance/sync/initial/page";
import AdminIntegrationsPage from "../pages/admin/integrations/page";
import AdminIntegrationsHealthPage from "../pages/admin/integrations/health/page";
import AIAssistantPage from "../pages/dashboard/assistant/page";
import AdminAIOperationsPage from "../pages/admin/ai-operations/page";
import PrivacyDashboardPage from "../pages/admin/privacy/page";
import PrivacyDataMapPage from "../pages/admin/privacy/data-map/page";
import PrivacyRequestsPage from "../pages/admin/privacy/requests/page";
import PrivacyRequestDetailPage from "../pages/admin/privacy/requests/[id]/page";
import PrivacyRetentionPage from "../pages/admin/privacy/retention/page";
import PrivacyConsentPage from "../pages/admin/privacy/consent/page";
import PrivacyIncidentsPage from "../pages/admin/privacy/incidents/page";
import PrivacyIncidentDetailPage from "../pages/admin/privacy/incidents/[id]/page";
import ApiKeysPage from "../pages/dashboard/settings/developers/api-keys/page";
import WebhooksPage from "../pages/dashboard/settings/developers/webhooks/page";
import WebhookLogsPage from "../pages/dashboard/settings/developers/webhook-logs/page";
import N8NGuidePage from "../pages/dashboard/settings/integrations/n8n/page";
import SafetyDashboardPage from "../pages/dashboard/safety/page";
import RiskAssessmentsPage from "../pages/dashboard/safety/risk-assessments/page";
import RiskAssessmentDetailPage from "../pages/dashboard/safety/risk-assessments/[assessmentId]/page";
import COSHHRegisterPage from "../pages/dashboard/safety/coshh/page";
import COSHHDetailPage from "../pages/dashboard/safety/coshh/[substanceId]/page";
import EquipmentRegisterPage from "../pages/dashboard/safety/equipment/page";
import EquipmentDetailPage from "../pages/dashboard/safety/equipment/[equipmentId]/page";
import SafetyInspectionsPage from "../pages/dashboard/safety/inspections/page";
import SafetyIncidentsPage from "../pages/dashboard/safety/incidents/page";
import SafetyIncidentDetailPage from "../pages/dashboard/safety/incidents/[incidentId]/page";
import SafetyActionsPage from "../pages/dashboard/safety/actions/page";
import SafetyTrainingPage from "../pages/dashboard/safety/training/page";
import EmergencyInfoPage from "../pages/dashboard/safety/emergency/page";
import SafetyDocumentsPage from "../pages/dashboard/safety/documents/page";
import SafetySettingsPage from "../pages/dashboard/settings/safety/page";
import OperationsDashboardPage from "@/pages/admin/operations/page";
import OperationsHealthPage from "@/pages/admin/operations/health/page";
import OperationsIncidentsPage from "@/pages/admin/operations/incidents/page";
import OperationsIncidentDetailPage from "@/pages/admin/operations/incidents/[id]/page";
import OperationsBackupsPage from "@/pages/admin/operations/backups/page";
import OperationsJobsPage from "@/pages/admin/operations/jobs/page";
import OperationsMaintenancePage from "@/pages/admin/operations/maintenance/page";
import OperationsRunbooksPage from "@/pages/admin/operations/runbooks/page";
import OperationsProvidersPage from "@/pages/admin/operations/providers/page";
import OperationsMonitoringPage from "@/pages/admin/operations/monitoring/page";
import ReleaseDashboardPage from "@/pages/admin/release/page";
import ReleaseTestCasesPage from "@/pages/admin/release/test-cases/page";
import ReleaseTestRunsPage from "@/pages/admin/release/test-runs/page";
import ReleaseTestRunDetailPage from "@/pages/admin/release/test-runs/[id]/page";
import ReleaseIssuesPage from "@/pages/admin/release/issues/page";
import ReleaseIssueDetailPage from "@/pages/admin/release/issues/[id]/page";
import ReleaseSecurityPage from "@/pages/admin/release/security/page";
import ReleaseIntegrationsPage from "@/pages/admin/release/integrations/page";
import ReleaseChecklistPage from "@/pages/admin/release/checklist/page";
import ReleaseDecisionPage from "@/pages/admin/release/decision/page";
import RecoveryControlCentrePage from "@/pages/admin/release/recovery/page";
import LaunchControlCentrePage from "@/pages/admin/release/launch/page";
import FoundingApplicationsBoard from "@/pages/admin/founding/page";
import FoundingApplicationDetail from "@/pages/admin/founding/detail/page";
import FoundingAcceptPage from "@/pages/founding/accept/page";
import OnboardingWizard from "@/pages/onboarding/page";
import ForgotPassword from "@/pages/forgot-password/page";
import ResetPassword from "@/pages/reset-password/page";
import AuthCallback from "@/pages/auth-callback/page";
import DataImportCentre from "@/pages/dashboard/settings/data-import/page";
import DataImportBatchDetail from "@/pages/dashboard/settings/data-import/[batchId]/page";
import LetHubDemo from "@/pages/demos/lethub-lettings-tour/page";
import HelpCentre from "@/pages/dashboard/help/page";
import HelpArticlePage from "@/pages/dashboard/help/[slug]/page";
import AdminFoundingSuccess from "@/pages/admin/founding/success/page";
import AdminGarageSuccessDetail from "@/pages/admin/founding/success/[garageId]/page";
import FeedbackCentre from "@/pages/dashboard/feedback/page";
import FeedbackDetailPage from "@/pages/dashboard/feedback/[id]/page";
import FeatureRequestBoard from "@/pages/dashboard/feedback/features/page";
import AdminFeedbackPage from "@/pages/admin/feedback/page";
import AdminFeedbackDetailPage from "@/pages/admin/feedback/detail/page";
import GarageSuccessWorkspace from "@/pages/admin/founding/success/garage/page";
import SupportCentre from "@/pages/dashboard/support/page";
import SupportTicketDetail from "@/pages/dashboard/support/[ticketId]/page";
import AdminSupportQueue from "@/pages/admin/support/page";
import AdminSupportTicketDetail from "@/pages/admin/support/[ticketId]/page";

const routes: RouteObject[] = [
  {
    path: "/",
    element: <Home />,
  },
  {
    path: "/about",
    element: <LazyPage loader={() => import("../pages/about/page")} />,
  },
  {
    path: "/checkout/success",
    element: <CheckoutSuccess />,
  },
  {
    path: "/checkout/cancel",
    element: <CheckoutCancel />,
  },
  {
    path: "/founding-application",
    element: <LazyPage loader={() => import("../pages/founding-application/page")} />,
  },
  {
    path: "/founding-application/success",
    element: <FoundingApplicationSuccess />,
  },
  {
    path: "/founding/accept",
    element: <FoundingAcceptPage />,
  },
  {
    path: "/onboarding",
    element: (
      <ProtectedRoute allowedRoles={["owner", "manager"]} redirectTo="/login">
        <OnboardingWizard />
      </ProtectedRoute>
    ),
  },
  {
    path: "/team-invite/:token",
    element: <TeamInvitePage />,
  },
  {
    path: "/team/welcome",
    element: <TeamWelcomePage />,
  },
  {
    path: "/ai-receptionist",
    element: <LazyPage loader={() => import("../pages/ai-receptionist/page")} />,
  },
  {
    path: "/garage-management",
    element: <LazyPage loader={() => import("../pages/garage-management/page")} />,
  },
  {
    path: "/workshop",
    element: <LazyPage loader={() => import("../pages/workshop/page")} />,
  },
  {
    path: "/parts-stock",
    element: <LazyPage loader={() => import("../pages/parts-stock/page")} />,
  },
  {
    path: "/customer-portal",
    element: <LazyPage loader={() => import("../pages/customer-portal/page")} />,
  },
  {
    path: "/payments",
    element: <LazyPage loader={() => import("../pages/payments/page")} />,
  },
  {
    path: "/pricing",
    element: <LazyPage loader={() => import("../pages/pricing/page")} />,
  },
  {
    path: "/demo",
    element: <LazyPage loader={() => import("../pages/demo/page")} />,
  },
  {
    path: "/login",
    element: <Login />,
  },
  {
    path: "/signup",
    element: <Signup />,
  },
  {
    path: "/forgot-password",
    element: <ForgotPassword />,
  },
  {
    path: "/reset-password",
    element: <ResetPassword />,
  },
  {
    path: "/auth/callback",
    element: <AuthCallback />,
  },
  {
    path: "/customer-login",
    element: <CustomerLogin />,
  },
  {
    path: "/staff-login",
    element: <StaffLogin />,
  },
  {
    path: "/privacy",
    element: <LazyPage loader={() => import("../pages/privacy/page")} />,
  },
  {
    path: "/terms",
    element: <LazyPage loader={() => import("../pages/terms/page")} />,
  },
  {
    path: "/cookies",
    element: <LazyPage loader={() => import("../pages/cookies/page")} />,
  },
  {
    path: "/support",
    element: <LazyPage loader={() => import("../pages/support/page")} />,
  },
  {
    path: "/security",
    element: <LazyPage loader={() => import("../pages/security/page")} />,
  },
  {
    path: "/integrations",
    element: <LazyPage loader={() => import("../pages/integrations/page")} />,
  },
  {
    path: "/dashboard",
    element: (
      <ProtectedRoute allowedRoles={["owner", "manager", "staff"]} redirectTo="/login">
        <DashboardLayout>
          <DashboardOverview />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/dashboard/analytics",
    element: (
      <ProtectedRoute allowedRoles={["owner", "manager", "staff"]} redirectTo="/login">
        <DashboardLayout>
          <AnalyticsOwnerDashboard />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/dashboard/analytics/workshop",
    element: (
      <ProtectedRoute allowedRoles={["owner", "manager", "staff"]} redirectTo="/login">
        <DashboardLayout>
          <AnalyticsWorkshop />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/dashboard/analytics/finance",
    element: (
      <ProtectedRoute allowedRoles={["owner", "manager", "accountant"]} redirectTo="/login">
        <DashboardLayout>
          <AnalyticsFinance />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/dashboard/analytics/customers",
    element: (
      <ProtectedRoute allowedRoles={["owner", "manager", "staff"]} redirectTo="/login">
        <DashboardLayout>
          <AnalyticsCustomers />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/dashboard/analytics/stock",
    element: (
      <ProtectedRoute allowedRoles={["owner", "manager", "staff"]} redirectTo="/login">
        <DashboardLayout>
          <AnalyticsStock />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/dashboard/analytics/branches",
    element: (
      <ProtectedRoute allowedRoles={["owner", "manager"]} redirectTo="/login">
        <DashboardLayout>
          <AnalyticsBranches />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/dashboard/analytics/targets",
    element: (
      <ProtectedRoute allowedRoles={["owner", "manager"]} redirectTo="/login">
        <DashboardLayout>
          <AnalyticsTargets />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/dashboard/customers",
    element: (
      <ProtectedRoute allowedRoles={["owner", "manager", "staff"]} redirectTo="/login">
        <DashboardLayout>
          <CustomersPage />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/dashboard/vehicles",
    element: (
      <ProtectedRoute allowedRoles={["owner", "manager", "staff"]} redirectTo="/login">
        <DashboardLayout>
          <VehiclesPage />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/dashboard/jobs",
    element: (
      <ProtectedRoute allowedRoles={["owner", "manager", "staff"]} redirectTo="/login">
        <DashboardLayout>
          <JobsPage />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/dashboard/jobs/:jobId",
    element: (
      <ProtectedRoute allowedRoles={["owner", "manager", "staff"]} redirectTo="/login">
        <DashboardLayout>
          <JobDetailPage />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/dashboard/team",
    element: (
      <ProtectedRoute allowedRoles={["owner", "manager", "staff"]} redirectTo="/login">
        <DashboardLayout>
          <TeamPage />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/dashboard/invoices",
    element: (
      <ProtectedRoute allowedRoles={["owner", "manager", "staff"]} redirectTo="/login">
        <DashboardLayout>
          <DashboardInvoices />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/dashboard/invoices/new",
    element: (
      <ProtectedRoute allowedRoles={["owner", "manager", "staff"]} redirectTo="/login">
        <DashboardLayout>
          <NewInvoicePage />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/dashboard/invoices/:invoiceId",
    element: (
      <ProtectedRoute allowedRoles={["owner", "manager", "staff"]} redirectTo="/login">
        <DashboardLayout>
          <InvoiceDetailPage />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/dashboard/payments",
    element: (
      <ProtectedRoute allowedRoles={["owner", "manager"]} redirectTo="/login">
        <DashboardLayout>
          <DashboardPayments />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/dashboard/settings/payments",
    element: (
      <ProtectedRoute allowedRoles={["owner"]} redirectTo="/login">
        <DashboardLayout>
          <PaymentSettingsPage />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/invoice/:token",
    element: <CustomerInvoicePage />,
  },
  {
    path: "/dashboard/profitability",
    element: (
      <ProtectedRoute allowedRoles={["owner", "manager"]} redirectTo="/login">
        <DashboardLayout>
          <ProfitabilityDashboard />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/dashboard/staff",
    element: (
      <ProtectedRoute allowedRoles={["owner", "manager"]} redirectTo="/login">
        <DashboardLayout>
          <StaffPage />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/dashboard/settings",
    element: (
      <ProtectedRoute allowedRoles={["owner"]} redirectTo="/login">
        <DashboardLayout>
          <SettingsPage />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/dashboard/technician",
    element: (
      <ProtectedRoute allowedRoles={["owner", "manager", "staff"]} redirectTo="/login">
        <DashboardLayout>
          <TechnicianPage />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/dashboard/technician/jobs/:jobId",
    element: (
      <ProtectedRoute allowedRoles={["owner", "manager", "staff"]} redirectTo="/login">
        <DashboardLayout>
          <TechnicianJobPage />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/dashboard/inspections/templates",
    element: (
      <ProtectedRoute allowedRoles={["owner", "manager"]} redirectTo="/login">
        <DashboardLayout>
          <InspectionTemplatesPage />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/tech",
    element: (
      <ProtectedRoute allowedRoles={["owner", "manager", "staff"]} redirectTo="/login">
        <TechLayout>
          <TechHomePage />
        </TechLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/tech/jobs",
    element: (
      <ProtectedRoute allowedRoles={["owner", "manager", "staff"]} redirectTo="/login">
        <TechLayout>
          <TechJobsPage />
        </TechLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/tech/jobs/:id/inspection",
    element: (
      <ProtectedRoute allowedRoles={["owner", "manager", "staff"]} redirectTo="/login">
        <TechLayout>
          <TechInspectionPage />
        </TechLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/tech/jobs/:id/time",
    element: (
      <ProtectedRoute allowedRoles={["owner", "manager", "staff"]} redirectTo="/login">
        <TechLayout>
          <TechTimePage />
        </TechLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/tech/jobs/:id",
    element: (
      <ProtectedRoute allowedRoles={["owner", "manager", "staff"]} redirectTo="/login">
        <TechLayout>
          <TechJobPage />
        </TechLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/tech/history",
    element: (
      <ProtectedRoute allowedRoles={["owner", "manager", "staff"]} redirectTo="/login">
        <TechLayout>
          <TechHistoryPage />
        </TechLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/dashboard/reports",
    element: (
      <ProtectedRoute allowedRoles={["owner", "manager", "staff"]} redirectTo="/login">
        <DashboardLayout>
          <ReportsPage />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/dashboard/reports/financial",
    element: (
      <ProtectedRoute allowedRoles={["owner", "manager", "accountant"]} redirectTo="/login">
        <DashboardLayout>
          <FinancialReportPage />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/dashboard/reports/vat",
    element: (
      <ProtectedRoute allowedRoles={["owner", "manager", "accountant"]} redirectTo="/login">
        <DashboardLayout>
          <VATReportPage />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/dashboard/reports/workshop",
    element: (
      <ProtectedRoute allowedRoles={["owner", "manager", "staff"]} redirectTo="/login">
        <DashboardLayout>
          <WorkshopReportPage />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/dashboard/reports/technicians",
    element: (
      <ProtectedRoute allowedRoles={["owner", "manager"]} redirectTo="/login">
        <DashboardLayout>
          <TechnicianReportPage />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/dashboard/reports/quotes",
    element: (
      <ProtectedRoute allowedRoles={["owner", "manager", "staff"]} redirectTo="/login">
        <DashboardLayout>
          <QuoteReportPage />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/dashboard/reports/customers",
    element: (
      <ProtectedRoute allowedRoles={["owner", "manager", "staff"]} redirectTo="/login">
        <DashboardLayout>
          <CustomerReportPage />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/dashboard/reports/stock",
    element: (
      <ProtectedRoute allowedRoles={["owner", "manager", "staff"]} redirectTo="/login">
        <DashboardLayout>
          <StockReportPage />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/dashboard/reports/reminders",
    element: (
      <ProtectedRoute allowedRoles={["owner", "manager", "staff"]} redirectTo="/login">
        <DashboardLayout>
          <ReminderReportPage />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/dashboard/reports/receptionist",
    element: (
      <ProtectedRoute allowedRoles={["owner", "manager", "staff"]} redirectTo="/login">
        <DashboardLayout>
          <ReceptionistReportPage />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/dashboard/reports/exports",
    element: (
      <ProtectedRoute allowedRoles={["owner", "manager", "accountant"]} redirectTo="/login">
        <DashboardLayout>
          <ExportsPage />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/dashboard/reports/saved",
    element: (
      <ProtectedRoute allowedRoles={["owner", "manager", "accountant"]} redirectTo="/login">
        <DashboardLayout>
          <SavedReportsPage />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/dashboard/settings/reporting",
    element: (
      <ProtectedRoute allowedRoles={["owner", "manager", "accountant"]} redirectTo="/login">
        <DashboardLayout>
          <ReportingSettingsPage />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/portal",
    element: (
      <ProtectedRoute allowedRoles={["customer"]} redirectTo="/customer-login">
        <CustomerPortal />
      </ProtectedRoute>
    ),
  },
  {
    path: "/dashboard/workshop",
    element: (
      <ProtectedRoute allowedRoles={["owner", "manager", "staff"]} redirectTo="/login">
        <DashboardLayout>
          <WorkshopHome />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/dashboard/workshop/calendar",
    element: (
      <ProtectedRoute allowedRoles={["owner", "manager", "staff"]} redirectTo="/login">
        <DashboardLayout>
          <WorkshopCalendar />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/dashboard/workshop/bookings",
    element: (
      <ProtectedRoute allowedRoles={["owner", "manager", "staff"]} redirectTo="/login">
        <DashboardLayout>
          <WorkshopBookingsList />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/dashboard/workshop/bookings/new",
    element: (
      <ProtectedRoute allowedRoles={["owner", "manager", "staff"]} redirectTo="/login">
        <DashboardLayout>
          <QuickBookWizard />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/dashboard/workshop/bookings/:bookingId",
    element: (
      <ProtectedRoute allowedRoles={["owner", "manager", "staff"]} redirectTo="/login">
        <DashboardLayout>
          <WorkshopBookingDetail />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/dashboard/quotes",
    element: (
      <ProtectedRoute allowedRoles={["owner", "manager", "staff"]} redirectTo="/login">
        <DashboardLayout>
          <QuotesListPage />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/dashboard/quotes/new",
    element: (
      <ProtectedRoute allowedRoles={["owner", "manager", "staff"]} redirectTo="/login">
        <DashboardLayout>
          <NewQuotePage />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/dashboard/quotes/:quoteId",
    element: (
      <ProtectedRoute allowedRoles={["owner", "manager", "staff"]} redirectTo="/login">
        <DashboardLayout>
          <QuoteDetailPage />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/quote/:token",
    element: <CustomerQuotePage />,
  },
  {
    path: "/preferences/:token",
    element: <PreferenceCentre />,
  },
  {
    path: "/dashboard/parts",
    element: (
      <ProtectedRoute allowedRoles={["owner", "manager", "staff"]} redirectTo="/login">
        <DashboardLayout>
          <PartsDashboard />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/dashboard/parts/catalogue",
    element: (
      <ProtectedRoute allowedRoles={["owner", "manager", "staff"]} redirectTo="/login">
        <DashboardLayout>
          <PartsCatalogue />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/dashboard/parts/stock",
    element: (
      <ProtectedRoute allowedRoles={["owner", "manager", "staff"]} redirectTo="/login">
        <DashboardLayout>
          <StockOverview />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/dashboard/parts/:partId",
    element: (
      <ProtectedRoute allowedRoles={["owner", "manager", "staff"]} redirectTo="/login">
        <DashboardLayout>
          <PartDetail />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/dashboard/parts/suppliers",
    element: (
      <ProtectedRoute allowedRoles={["owner", "manager", "staff"]} redirectTo="/login">
        <DashboardLayout>
          <SuppliersList />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/dashboard/parts/suppliers/:supplierId",
    element: (
      <ProtectedRoute allowedRoles={["owner", "manager", "staff"]} redirectTo="/login">
        <DashboardLayout>
          <SupplierDetail />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/dashboard/parts/purchase-orders",
    element: (
      <ProtectedRoute allowedRoles={["owner", "manager", "staff"]} redirectTo="/login">
        <DashboardLayout>
          <PurchaseOrdersList />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/dashboard/parts/purchase-orders/:purchaseOrderId",
    element: (
      <ProtectedRoute allowedRoles={["owner", "manager", "staff"]} redirectTo="/login">
        <DashboardLayout>
          <PurchaseOrderDetail />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/dashboard/parts/deliveries",
    element: (
      <ProtectedRoute allowedRoles={["owner", "manager", "staff"]} redirectTo="/login">
        <DashboardLayout>
          <DeliveriesPage />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/dashboard/parts/reports",
    element: (
      <ProtectedRoute allowedRoles={["owner", "manager", "staff"]} redirectTo="/login">
        <DashboardLayout>
          <StockReportsPage />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/dashboard/parts/stock/counts",
    element: (
      <ProtectedRoute allowedRoles={["owner", "manager", "staff"]} redirectTo="/login">
        <DashboardLayout>
          <InventoryCountsList />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/dashboard/parts/stock/counts/:countId",
    element: (
      <ProtectedRoute allowedRoles={["owner", "manager", "staff"]} redirectTo="/login">
        <DashboardLayout>
          <InventoryCountDetail />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/dashboard/reminders",
    element: (
      <ProtectedRoute allowedRoles={["owner", "manager", "staff"]} redirectTo="/login">
        <DashboardLayout>
          <RemindersDashboard />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/dashboard/reminders/calendar",
    element: (
      <ProtectedRoute allowedRoles={["owner", "manager", "staff"]} redirectTo="/login">
        <DashboardLayout>
          <ReminderCalendar />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/dashboard/reminders/rules",
    element: (
      <ProtectedRoute allowedRoles={["owner", "manager"]} redirectTo="/login">
        <DashboardLayout>
          <ReminderRulesPage />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/dashboard/reminders/templates",
    element: (
      <ProtectedRoute allowedRoles={["owner", "manager"]} redirectTo="/login">
        <DashboardLayout>
          <ReminderTemplatesPage />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/dashboard/reminders/campaigns",
    element: (
      <ProtectedRoute allowedRoles={["owner", "manager"]} redirectTo="/login">
        <DashboardLayout>
          <ReminderCampaignsPage />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/dashboard/communications",
    element: (
      <ProtectedRoute allowedRoles={["owner", "manager", "staff"]} redirectTo="/login">
        <DashboardLayout>
          <CommunicationsCentre />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/dashboard/communications/templates",
    element: (
      <ProtectedRoute allowedRoles={["owner", "manager"]} redirectTo="/login">
        <DashboardLayout>
          <CommunicationTemplates />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/dashboard/settings/communications",
    element: (
      <ProtectedRoute allowedRoles={["owner"]} redirectTo="/login">
        <DashboardLayout>
          <CommunicationSettings />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/dashboard/settings/reminders",
    element: (
      <ProtectedRoute allowedRoles={["owner"]} redirectTo="/login">
        <DashboardLayout>
          <ReminderSettings />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/portal/invite/:token",
    element: <PortalInvitePage />,
  },
  {
    path: "/portal/vehicles/:id",
    element: (
      <ProtectedRoute allowedRoles={["customer"]} redirectTo="/customer-login">
        <PortalVehiclePage />
      </ProtectedRoute>
    ),
  },
  {
    path: "/portal/jobs/:id",
    element: (
      <ProtectedRoute allowedRoles={["customer"]} redirectTo="/customer-login">
        <PortalJobPage />
      </ProtectedRoute>
    ),
  },
  {
    path: "/portal/estimates/:id",
    element: (
      <ProtectedRoute allowedRoles={["customer"]} redirectTo="/customer-login">
        <PortalEstimatePage />
      </ProtectedRoute>
    ),
  },
  {
    path: "/portal/documents",
    element: (
      <ProtectedRoute allowedRoles={["customer"]} redirectTo="/customer-login">
        <PortalDocumentsPage />
      </ProtectedRoute>
    ),
  },
  {
    path: "/portal/messages",
    element: (
      <ProtectedRoute allowedRoles={["customer"]} redirectTo="/customer-login">
        <PortalMessagesPage />
      </ProtectedRoute>
    ),
  },
  {
    path: "/portal/profile",
    element: (
      <ProtectedRoute allowedRoles={["customer"]} redirectTo="/customer-login">
        <PortalProfilePage />
      </ProtectedRoute>
    ),
  },
  {
    path: "/dashboard/receptionist",
    element: (
      <ProtectedRoute allowedRoles={["owner", "manager", "staff"]} redirectTo="/login">
        <DashboardLayout>
          <ReceptionistDashboard />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/dashboard/receptionist/calls",
    element: (
      <ProtectedRoute allowedRoles={["owner", "manager", "staff"]} redirectTo="/login">
        <DashboardLayout>
          <ReceptionistCalls />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/dashboard/receptionist/calls/:callId",
    element: (
      <ProtectedRoute allowedRoles={["owner", "manager", "staff"]} redirectTo="/login">
        <DashboardLayout>
          <ReceptionistCallDetail />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/dashboard/receptionist/knowledge",
    element: (
      <ProtectedRoute allowedRoles={["owner", "manager"]} redirectTo="/login">
        <DashboardLayout>
          <ReceptionistKnowledge />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/dashboard/receptionist/actions",
    element: (
      <ProtectedRoute allowedRoles={["owner", "manager", "staff"]} redirectTo="/login">
        <DashboardLayout>
          <ReceptionistActions />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/dashboard/receptionist/test",
    element: (
      <ProtectedRoute allowedRoles={["owner", "manager"]} redirectTo="/login">
        <DashboardLayout>
          <ReceptionistTest />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/dashboard/settings/receptionist",
    element: (
      <ProtectedRoute allowedRoles={["owner"]} redirectTo="/login">
        <DashboardLayout>
          <ReceptionistSettingsPage />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/admin/garage-entitlements",
    element: (
      <ProtectedRoute allowedRoles={["owner"]} redirectTo="/login">
        <DashboardLayout>
          <AdminGarageEntitlements />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/dashboard/settings/billing",
    element: (
      <ProtectedRoute allowedRoles={["owner"]} redirectTo="/login">
        <DashboardLayout>
          <BillingSettingsPage />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/dashboard/settings/billing/change-plan",
    element: (
      <ProtectedRoute allowedRoles={["owner"]} redirectTo="/login">
        <DashboardLayout>
          <ChangePlanPage />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/dashboard/settings/billing/invoices",
    element: (
      <ProtectedRoute allowedRoles={["owner"]} redirectTo="/login">
        <DashboardLayout>
          <BillingInvoicesPage />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/dashboard/settings/team",
    element: (
      <ProtectedRoute allowedRoles={["owner", "manager"]} redirectTo="/login">
        <DashboardLayout>
          <SettingsTeamPage />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/dashboard/settings/security",
    element: (
      <ProtectedRoute allowedRoles={["owner"]} redirectTo="/login">
        <DashboardLayout>
          <SettingsSecurityPage />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/dashboard/settings/branches",
    element: (
      <ProtectedRoute allowedRoles={["owner", "manager"]} redirectTo="/login">
        <DashboardLayout>
          <BranchSettingsPage />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/dashboard/reports/group",
    element: (
      <ProtectedRoute allowedRoles={["owner", "manager", "accountant"]} redirectTo="/login">
        <DashboardLayout>
          <GroupReportsPage />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/admin/garage-groups",
    element: (
      <ProtectedRoute allowedRoles={["owner"]} redirectTo="/login">
        <DashboardLayout>
          <AdminGarageGroupsPage />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/billing/checkout/success",
    element: <BillingCheckoutSuccess />,
  },
  {
    path: "/billing/checkout/cancel",
    element: <BillingCheckoutCancel />,
  },
  {
    path: "/billing/reactivate",
    element: <BillingReactivate />,
  },
  {
    path: "/admin/billing",
    element: (
      <ProtectedRoute allowedRoles={["owner"]} redirectTo="/login">
        <DashboardLayout>
          <AdminBillingPage />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/admin/billing/garages/:garageId",
    element: (
      <ProtectedRoute allowedRoles={["owner"]} redirectTo="/login">
        <DashboardLayout>
          <AdminGarageBillingPage />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/admin/billing/plans",
    element: (
      <ProtectedRoute allowedRoles={["owner"]} redirectTo="/login">
        <DashboardLayout>
          <AdminBillingPlans />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/admin/billing/events",
    element: (
      <ProtectedRoute allowedRoles={["owner"]} redirectTo="/login">
        <DashboardLayout>
          <AdminBillingEvents />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/admin/team-access",
    element: (
      <ProtectedRoute allowedRoles={["owner"]} redirectTo="/login">
        <DashboardLayout>
          <AdminTeamAccessPage />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/admin/customer-payments",
    element: (
      <ProtectedRoute allowedRoles={["owner"]} redirectTo="/login">
        <DashboardLayout>
          <AdminCustomerPayments />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/admin/reminder-operations",
    element: (
      <ProtectedRoute allowedRoles={["owner"]} redirectTo="/login">
        <DashboardLayout>
          <AdminReminderOperations />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/network",
    element: (
      <ProtectedRoute allowedRoles={["owner", "manager", "staff"]} redirectTo="/login">
        <DashboardLayout>
          <NetworkDashboardPage />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/network/locations",
    element: (
      <ProtectedRoute allowedRoles={["owner", "manager"]} redirectTo="/login">
        <DashboardLayout>
          <NetworkLocationsPage />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/network/locations/new",
    element: (
      <ProtectedRoute allowedRoles={["owner", "manager"]} redirectTo="/login">
        <DashboardLayout>
          <NewLocationWizard />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/network/locations/:locationId",
    element: (
      <ProtectedRoute allowedRoles={["owner", "manager"]} redirectTo="/login">
        <DashboardLayout>
          <LocationDetailPage />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/network/team",
    element: (
      <ProtectedRoute allowedRoles={["owner", "manager"]} redirectTo="/login">
        <DashboardLayout>
          <NetworkTeamPage />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/network/customers",
    element: (
      <ProtectedRoute allowedRoles={["owner", "manager", "staff"]} redirectTo="/login">
        <DashboardLayout>
          <NetworkCustomersPage />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/network/vehicles",
    element: (
      <ProtectedRoute allowedRoles={["owner", "manager", "staff"]} redirectTo="/login">
        <DashboardLayout>
          <NetworkVehiclesPage />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/network/diary",
    element: (
      <ProtectedRoute allowedRoles={["owner", "manager", "staff"]} redirectTo="/login">
        <DashboardLayout>
          <NetworkDiaryPage />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/network/stock",
    element: (
      <ProtectedRoute allowedRoles={["owner", "manager", "staff"]} redirectTo="/login">
        <DashboardLayout>
          <NetworkStockPage />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/network/transfers",
    element: (
      <ProtectedRoute allowedRoles={["owner", "manager"]} redirectTo="/login">
        <DashboardLayout>
          <NetworkTransfersPage />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/network/reports",
    element: (
      <ProtectedRoute allowedRoles={["owner", "manager", "accountant"]} redirectTo="/login">
        <DashboardLayout>
          <NetworkReportsPage />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/network/settings",
    element: (
      <ProtectedRoute allowedRoles={["owner"]} redirectTo="/login">
        <DashboardLayout>
          <NetworkSettingsPage />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/admin/networks",
    element: (
      <ProtectedRoute allowedRoles={["owner"]} redirectTo="/login">
        <DashboardLayout>
          <AdminNetworksPage />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/admin/networks/:organisationId",
    element: (
      <ProtectedRoute allowedRoles={["owner"]} redirectTo="/login">
        <DashboardLayout>
          <AdminNetworkDetailPage />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/dashboard/fleets",
    element: (
      <ProtectedRoute allowedRoles={["owner", "manager", "staff"]} redirectTo="/login">
        <DashboardLayout>
          <FleetsPage />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/dashboard/fleets/new",
    element: (
      <ProtectedRoute allowedRoles={["owner", "manager"]} redirectTo="/login">
        <DashboardLayout>
          <NewFleetPage />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/dashboard/fleets/:fleetId",
    element: (
      <ProtectedRoute allowedRoles={["owner", "manager", "staff"]} redirectTo="/login">
        <DashboardLayout>
          <FleetDetailPage />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/dashboard/fleets/:fleetId/vehicles",
    element: (
      <ProtectedRoute allowedRoles={["owner", "manager", "staff"]} redirectTo="/login">
        <DashboardLayout>
          <FleetVehiclesPage />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/dashboard/fleets/:fleetId/drivers",
    element: (
      <ProtectedRoute allowedRoles={["owner", "manager", "staff"]} redirectTo="/login">
        <DashboardLayout>
          <FleetDriversPage />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/dashboard/fleets/:fleetId/contacts",
    element: (
      <ProtectedRoute allowedRoles={["owner", "manager", "staff"]} redirectTo="/login">
        <DashboardLayout>
          <FleetContactsPage />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/dashboard/fleets/:fleetId/authorisations",
    element: (
      <ProtectedRoute allowedRoles={["owner", "manager", "staff"]} redirectTo="/login">
        <DashboardLayout>
          <FleetAuthorisationsPage />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/dashboard/fleets/:fleetId/invoices",
    element: (
      <ProtectedRoute allowedRoles={["owner", "manager", "staff"]} redirectTo="/login">
        <DashboardLayout>
          <FleetInvoicesPage />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/dashboard/fleets/:fleetId/statements",
    element: (
      <ProtectedRoute allowedRoles={["owner", "manager", "accountant"]} redirectTo="/login">
        <DashboardLayout>
          <FleetStatementsPage />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/dashboard/fleets/:fleetId/settings",
    element: (
      <ProtectedRoute allowedRoles={["owner", "manager"]} redirectTo="/login">
        <DashboardLayout>
          <FleetSettingsPage />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/dashboard/fleet-defects",
    element: (
      <ProtectedRoute allowedRoles={["owner", "manager", "staff"]} redirectTo="/login">
        <DashboardLayout>
          <FleetDefectsPage />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/fleet",
    element: <FleetPortalDashboard />,
  },
  {
    path: "/fleet/vehicles",
    element: <FleetPortalVehicles />,
  },
  {
    path: "/fleet/vehicles/:vehicleId",
    element: <FleetPortalVehicleDetail />,
  },
  {
    path: "/fleet/bookings",
    element: <FleetPortalBookings />,
  },
  {
    path: "/fleet/approvals",
    element: <FleetPortalApprovals />,
  },
  {
    path: "/fleet/invoices",
    element: <FleetPortalInvoices />,
  },
  {
    path: "/fleet/statements",
    element: <FleetPortalStatements />,
  },
  {
    path: "/fleet/defects",
    element: <FleetPortalDefects />,
  },
  {
    path: "/fleet/team",
    element: <FleetPortalTeam />,
  },
  {
    path: "/fleet/settings",
    element: <FleetPortalSettings />,
  },
  {
    path: "/fleet/invite/:token",
    element: <FleetInvitePage />,
  },
  {
    path: "/dashboard/settings/integrations",
    element: (
      <ProtectedRoute allowedRoles={["owner", "manager", "accountant"]} redirectTo="/login">
        <DashboardLayout>
          <IntegrationsPage />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/dashboard/settings/integrations/xero",
    element: (
      <ProtectedRoute allowedRoles={["owner", "manager", "accountant"]} redirectTo="/login">
        <DashboardLayout>
          <XeroIntegrationPage />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/dashboard/settings/integrations/xero/connect",
    element: (
      <ProtectedRoute allowedRoles={["owner", "manager", "accountant"]} redirectTo="/login">
        <DashboardLayout>
          <XeroConnectPage />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/dashboard/settings/integrations/xero/mapping",
    element: (
      <ProtectedRoute allowedRoles={["owner", "accountant"]} redirectTo="/login">
        <DashboardLayout>
          <XeroMappingPage />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/dashboard/settings/integrations/xero/history",
    element: (
      <ProtectedRoute allowedRoles={["owner", "manager", "accountant"]} redirectTo="/login">
        <DashboardLayout>
          <XeroHistoryPage />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/dashboard/settings/integrations/xero/import",
    element: (
      <ProtectedRoute allowedRoles={["owner", "accountant"]} redirectTo="/login">
        <DashboardLayout>
          <XeroImportPage />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/dashboard/accounting-sync",
    element: (
      <ProtectedRoute allowedRoles={["owner", "manager", "accountant"]} redirectTo="/login">
        <DashboardLayout>
          <AccountingSyncPage />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/dashboard/accounting-sync/:syncId",
    element: (
      <ProtectedRoute allowedRoles={["owner", "manager", "accountant"]} redirectTo="/login">
        <DashboardLayout>
          <AccountingSyncDetailPage />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/dashboard/accounting-sync/reconciliation",
    element: (
      <ProtectedRoute allowedRoles={["owner", "manager", "accountant"]} redirectTo="/login">
        <DashboardLayout>
          <ReconciliationCentrePage />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/dashboard/finance/sync",
    element: (
      <ProtectedRoute allowedRoles={["owner", "manager", "accountant"]} redirectTo="/login">
        <DashboardLayout>
          <FinanceSyncPage />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/dashboard/finance/sync/initial",
    element: (
      <ProtectedRoute allowedRoles={["owner", "manager", "accountant"]} redirectTo="/login">
        <DashboardLayout>
          <InitialSyncPage />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/admin/integrations",
    element: (
      <ProtectedRoute allowedRoles={["owner"]} redirectTo="/login">
        <DashboardLayout>
          <AdminIntegrationsPage />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/admin/integrations/health",
    element: (
      <ProtectedRoute allowedRoles={["owner"]} redirectTo="/login">
        <DashboardLayout>
          <AdminIntegrationsHealthPage />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/dashboard/assistant",
    element: (
      <ProtectedRoute allowedRoles={["owner", "manager", "staff"]} redirectTo="/login">
        <DashboardLayout>
          <AIAssistantPage />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/admin/ai-operations",
    element: (
      <ProtectedRoute allowedRoles={["owner"]} redirectTo="/login">
        <DashboardLayout>
          <AdminAIOperationsPage />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/admin/privacy",
    element: (
      <ProtectedRoute allowedRoles={["owner", "manager"]} redirectTo="/login">
        <DashboardLayout>
          <PrivacyDashboardPage />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/admin/privacy/data-map",
    element: (
      <ProtectedRoute allowedRoles={["owner", "manager"]} redirectTo="/login">
        <DashboardLayout>
          <PrivacyDataMapPage />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/admin/privacy/requests",
    element: (
      <ProtectedRoute allowedRoles={["owner", "manager"]} redirectTo="/login">
        <DashboardLayout>
          <PrivacyRequestsPage />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/admin/privacy/requests/:id",
    element: (
      <ProtectedRoute allowedRoles={["owner", "manager"]} redirectTo="/login">
        <DashboardLayout>
          <PrivacyRequestDetailPage />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/admin/privacy/retention",
    element: (
      <ProtectedRoute allowedRoles={["owner", "manager"]} redirectTo="/login">
        <DashboardLayout>
          <PrivacyRetentionPage />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/admin/privacy/consent",
    element: (
      <ProtectedRoute allowedRoles={["owner", "manager"]} redirectTo="/login">
        <DashboardLayout>
          <PrivacyConsentPage />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/admin/privacy/incidents",
    element: (
      <ProtectedRoute allowedRoles={["owner", "manager"]} redirectTo="/login">
        <DashboardLayout>
          <PrivacyIncidentsPage />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/admin/privacy/incidents/:id",
    element: (
      <ProtectedRoute allowedRoles={["owner", "manager"]} redirectTo="/login">
        <DashboardLayout>
          <PrivacyIncidentDetailPage />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/dashboard/settings/developers/api-keys",
    element: (
      <ProtectedRoute allowedRoles={["owner"]} redirectTo="/login">
        <DashboardLayout>
          <ApiKeysPage />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/dashboard/settings/developers/webhooks",
    element: (
      <ProtectedRoute allowedRoles={["owner"]} redirectTo="/login">
        <DashboardLayout>
          <WebhooksPage />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/dashboard/settings/developers/webhook-logs",
    element: (
      <ProtectedRoute allowedRoles={["owner", "manager"]} redirectTo="/login">
        <DashboardLayout>
          <WebhookLogsPage />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/dashboard/settings/integrations/n8n",
    element: (
      <ProtectedRoute allowedRoles={["owner", "manager", "staff"]} redirectTo="/login">
        <DashboardLayout>
          <N8NGuidePage />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/dashboard/safety",
    element: (
      <ProtectedRoute allowedRoles={["owner", "manager", "staff"]} redirectTo="/login">
        <DashboardLayout>
          <SafetyDashboardPage />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/dashboard/safety/risk-assessments",
    element: (
      <ProtectedRoute allowedRoles={["owner", "manager", "staff"]} redirectTo="/login">
        <DashboardLayout>
          <RiskAssessmentsPage />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/dashboard/safety/risk-assessments/:assessmentId",
    element: (
      <ProtectedRoute allowedRoles={["owner", "manager", "staff"]} redirectTo="/login">
        <DashboardLayout>
          <RiskAssessmentDetailPage />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/dashboard/safety/coshh",
    element: (
      <ProtectedRoute allowedRoles={["owner", "manager", "staff"]} redirectTo="/login">
        <DashboardLayout>
          <COSHHRegisterPage />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/dashboard/safety/coshh/:substanceId",
    element: (
      <ProtectedRoute allowedRoles={["owner", "manager", "staff"]} redirectTo="/login">
        <DashboardLayout>
          <COSHHDetailPage />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/dashboard/safety/equipment",
    element: (
      <ProtectedRoute allowedRoles={["owner", "manager", "staff"]} redirectTo="/login">
        <DashboardLayout>
          <EquipmentRegisterPage />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/dashboard/safety/equipment/:equipmentId",
    element: (
      <ProtectedRoute allowedRoles={["owner", "manager", "staff"]} redirectTo="/login">
        <DashboardLayout>
          <EquipmentDetailPage />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/dashboard/safety/inspections",
    element: (
      <ProtectedRoute allowedRoles={["owner", "manager", "staff"]} redirectTo="/login">
        <DashboardLayout>
          <SafetyInspectionsPage />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/dashboard/safety/incidents",
    element: (
      <ProtectedRoute allowedRoles={["owner", "manager", "staff"]} redirectTo="/login">
        <DashboardLayout>
          <SafetyIncidentsPage />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/dashboard/safety/incidents/:incidentId",
    element: (
      <ProtectedRoute allowedRoles={["owner", "manager", "staff"]} redirectTo="/login">
        <DashboardLayout>
          <SafetyIncidentDetailPage />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/dashboard/safety/actions",
    element: (
      <ProtectedRoute allowedRoles={["owner", "manager", "staff"]} redirectTo="/login">
        <DashboardLayout>
          <SafetyActionsPage />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/dashboard/safety/training",
    element: (
      <ProtectedRoute allowedRoles={["owner", "manager", "staff"]} redirectTo="/login">
        <DashboardLayout>
          <SafetyTrainingPage />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/dashboard/safety/emergency",
    element: (
      <ProtectedRoute allowedRoles={["owner", "manager", "staff"]} redirectTo="/login">
        <DashboardLayout>
          <EmergencyInfoPage />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/dashboard/safety/documents",
    element: (
      <ProtectedRoute allowedRoles={["owner", "manager", "staff"]} redirectTo="/login">
        <DashboardLayout>
          <SafetyDocumentsPage />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/dashboard/settings/safety",
    element: (
      <ProtectedRoute allowedRoles={["owner"]} redirectTo="/login">
        <DashboardLayout>
          <SafetySettingsPage />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/admin/operations",
    element: (
      <ProtectedRoute allowedRoles={["owner"]} redirectTo="/login">
        <DashboardLayout>
          <OperationsDashboardPage />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/admin/operations/health",
    element: (
      <ProtectedRoute allowedRoles={["owner"]} redirectTo="/login">
        <DashboardLayout>
          <OperationsHealthPage />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/admin/operations/incidents",
    element: (
      <ProtectedRoute allowedRoles={["owner"]} redirectTo="/login">
        <DashboardLayout>
          <OperationsIncidentsPage />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/admin/operations/incidents/:id",
    element: (
      <ProtectedRoute allowedRoles={["owner"]} redirectTo="/login">
        <DashboardLayout>
          <OperationsIncidentDetailPage />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/admin/operations/backups",
    element: (
      <ProtectedRoute allowedRoles={["owner"]} redirectTo="/login">
        <DashboardLayout>
          <OperationsBackupsPage />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/admin/operations/jobs",
    element: (
      <ProtectedRoute allowedRoles={["owner"]} redirectTo="/login">
        <DashboardLayout>
          <OperationsJobsPage />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/admin/operations/maintenance",
    element: (
      <ProtectedRoute allowedRoles={["owner"]} redirectTo="/login">
        <DashboardLayout>
          <OperationsMaintenancePage />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/admin/operations/runbooks",
    element: (
      <ProtectedRoute allowedRoles={["owner"]} redirectTo="/login">
        <DashboardLayout>
          <OperationsRunbooksPage />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/admin/operations/providers",
    element: (
      <ProtectedRoute allowedRoles={["owner"]} redirectTo="/login">
        <DashboardLayout>
          <OperationsProvidersPage />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/admin/operations/monitoring",
    element: (
      <ProtectedRoute allowedRoles={["owner"]} redirectTo="/login">
        <DashboardLayout>
          <OperationsMonitoringPage />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/status",
    element: <LazyPage loader={() => import("../pages/status/page")} />,
  },
  {
    path: "/admin/release",
    element: (
      <ProtectedRoute allowedRoles={["owner"]} redirectTo="/login">
        <DashboardLayout>
          <ReleaseDashboardPage />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/admin/release/test-cases",
    element: (
      <ProtectedRoute allowedRoles={["owner"]} redirectTo="/login">
        <DashboardLayout>
          <ReleaseTestCasesPage />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/admin/release/test-runs",
    element: (
      <ProtectedRoute allowedRoles={["owner"]} redirectTo="/login">
        <DashboardLayout>
          <ReleaseTestRunsPage />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/admin/release/test-runs/:id",
    element: (
      <ProtectedRoute allowedRoles={["owner"]} redirectTo="/login">
        <DashboardLayout>
          <ReleaseTestRunDetailPage />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/admin/release/issues",
    element: (
      <ProtectedRoute allowedRoles={["owner"]} redirectTo="/login">
        <DashboardLayout>
          <ReleaseIssuesPage />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/admin/release/issues/:id",
    element: (
      <ProtectedRoute allowedRoles={["owner"]} redirectTo="/login">
        <DashboardLayout>
          <ReleaseIssueDetailPage />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/admin/release/security",
    element: (
      <ProtectedRoute allowedRoles={["owner"]} redirectTo="/login">
        <DashboardLayout>
          <ReleaseSecurityPage />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/admin/release/integrations",
    element: (
      <ProtectedRoute allowedRoles={["owner"]} redirectTo="/login">
        <DashboardLayout>
          <ReleaseIntegrationsPage />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/admin/release/checklist",
    element: (
      <ProtectedRoute allowedRoles={["owner"]} redirectTo="/login">
        <DashboardLayout>
          <ReleaseChecklistPage />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/admin/release/decision",
    element: (
      <ProtectedRoute allowedRoles={["owner"]} redirectTo="/login">
        <DashboardLayout>
          <ReleaseDecisionPage />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/admin/release/recovery",
    element: (
      <ProtectedRoute allowedRoles={["owner"]} redirectTo="/login">
        <DashboardLayout>
          <RecoveryControlCentrePage />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/admin/release/launch",
    element: (
      <ProtectedRoute allowedRoles={["owner"]} redirectTo="/login">
        <DashboardLayout>
          <LaunchControlCentrePage />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/admin/founding",
    element: (
      <ProtectedRoute allowedRoles={["owner"]} redirectTo="/login">
        <DashboardLayout>
          <FoundingApplicationsBoard />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/admin/founding/:applicationId",
    element: (
      <ProtectedRoute allowedRoles={["owner"]} redirectTo="/login">
        <DashboardLayout>
          <FoundingApplicationDetail />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/admin/data-imports",
    element: (
      <ProtectedRoute allowedRoles={["owner"]} redirectTo="/login">
        <DashboardLayout>
          <AdminDataImportsPage />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/dashboard/settings/data-import",
    element: (
      <ProtectedRoute allowedRoles={["owner", "manager"]} redirectTo="/login">
        <DashboardLayout>
          <DataImportCentre />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/dashboard/settings/data-import/:batchId",
    element: (
      <ProtectedRoute allowedRoles={["owner", "manager"]} redirectTo="/login">
        <DashboardLayout>
          <DataImportBatchDetail />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/dashboard/help",
    element: (
      <ProtectedRoute allowedRoles={["owner", "manager", "staff"]} redirectTo="/login">
        <DashboardLayout>
          <HelpCentre />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/dashboard/help/:slug",
    element: (
      <ProtectedRoute allowedRoles={["owner", "manager", "staff"]} redirectTo="/login">
        <DashboardLayout>
          <HelpArticlePage />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/dashboard/feedback",
    element: (
      <ProtectedRoute allowedRoles={["owner", "manager", "staff"]} redirectTo="/login">
        <DashboardLayout>
          <FeedbackCentre />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/dashboard/feedback/features",
    element: (
      <ProtectedRoute allowedRoles={["owner", "manager", "staff"]} redirectTo="/login">
        <DashboardLayout>
          <FeatureRequestBoard />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/dashboard/feedback/:id",
    element: (
      <ProtectedRoute allowedRoles={["owner", "manager", "staff"]} redirectTo="/login">
        <DashboardLayout>
          <FeedbackDetailPage />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/admin/feedback",
    element: (
      <ProtectedRoute allowedRoles={["owner"]} redirectTo="/login">
        <DashboardLayout>
          <AdminFeedbackPage />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/admin/feedback/:id",
    element: (
      <ProtectedRoute allowedRoles={["owner"]} redirectTo="/login">
        <DashboardLayout>
          <AdminFeedbackDetailPage />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/dashboard/support",
    element: (
      <ProtectedRoute allowedRoles={["owner", "manager", "staff"]} redirectTo="/login">
        <DashboardLayout>
          <SupportCentre />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/dashboard/support/:ticketId",
    element: (
      <ProtectedRoute allowedRoles={["owner", "manager", "staff"]} redirectTo="/login">
        <DashboardLayout>
          <SupportTicketDetail />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/admin/support",
    element: (
      <ProtectedRoute allowedRoles={["owner"]} redirectTo="/login">
        <DashboardLayout>
          <AdminSupportQueue />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/admin/support/:ticketId",
    element: (
      <ProtectedRoute allowedRoles={["owner"]} redirectTo="/login">
        <DashboardLayout>
          <AdminSupportTicketDetail />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/admin/founding/success",
    element: (
      <ProtectedRoute allowedRoles={["owner"]} redirectTo="/login">
        <DashboardLayout>
          <AdminFoundingSuccess />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/admin/founding/success/garage/:garageId",
    element: (
      <ProtectedRoute allowedRoles={["owner"]} redirectTo="/login">
        <DashboardLayout>
          <GarageSuccessWorkspace />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/admin/founding/success/:garageId",
    element: (
      <ProtectedRoute allowedRoles={["owner"]} redirectTo="/login">
        <DashboardLayout>
          <AdminGarageSuccessDetail />
        </DashboardLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/demos/lethub-lettings-tour",
    element: <LetHubDemo />,
  },
  {
    path: "*",
    element: <NotFound />,
  },
];

export default routes;