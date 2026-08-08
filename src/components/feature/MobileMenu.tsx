import { useState, useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';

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

interface MobileMenuProps {
  open: boolean;
  onClose: () => void;
  navEntries: NavEntry[];
}

export default function MobileMenu({ open, onClose, navEntries }: MobileMenuProps) {
  const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set());
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const location = useLocation();

  useEffect(() => {
    if (open && closeRef.current) {
      closeRef.current.focus();
    }
  }, [open]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && open) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  const isLinkActive = (href: string) => {
    if (href === '/') return location.pathname === '/';
    return location.pathname.startsWith(href);
  };

  const isDropdownActive = (dropdown: NavDropdown) => {
    return dropdown.items.some((item) => location.pathname.startsWith(item.href));
  };

  const toggleSection = (label: string) => {
    setExpandedSections((prev) => {
      const next = new Set(prev);
      if (next.has(label)) {
        next.delete(label);
      } else {
        next.add(label);
      }
      return next;
    });
  };

  const handleNavClick = () => {
    onClose();
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[60] lg:hidden" role="dialog" aria-modal="true" aria-label="Mobile navigation">
      <div
        className="fixed inset-0 bg-foreground-950/40 backdrop-blur-sm transition-opacity duration-200"
        onClick={onClose}
        aria-hidden="true"
      />

      <div
        ref={panelRef}
        className="fixed top-0 left-0 right-0 bottom-0 bg-background-50 flex flex-col transition-transform duration-300 ease-out overflow-hidden"
      >
        <div className="flex items-center justify-between h-[60px] px-4 border-b border-background-200 flex-shrink-0">
          <Link to="/" className="flex items-center gap-2.5" onClick={onClose}>
            <div className="w-8 h-8 flex items-center justify-center bg-primary-500 rounded-lg flex-shrink-0">
              <i className="ri-tools-fill text-background-50 text-base"></i>
            </div>
            <span className="font-heading font-bold text-foreground-950 text-base">GarageFlow</span>
          </Link>
          <button
            ref={closeRef}
            onClick={onClose}
            className="w-10 h-10 flex items-center justify-center rounded-md text-foreground-700 hover:bg-background-100 transition-colors"
            aria-label="Close menu"
            type="button"
          >
            <i className="ri-close-line text-xl"></i>
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-4 py-4" aria-label="Mobile navigation">
          <ul className="space-y-1">
            {navEntries.map((entry) => {
              if (entry.type === 'link') {
                return (
                  <li key={entry.label}>
                    <Link
                      to={entry.href}
                      onClick={handleNavClick}
                      className={`flex items-center px-4 py-3.5 text-base font-medium rounded-lg transition-colors duration-150 ${
                        isLinkActive(entry.href)
                          ? 'text-primary-600 bg-primary-50'
                          : 'text-foreground-800 hover:text-foreground-950 hover:bg-background-100'
                      }`}
                      style={{ minHeight: '48px' }}
                    >
                      {entry.label}
                    </Link>
                  </li>
                );
              }

              const isExpanded = expandedSections.has(entry.label);
              const isActive = isDropdownActive(entry);

              return (
                <li key={entry.label}>
                  <button
                    type="button"
                    onClick={() => toggleSection(entry.label)}
                    aria-expanded={isExpanded}
                    className={`flex items-center justify-between w-full px-4 py-3.5 text-base font-medium rounded-lg transition-colors duration-150 ${
                      isActive
                        ? 'text-primary-600 bg-primary-50'
                        : 'text-foreground-800 hover:text-foreground-950 hover:bg-background-100'
                    }`}
                    style={{ minHeight: '48px' }}
                  >
                    <span>{entry.label}</span>
                    <span className="w-6 h-6 flex items-center justify-center flex-shrink-0">
                      <i
                        className={`ri-arrow-down-s-line text-lg transition-transform duration-200 ${
                          isExpanded ? 'rotate-180' : ''
                        }`}
                      ></i>
                    </span>
                  </button>

                  <div
                    className={`overflow-hidden transition-all duration-200 ${
                      isExpanded ? 'max-h-[600px] opacity-100' : 'max-h-0 opacity-0'
                    }`}
                  >
                    <ul className="px-2 pb-1 space-y-0.5">
                      {entry.items.map((item) => (
                        <li key={item.label}>
                          <Link
                            to={item.href}
                            onClick={handleNavClick}
                            className={`flex flex-col px-4 py-3 rounded-lg transition-colors duration-150 ${
                              isLinkActive(item.href)
                                ? 'bg-primary-50'
                                : 'hover:bg-background-100'
                            }`}
                            style={{ minHeight: '48px' }}
                          >
                            <span className={`text-sm font-medium ${
                              isLinkActive(item.href)
                                ? 'text-primary-600'
                                : 'text-foreground-800'
                            }`}>
                              {item.label}
                            </span>
                            <span className="text-xs text-foreground-500 mt-0.5 leading-relaxed">
                              {item.description}
                            </span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                </li>
              );
            })}
          </ul>

          <div className="mt-6 pt-6 border-t border-background-200 space-y-3">
            <Link
              to="/demo"
              onClick={handleNavClick}
              className="flex items-center justify-center w-full px-4 py-3.5 text-sm font-semibold text-background-50 bg-primary-500 hover:bg-primary-600 rounded-lg transition-colors duration-200"
              style={{ minHeight: '48px' }}
            >
              Book a Demo
            </Link>
            <Link
              to="/login"
              onClick={handleNavClick}
              className="flex items-center justify-center w-full px-4 py-3.5 text-sm font-medium text-foreground-700 border border-background-200 rounded-lg hover:bg-background-100 transition-colors duration-200"
              style={{ minHeight: '48px' }}
            >
              Sign in
            </Link>
            <Link
              to="/founding-application"
              onClick={handleNavClick}
              className="flex items-center justify-center w-full px-4 py-3.5 text-sm font-medium text-foreground-600 hover:text-foreground-800 transition-colors duration-200"
              style={{ minHeight: '48px' }}
            >
              Apply for Founding Programme
            </Link>
          </div>
        </nav>
      </div>
    </div>
  );
}