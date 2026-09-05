import { Link } from 'react-router-dom';
import { useConsent } from '@/hooks/useConsent';

interface FooterLink {
  label: string;
  href: string;
}

interface FooterSection {
  title: string;
  links: FooterLink[];
}

const productLinks: FooterLink[] = [
  { label: 'AI Receptionist', href: '/ai-receptionist' },
  { label: 'Workshop', href: '/workshop' },
  { label: 'Garage Management', href: '/garage-management' },
  { label: 'Parts & Stock', href: '/parts-stock' },
  { label: 'Customer Portal', href: '/customer-portal' },
  { label: 'Payments', href: '/payments' },
  { label: 'Integrations', href: '/integrations' },
  { label: 'Pricing', href: '/pricing' },
];

const resourceLinks: FooterLink[] = [
  { label: 'Documentation', href: '/support' },
  { label: 'Incident Status', href: '/status' },
  { label: 'Book a Demo', href: '/demo' },
  { label: 'Security', href: '/security' },
  { label: 'Founding Programme', href: '/founding-application' },
];

const companyLinks: FooterLink[] = [
  { label: 'About', href: '/about' },
  { label: 'Support', href: '/support' },
  { label: 'Privacy', href: '/privacy' },
  { label: 'Terms', href: '/terms' },
  { label: 'Cookies', href: '/cookies' },
];

const accountLinks: FooterLink[] = [
  { label: 'Garage Login', href: '/login' },
  { label: 'Customer Login', href: '/customer-login' },
  { label: 'Staff Login', href: '/staff-login' },
];

function FooterColumn({ title, links }: FooterSection) {
  return (
    <div>
      <h4 className="text-sm font-semibold text-foreground-900 mb-4 font-heading tracking-tight">
        {title}
      </h4>
      <ul className="space-y-3">
        {links.map((link) => (
          <li key={link.label}>
            <Link
              to={link.href}
              className="text-sm text-foreground-500 hover:text-foreground-100 transition-colors"
            >
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function Footer() {
  const { openPreferences } = useConsent();

  return (
    <footer className="bg-background-100/60 border-t border-background-200">
      <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8 py-14 md:py-20">
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-10 lg:gap-12">
          {/* Brand + legal identity */}
          <div className="col-span-2 lg:col-span-2">
            <Link to="/" className="flex items-center gap-2.5 mb-5" aria-label="GarageFlow Home">
              <div className="w-9 h-9 flex items-center justify-center bg-primary-500 rounded-lg">
                <i className="ri-tools-fill text-white text-lg"></i>
              </div>
              <span className="font-heading text-xl font-bold text-foreground-950">
                GarageFlow
              </span>
            </Link>
            <p className="text-sm text-foreground-500 leading-relaxed mb-6 max-w-xs">
              The AI operating system for independent garages. Answer calls, run the workshop,
              order parts and take payments — from one practical platform.
            </p>
            <p className="text-xs text-foreground-600">
              GarageFlow &middot; United Kingdom
            </p>
            <p className="text-xs text-foreground-600 mt-1">
              &copy; {new Date().getFullYear()} GarageFlow. All rights reserved.
            </p>
          </div>

          <FooterColumn title="Product" links={productLinks} />
          <FooterColumn title="Resources" links={resourceLinks} />

          {/* Company + system status */}
          <div>
            <h4 className="text-sm font-semibold text-foreground-900 mb-4 font-heading tracking-tight">
              Company
            </h4>
            <ul className="space-y-3 mb-6">
              {companyLinks.map((link) => (
                <li key={link.label}>
                  <Link
                    to={link.href}
                    className="text-sm text-foreground-500 hover:text-foreground-100 transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>

            <Link
              to="/status"
              className="flex items-center gap-2.5 rounded-lg border border-background-200 bg-background-100 px-3.5 py-2.5 hover:border-background-300 transition-colors"
            >
              <span className="relative flex h-2.5 w-2.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent-500 opacity-60"></span>
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-accent-500"></span>
              </span>
              <span className="text-xs font-medium text-foreground-300">
                All Edge Functions Operational
              </span>
            </Link>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-background-200 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={openPreferences}
              className="text-sm text-foreground-500 hover:text-foreground-300 transition-colors cursor-pointer"
            >
              Cookie Settings
            </button>
            <Link
              to="/privacy"
              className="text-sm text-foreground-500 hover:text-foreground-300 transition-colors"
            >
              Privacy
            </Link>
            <Link
              to="/terms"
              className="text-sm text-foreground-500 hover:text-foreground-300 transition-colors"
            >
              Terms
            </Link>
          </div>
          <div className="flex items-center gap-5">
            {accountLinks.map((link) => (
              <Link
                key={link.label}
                to={link.href}
                className="text-xs text-foreground-600 hover:text-foreground-300 transition-colors"
              >
                {link.label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}