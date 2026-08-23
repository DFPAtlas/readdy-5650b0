import { ReactNode, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import FeedbackWidget from '@/components/feature/FeedbackWidget';
import BranchSwitcher from '@/components/feature/BranchSwitcher';
import type { Role } from '@/types';

interface NavItem {
  to: string;
  label: string;
  icon: string;
  roles: Role[];
}

const NAV_ITEMS: NavItem[] = [
  { to: '/network', label: 'Network', icon: 'ri-building-2-line', roles: ['owner', 'manager', 'staff'] },
  { to: '/dashboard', label: 'Overview', icon: 'ri-dashboard-line', roles: ['owner', 'manager', 'staff'] },
  { to: '/dashboard/analytics', label: 'Analytics', icon: 'ri-bar-chart-2-line', roles: ['owner', 'manager', 'staff'] },
  { to: '/dashboard/assistant', label: 'AI Assistant', icon: 'ri-robot-2-line', roles: ['owner', 'manager', 'staff'] },
  { to: '/dashboard/workshop', label: 'Workshop', icon: 'ri-tools-line', roles: ['owner', 'manager', 'staff'] },
  { to: '/dashboard/jobs', label: 'Jobs', icon: 'ri-file-list-3-line', roles: ['owner', 'manager', 'staff'] },
  { to: '/tech', label: 'Technician', icon: 'ri-tools-line', roles: ['owner', 'manager', 'staff'] },
  { to: '/dashboard/quotes', label: 'Quotes', icon: 'ri-file-text-line', roles: ['owner', 'manager', 'staff'] },
  { to: '/dashboard/parts', label: 'Parts & Stock', icon: 'ri-shopping-cart-line', roles: ['owner', 'manager', 'staff'] },
  { to: '/dashboard/vehicles', label: 'Vehicles', icon: 'ri-car-line', roles: ['owner', 'manager', 'staff'] },
  { to: '/dashboard/customers', label: 'Customers', icon: 'ri-team-line', roles: ['owner', 'manager', 'staff'] },
  { to: '/dashboard/team', label: 'Team', icon: 'ri-group-line', roles: ['owner', 'manager', 'staff'] },
  { to: '/dashboard/inspections/templates', label: 'Inspections', icon: 'ri-clipboard-line', roles: ['owner', 'manager'] },
  { to: '/dashboard/safety', label: 'Safety', icon: 'ri-shield-check-line', roles: ['owner', 'manager', 'staff'] },
  { to: '/dashboard/invoices', label: 'Invoices', icon: 'ri-bill-line', roles: ['owner', 'manager', 'staff'] },
  { to: '/dashboard/payments', label: 'Payments', icon: 'ri-bank-card-line', roles: ['owner', 'manager'] },
  { to: '/dashboard/reminders', label: 'Reminders', icon: 'ri-notification-3-line', roles: ['owner', 'manager', 'staff'] },
  { to: '/dashboard/communications', label: 'Communications', icon: 'ri-message-2-line', roles: ['owner', 'manager', 'staff'] },
  { to: '/dashboard/receptionist', label: 'Receptionist', icon: 'ri-robot-2-line', roles: ['owner', 'manager', 'staff'] },
  { to: '/dashboard/fleets', label: 'Fleets', icon: 'ri-building-4-line', roles: ['owner', 'manager', 'staff'] },
  { to: '/dashboard/profitability', label: 'Profitability', icon: 'ri-line-chart-line', roles: ['owner', 'manager'] },
  { to: '/dashboard/reports', label: 'Reports', icon: 'ri-file-chart-line', roles: ['owner', 'manager', 'staff'] },
  { to: '/dashboard/help', label: 'Help', icon: 'ri-question-line', roles: ['owner', 'manager', 'staff'] },
  { to: '/dashboard/support', label: 'Support', icon: 'ri-lifebuoy-line', roles: ['owner', 'manager', 'staff'] },
  { to: '/dashboard/feedback', label: 'Feedback', icon: 'ri-feedback-line', roles: ['owner', 'manager', 'staff'] },
  { to: '/dashboard/staff', label: 'Staff', icon: 'ri-user-settings-line', roles: ['owner', 'manager'] },
  { to: '/dashboard/settings/billing', label: 'Billing', icon: 'ri-bank-card-2-line', roles: ['owner'] },
  { to: '/dashboard/settings/integrations', label: 'Integrations', icon: 'ri-plug-line', roles: ['owner', 'manager', 'accountant'] },
  { to: '/dashboard/settings', label: 'Settings', icon: 'ri-settings-3-line', roles: ['owner'] },
  { to: '/admin/operations', label: 'Operations', icon: 'ri-server-line', roles: ['owner'] },
  { to: '/admin/release', label: 'Release Readiness', icon: 'ri-rocket-2-line', roles: ['owner'] },
  { to: '/admin/support', label: 'Support Queue', icon: 'ri-headphone-line', roles: ['owner'] },
  { to: '/admin/privacy', label: 'Privacy & Data', icon: 'ri-shield-user-line', roles: ['owner', 'manager'] },
];

export default function DashboardLayout({ children }: { children: ReactNode }) {
  const { user, signOut } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  if (!user) return null;

  const visibleItems = NAV_ITEMS.filter((item) => item.roles.includes(user.role));

  function handleSignOut() {
    signOut();
    navigate('/login');
  }

  const sidebarContent = (
    <>
      <div className="h-16 flex items-center px-5 border-b border-background-200">
        <Link to="/dashboard" className="text-lg font-bold text-foreground-950 font-heading">
          GarageFlow
        </Link>
      </div>
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto" aria-label="Dashboard navigation">
        {visibleItems.map((item) => {
          const active = location.pathname === item.to || (item.to !== '/dashboard' && location.pathname.startsWith(item.to));
          return (
            <Link
              key={item.to}
              to={item.to}
              onClick={() => setMobileNavOpen(false)}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-colors ${
                active
                  ? 'bg-primary-50 text-primary-700'
                  : 'text-foreground-600 hover:bg-background-100 hover:text-foreground-900'
              }`}
            >
              <i className={`${item.icon} text-lg`} aria-hidden="true"></i>
              {item.label}
            </Link>
          );
        })}
      </nav>
      <div className="p-3 border-t border-background-200">
        <div className="px-3 py-2 mb-1">
          <p className="text-sm font-medium text-foreground-800 truncate">{user.name}</p>
          <p className="text-xs text-foreground-500 capitalize">{user.role}</p>
        </div>
        <button
          onClick={handleSignOut}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium text-foreground-600 hover:bg-background-100 hover:text-foreground-900 transition-colors"
        >
          <i className="ri-logout-box-line text-lg" aria-hidden="true"></i>
          Sign out
        </button>
      </div>
    </>
  );

  return (
    <div className="min-h-screen flex bg-background-50">
      {/* Desktop sidebar */}
      <aside className="hidden md:flex md:flex-col w-64 border-r border-background-200 bg-background-50 fixed inset-y-0">
        {sidebarContent}
      </aside>

      {/* Mobile sidebar */}
      {mobileNavOpen && (
        <div className="md:hidden fixed inset-0 z-40 flex">
          <div className="absolute inset-0 bg-black/40" onClick={() => setMobileNavOpen(false)} aria-hidden="true" />
          <aside className="relative flex flex-col w-64 bg-background-50 h-full">{sidebarContent}</aside>
        </div>
      )}

      <div className="flex-1 md:ml-64 flex flex-col min-w-0">
        <header className="h-16 flex items-center justify-between px-4 md:px-6 border-b border-background-200">
          <div className="flex items-center gap-3">
            <span className="text-lg font-bold text-foreground-950 font-heading md:hidden">GarageFlow</span>
            <BranchSwitcher />
          </div>
          <button
            onClick={() => setMobileNavOpen(true)}
            className="md:hidden w-9 h-9 flex items-center justify-center rounded-md hover:bg-background-100"
            aria-label="Open navigation"
          >
            <i className="ri-menu-line text-xl text-foreground-700" aria-hidden="true"></i>
          </button>
        </header>
        <main className="flex-1 p-4 md:p-6 lg:p-8 max-w-[1440px] w-full mx-auto">{children}</main>
      </div>
      <FeedbackWidget />
    </div>
  );
}