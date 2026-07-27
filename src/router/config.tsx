import type { RouteObject } from "react-router-dom";
import NotFound from "../pages/NotFound";
import Home from "../pages/home/page";
import AiReceptionist from "../pages/ai-receptionist/page";
import GarageManagement from "../pages/garage-management/page";
import Workshop from "../pages/workshop/page";
import PartsStock from "../pages/parts-stock/page";
import CustomerPortalMarketing from "../pages/customer-portal/page";
import Payments from "../pages/payments/page";
import Pricing from "../pages/pricing/page";
import Demo from "../pages/demo/page";
import Login from "../pages/login/page";
import Signup from "../pages/signup/page";
import CustomerLogin from "../pages/customer-login/page";
import StaffLogin from "../pages/staff-login/page";
import Privacy from "../pages/privacy/page";
import Terms from "../pages/terms/page";
import Cookies from "../pages/cookies/page";
import Support from "../pages/support/page";
import About from "../pages/about/page";

import ProtectedRoute from "./ProtectedRoute";
import DashboardLayout from "../layouts/DashboardLayout";
import DashboardOverview from "../pages/dashboard/page";
import CustomersPage from "../pages/dashboard/customers/page";
import VehiclesPage from "../pages/dashboard/vehicles/page";
import JobsPage from "../pages/dashboard/jobs/page";
import StaffPage from "../pages/dashboard/staff/page";
import SettingsPage from "../pages/dashboard/settings/page";
import CustomerPortal from "../pages/portal/page";

const routes: RouteObject[] = [
  {
    path: "/",
    element: <Home />,
  },
  {
    path: "/about",
    element: <About />,
  },
  {
    path: "/ai-receptionist",
    element: <AiReceptionist />,
  },
  {
    path: "/garage-management",
    element: <GarageManagement />,
  },
  {
    path: "/workshop",
    element: <Workshop />,
  },
  {
    path: "/parts-stock",
    element: <PartsStock />,
  },
  {
    path: "/customer-portal",
    element: <CustomerPortalMarketing />,
  },
  {
    path: "/payments",
    element: <Payments />,
  },
  {
    path: "/pricing",
    element: <Pricing />,
  },
  {
    path: "/demo",
    element: <Demo />,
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
    path: "/customer-login",
    element: <CustomerLogin />,
  },
  {
    path: "/staff-login",
    element: <StaffLogin />,
  },
  {
    path: "/privacy",
    element: <Privacy />,
  },
  {
    path: "/terms",
    element: <Terms />,
  },
  {
    path: "/cookies",
    element: <Cookies />,
  },
  {
    path: "/support",
    element: <Support />,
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
    path: "/portal",
    element: (
      <ProtectedRoute allowedRoles={["customer"]} redirectTo="/customer-login">
        <CustomerPortal />
      </ProtectedRoute>
    ),
  },
  {
    path: "*",
    element: <NotFound />,
  },
];

export default routes;