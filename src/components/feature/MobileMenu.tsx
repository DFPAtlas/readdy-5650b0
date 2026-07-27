import { Link } from 'react-router-dom';
import { useEffect, useRef } from 'react';

interface NavItem {
  label: string;
  href: string;
}

interface MobileMenuProps {
  open: boolean;
  onClose: () => void;
  navItems: NavItem[];
}

export default function MobileMenu({ open, onClose, navItems }: MobileMenuProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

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

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[60] lg:hidden" role="dialog" aria-modal="true" aria-label="Mobile navigation">
      <div
        className="fixed inset-0 bg-foreground-950/40 backdrop-blur-sm transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        ref={panelRef}
        className="fixed right-0 top-0 bottom-0 w-full max-w-sm bg-background-50 shadow-lg flex flex-col transition-transform duration-300 ease-out"
      >
        <div className="flex items-center justify-between h-16 px-4 border-b border-background-200">
          <Link to="/" className="flex items-center gap-2.5" onClick={onClose}>
            <div className="w-8 h-8 flex items-center justify-center bg-primary-500 rounded-lg">
              <i className="ri-tools-fill text-background-50 text-base"></i>
            </div>
            <span className="font-heading font-bold text-foreground-950">GarageFlow</span>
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

        <nav className="flex-1 overflow-y-auto px-4 py-4">
          <ul className="space-y-1">
            {navItems.map((item) => (
              <li key={item.href}>
                <Link
                  to={item.href}
                  onClick={onClose}
                  className="flex items-center px-4 py-3 text-base font-medium text-foreground-800 hover:text-foreground-950 hover:bg-background-100 rounded-lg transition-colors"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>

          <div className="mt-6 pt-6 border-t border-background-200 space-y-3">
            <Link
              to="/demo"
              onClick={onClose}
              className="flex items-center justify-center w-full px-4 py-3 text-sm font-semibold text-primary-600 border-2 border-primary-500 rounded-lg hover:bg-primary-50 transition-colors"
            >
              Book a Demo
            </Link>
            <Link
              to="/login"
              onClick={onClose}
              className="flex items-center justify-center w-full px-4 py-3 text-sm font-medium text-foreground-700 border border-background-200 rounded-lg hover:bg-background-100 transition-colors"
            >
              Garage Login
            </Link>
            <Link
              to="/signup"
              onClick={onClose}
              className="flex items-center justify-center w-full px-4 py-3 text-sm font-semibold text-background-50 bg-primary-500 hover:bg-primary-600 rounded-lg transition-colors"
            >
              Start Free Trial
            </Link>
          </div>
        </nav>
      </div>
    </div>
  );
}