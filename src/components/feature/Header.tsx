import { useState, useEffect, useCallback } from 'react';
import { Link, useLocation } from 'react-router-dom';
import MobileMenu from '@/components/feature/MobileMenu';

interface NavItem {
  label: string;
  href: string;
}

const publicNavItems: NavItem[] = [
  { label: 'Home', href: '/' },
  { label: 'AI Receptionist', href: '/ai-receptionist' },
  { label: 'Garage Management', href: '/garage-management' },
  { label: 'Workshop', href: '/workshop' },
  { label: 'Parts & Stock', href: '/parts-stock' },
  { label: 'Customer Portal', href: '/customer-portal' },
  { label: 'Payments', href: '/payments' },
  { label: 'Pricing', href: '/pricing' },
];

export default function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();

  const handleScroll = useCallback(() => {
    setScrolled(window.scrollY > 10);
  }, []);

  useEffect(() => {
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [handleScroll]);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [mobileOpen]);

  const isActive = (href: string) => {
    if (href === '/') return location.pathname === '/';
    return location.pathname.startsWith(href);
  };

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-200 ${
          scrolled
            ? 'bg-background-50 border-b border-background-200/80 shadow-sm'
            : 'bg-transparent'
        }`}
      >
        <div className="mx-auto flex items-center justify-between h-16 px-4 md:px-6 lg:px-8 max-w-[1440px]">
          <Link
            to="/"
            className="flex items-center gap-2.5 flex-shrink-0"
            aria-label="GarageFlow Home"
          >
            <div className="w-9 h-9 flex items-center justify-center bg-primary-500 rounded-lg">
              <i className="ri-tools-fill text-background-50 text-lg"></i>
            </div>
            <div className="flex flex-col">
              <span className="font-heading text-lg font-bold text-foreground-950 leading-tight tracking-tight">
                GarageFlow
              </span>
              <span className="text-[10px] text-foreground-500 leading-tight hidden sm:block">
                AI for independent garages
              </span>
            </div>
          </Link>

          <nav className="hidden lg:flex items-center gap-1" aria-label="Main navigation">
            {publicNavItems.map((item) => (
              <Link
                key={item.href}
                to={item.href}
                className={`relative px-3 py-2 text-sm font-medium rounded-md transition-colors whitespace-nowrap ${
                  isActive(item.href)
                    ? 'text-primary-600 bg-primary-50'
                    : 'text-foreground-700 hover:text-foreground-950 hover:bg-background-100'
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="hidden lg:flex items-center gap-3 flex-shrink-0">
            <Link
              to="/demo"
              className="px-4 py-2 text-sm font-medium text-foreground-700 hover:text-foreground-950 rounded-md border border-background-200 hover:border-background-300 bg-background-50 transition-colors whitespace-nowrap"
            >
              Book a Demo
            </Link>
            <Link
              to="/login"
              className="px-4 py-2 text-sm font-medium text-foreground-700 hover:text-foreground-950 rounded-md transition-colors whitespace-nowrap"
            >
              Garage Login
            </Link>
            <Link
              to="/signup"
              className="px-5 py-2 text-sm font-semibold text-background-50 bg-primary-500 hover:bg-primary-600 rounded-md transition-colors whitespace-nowrap"
            >
              Start Free Trial
            </Link>
          </div>

          <button
            className="lg:hidden w-10 h-10 flex items-center justify-center rounded-md text-foreground-700 hover:bg-background-100 transition-colors"
            onClick={() => setMobileOpen(true)}
            aria-label="Open menu"
            type="button"
          >
            <i className="ri-menu-line text-xl"></i>
          </button>
        </div>
      </header>

      <MobileMenu
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        navItems={publicNavItems}
      />
    </>
  );
}