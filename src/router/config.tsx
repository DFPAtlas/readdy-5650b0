import type { RouteObject } from "react-router-dom";
import NotFound from "../pages/NotFound";
import Home from "../pages/home/page";
import AiReceptionist from "../pages/ai-receptionist/page";
import GarageManagement from "../pages/garage-management/page";
import Workshop from "../pages/workshop/page";
import PartsStock from "../pages/parts-stock/page";
import CustomerPortal from "../pages/customer-portal/page";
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
    element: <CustomerPortal />,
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
    path: "*",
    element: <NotFound />,
  },
];

export default routes;