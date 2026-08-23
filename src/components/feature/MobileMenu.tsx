import { useState, useEffect, useRef, useCallback } from 'react';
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
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const location = useLocation();

  // Save focus and move to close button on open
  useEffect(() => {
    if (open) {
      previousFocusRef.current = document.activeElement as HTMLElement;
      // Small delay to let the panel render
      const timer = setTimeout(() => {
        closeRef.current?.focus();
      }, 50);
      return () => clearTimeout(timer);
    } else if (previousFocusRef.current) {
      // Restore focus to trigger element on close
      previousFocusRef.current.focus();
      previousFocusRef.current = null;
    }
  }, [open]);

  // Close on Escape and trap focus
  useEffect(() => {
    if (!open) return;

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
        return;
      }

      // Focus trap
      if (e.key === 'Tab' && panelRef.current) {
        const focusable = panelRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])',
        );
        if (focusable.length === 0) return;

        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last?.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first?.focus();
        }
      }
    };

    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  const isLinkActive = useCallback((href: string) => {
    if (href === '/') return location.pathname === '/';
    return location.pathname.startsWith(href);
  }, [location.pathname]);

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
    // Close the drawer immediately. React Router's Link handles navigation on
    // the same click; the route change (watched in Header) also clears state.
    // No setTimeout defer — that race was what broke navigation before.
    onClose();
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[60] lg:hidden" role="dialog" aria-modal="true" aria-label="Mobile navigation">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-foreground-950/40 backdrop-blur-sm transition-opacity duration-200"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Panel */}
      <div
        ref={panelRef}
        className="fixed top-0 left-0 right-0 bottom-0 bg-background-50 flex flex-col transition-transform duration-300 ease-out overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-center justify-between h-[60px] px-4 border-b border-background-200 flex-shrink-0">
          <Link to="/" className="flex items-center gap-2.5" onClick={onClose} aria-label="GarageFlow Home">
            <img
              src="https://storage.helloreaddy.io/project_files/d587cbb7-6e2b-4048-b8d8-ff55f2077597/72b4e250-ea2c-483d-95d2-686e6eee852f_compressed_GF-Logo.webp"
              alt="GarageFlow"
              className="h-8 w-auto object-contain flex-shrink-0"
            />
          </Link>
          <button
            ref={closeRef}
            onClick={onClose}
            className="w-10 h-10 flex items-center justify-center rounded-md text-foreground-700 hover:bg-background-100 transition-colors"
            aria-label="Close menu"
            type="button"
          >
            <i className="ri-close-line text-xl" aria-hidden="true"></i>
          </button>
        </div>

        {/* Scrollable nav */}
        <nav className="flex-1 overflow-y-auto px-4 py-4" aria-label="Mobile navigation">
          <ul className="space-y-1" role="list">
            {navEntries.map((entry) => {
              if (entry.type === 'link') {
                const active = isLinkActive(entry.href);
                return (
                  <li key={entry.label}>
                    <Link
                      to={entry.href}
                      onClick={handleNavClick}
                      className={`flex items-center px-4 py-3.5 text-base font-medium rounded-lg transition-colors duration-150 ${
                        active
                          ? 'text-primary-600 bg-primary-50'
                          : 'text-foreground-800 hover:text-foreground-950 hover:bg-background-100'
                      }`}
                      style={{ minHeight: '48px' }}
                      aria-current={active ? 'page' : undefined}
                    >
                      {entry.label}
                    </Link>
                  </li>
                );
              }

              const isExpanded = expandedSections.has(entry.label);
              const isSectionActive = entry.items.some((item) => isLinkActive(item.href));

              return (
                <li key={entry.label}>
                  <button
                    type="button"
                    onClick={() => toggleSection(entry.label)}
                    aria-expanded={isExpanded}
                    className={`flex items-center justify-between w-full px-4 py-3.5 text-base font-medium rounded-lg transition-colors duration-150 ${
                      isSectionActive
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
                        aria-hidden="true"
                      ></i>
                    </span>
                  </button>

                  <div
                    className={`overflow-hidden transition-all duration-200 ${
                      isExpanded ? 'max-h-[600px] opacity-100' : 'max-h-0 opacity-0'
                    }`}
                    role="region"
                    aria-label={`${entry.label} submenu`}
                  >
                    <ul className="px-2 pb-1 space-y-0.5" role="list">
                      {entry.items.map((item) => {
                        const itemActive = isLinkActive(item.href);
                        return (
                          <li key={item.label}>
                            <Link
                              to={item.href}
                              onClick={handleNavClick}
                              className={`flex flex-col px-4 py-3 rounded-lg transition-colors duration-150 ${
                                itemActive
                                  ? 'bg-primary-50'
                                  : 'hover:bg-background-100'
                              }`}
                              style={{ minHeight: '48px' }}
                              aria-current={itemActive ? 'page' : undefined}
                            >
                              <span className={`text-sm font-medium ${
                                itemActive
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
                        );
                      })}
                    </ul>
                  </div>
                </li>
              );
            })}
          </ul>

          {/* Action buttons */}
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