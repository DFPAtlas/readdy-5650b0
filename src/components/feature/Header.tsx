import { useState, useEffect, useCallback, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import MobileMenu from '@/components/feature/MobileMenu';

interface DropdownItem {
  label: string;
  description: string;
  href: string;
}

interface NavDropdown {
  type: 'dropdown';
  label: string;
  items: DropdownItem[];
}

interface NavLink {
  type: 'link';
  label: string;
  href: string;
}

type NavEntry = NavLink | NavDropdown;

const navEntries: NavEntry[] = [
  {
    type: 'dropdown',
    label: 'Features',
    items: [
      { label: 'AI Receptionist', description: '24/7 AI phone agent that books jobs while you work', href: '/ai-receptionist' },
      { label: 'Garage Management', description: 'Customer records, history and communication', href: '/garage-management' },
      { label: 'Workshop', description: 'Kanban board, job tracking and technician workflow', href: '/workshop' },
      { label: 'Parts & Stock', description: 'Inventory management and supplier integration', href: '/parts-stock' },
      { label: 'Customer Portal', description: 'Self-service portal for your customers', href: '/customer-portal' },
    ],
  },
  {
    type: 'dropdown',
    label: 'Solutions',
    items: [
      { label: 'Payments', description: 'Invoicing, payment links and revenue analytics', href: '/payments' },
      { label: 'Book a Demo', description: 'Schedule a personalised walkthrough of GarageFlow', href: '/demo' },
    ],
  },
  { type: 'link', label: 'Pricing', href: '/pricing' },
  {
    type: 'dropdown',
    label: 'Resources',
    items: [
      { label: 'Help & Support', description: 'Help centre and documentation', href: '/support' },
      { label: 'Founding Programme', description: 'Apply for early access and lifetime pricing', href: '/founding-application' },
    ],
  },
  { type: 'link', label: 'About', href: '/about' },
];

export default function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const location = useLocation();
  const headerRef = useRef<HTMLElement>(null);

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

  useEffect(() => {
    if (!openDropdown) return;

    const handleClickOutside = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setOpenDropdown(null);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenDropdown(null);
      }
    };

    document.addEventListener('click', handleClickOutside, true);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('click', handleClickOutside, true);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [openDropdown]);

  const isLinkActive = (href: string) => {
    if (href === '/') return location.pathname === '/';
    return location.pathname.startsWith(href);
  };

  const isDropdownActive = (dropdown: NavDropdown) => {
    return dropdown.items.some((item) => location.pathname.startsWith(item.href));
  };

  const toggleDropdown = (label: string) => {
    setOpenDropdown((prev) => (prev === label ? null : label));
  };

  const closeDropdown = () => {
    setOpenDropdown(null);
  };

  const handleDropdownKeyDown = (e: React.KeyboardEvent, dropdown: NavDropdown, itemCount: number) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      const panel = (e.currentTarget as HTMLElement).nextElementSibling;
      if (!panel) return;
      const items = panel.querySelectorAll<HTMLAnchorElement>('[role="menuitem"]');
      const currentIndex = Array.from(items).indexOf(document.activeElement as HTMLAnchorElement);
      let nextIndex: number;
      if (e.key === 'ArrowDown') {
        nextIndex = currentIndex < 0 ? 0 : Math.min(currentIndex + 1, items.length - 1);
      } else {
        nextIndex = currentIndex < 0 ? items.length - 1 : Math.max(currentIndex - 1, 0);
      }
      items[nextIndex]?.focus();
    }
    if (e.key === 'Escape') {
      closeDropdown();
      const btn = (e.currentTarget as HTMLElement);
      btn.focus();
    }
  };

  return (
    <>
      <header
        ref={headerRef}
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-200 ${
          scrolled
            ? 'bg-background-50 border-b border-background-200/80 shadow-sm'
            : 'bg-background-50'
        }`}
      >
        <div className="mx-auto flex items-center justify-between h-[76px] px-4 md:px-6 lg:px-8 max-w-[1440px]">
          <Link
            to="/"
            className="flex items-center gap-2.5 flex-shrink-0 mr-6"
            aria-label="GarageFlow Home"
          >
            <div className="w-9 h-9 flex items-center justify-center bg-primary-500 rounded-lg flex-shrink-0">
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

          <nav className="hidden lg:flex items-center gap-0.5" aria-label="Main navigation">
            {navEntries.map((entry) => {
              if (entry.type === 'link') {
                return (
                  <Link
                    key={entry.label}
                    to={entry.href}
                    className={`relative px-3.5 py-2 text-sm font-medium rounded-md transition-colors duration-200 whitespace-nowrap ${
                      isLinkActive(entry.href)
                        ? 'text-primary-600 bg-primary-50'
                        : 'text-foreground-700 hover:text-foreground-950 hover:bg-background-100'
                    }`}
                  >
                    {entry.label}
                  </Link>
                );
              }

              const isOpen = openDropdown === entry.label;
              const isActive = isDropdownActive(entry);

              return (
                <div key={entry.label} className="relative">
                  <button
                    type="button"
                    onClick={() => toggleDropdown(entry.label)}
                    onKeyDown={(e) => handleDropdownKeyDown(e, entry, entry.items.length)}
                    aria-expanded={isOpen}
                    aria-haspopup="true"
                    className={`flex items-center gap-1 px-3.5 py-2 text-sm font-medium rounded-md transition-colors duration-200 whitespace-nowrap ${
                      isActive || isOpen
                        ? 'text-primary-600 bg-primary-50'
                        : 'text-foreground-700 hover:text-foreground-950 hover:bg-background-100'
                    }`}
                  >
                    {entry.label}
                    <i
                      className={`ri-arrow-down-s-line text-base transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    ></i>
                  </button>

                  {isOpen && (
                    <div
                      className="absolute top-full left-1/2 -translate-x-1/2 mt-1 w-[520px] bg-background-50 rounded-lg border border-background-200 shadow-lg py-2 z-50"
                      role="menu"
                      aria-label={`${entry.label} navigation`}
                    >
                      <div className="grid grid-cols-1 gap-0.5 px-1.5">
                        {entry.items.map((item) => (
                          <Link
                            key={item.label}
                            to={item.href}
                            role="menuitem"
                            onClick={closeDropdown}
                            className={`flex flex-col px-3.5 py-3 rounded-md transition-colors duration-150 group ${
                              isLinkActive(item.href)
                                ? 'bg-primary-50'
                                : 'hover:bg-background-100'
                            }`}
                          >
                            <span className={`text-sm font-medium transition-colors duration-150 ${
                              isLinkActive(item.href)
                                ? 'text-primary-600'
                                : 'text-foreground-900 group-hover:text-foreground-950'
                            }`}>
                              {item.label}
                            </span>
                            <span className="text-xs text-foreground-500 mt-0.5 leading-relaxed">
                              {item.description}
                            </span>
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </nav>

          <div className="hidden lg:flex items-center gap-3 flex-shrink-0">
            <Link
              to="/login"
              className="px-4 py-2 text-sm font-medium text-foreground-700 hover:text-foreground-950 rounded-md transition-colors duration-200 whitespace-nowrap"
            >
              Sign in
            </Link>
            <Link
              to="/demo"
              className="px-5 py-2.5 text-sm font-semibold text-background-50 bg-primary-500 hover:bg-primary-600 rounded-lg transition-colors duration-200 whitespace-nowrap"
            >
              Book a Demo
            </Link>
          </div>

          <button
            className="lg:hidden w-10 h-10 flex items-center justify-center rounded-md text-foreground-700 hover:bg-background-100 transition-colors -mr-1"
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
        navEntries={navEntries}
      />
    </>
  );
}