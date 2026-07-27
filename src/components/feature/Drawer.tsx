import { ReactNode, useEffect, useRef } from 'react';

interface DrawerProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  children: ReactNode;
  side?: 'left' | 'right';
  width?: string;
  className?: string;
}

export default function Drawer({
  open,
  onClose,
  title,
  children,
  side = 'right',
  width = 'max-w-md',
  className = '',
}: DrawerProps) {
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (open && closeRef.current) closeRef.current.focus();
  }, [open]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && open) onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [open]);

  if (!open) return null;

  const translateClass = side === 'right' ? 'translate-x-full right-0' : '-translate-x-full left-0';
  const positionClass = side === 'right' ? 'right-0' : 'left-0';

  return (
    <div className="fixed inset-0 z-[70]" role="dialog" aria-modal="true" aria-label={title || 'Drawer'}>
      <div className="fixed inset-0 bg-foreground-950/40 backdrop-blur-sm" onClick={onClose} aria-hidden="true" />
      <div
        className={`fixed top-0 bottom-0 ${positionClass} w-full ${width} bg-background-50 shadow-lg flex flex-col transition-transform duration-300 ${
          open ? 'translate-x-0' : translateClass
        } ${className}`}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-background-200">
          {title && (
            <h3 className="font-heading text-lg font-semibold text-foreground-900">{title}</h3>
          )}
          <button
            ref={closeRef}
            onClick={onClose}
            className="ml-auto w-8 h-8 flex items-center justify-center rounded-md text-foreground-500 hover:text-foreground-800 hover:bg-background-100 transition-colors"
            aria-label="Close"
            type="button"
          >
            <i className="ri-close-line text-lg"></i>
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-5 py-4">{children}</div>
      </div>
    </div>
  );
}

export function BottomSheet({
  open,
  onClose,
  title,
  children,
  className = '',
}: {
  open: boolean;
  onClose: () => void;
  title?: string;
  children: ReactNode;
  className?: string;
}) {
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [open]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[70] md:hidden" role="dialog" aria-modal="true" aria-label={title || 'Sheet'}>
      <div className="fixed inset-0 bg-foreground-950/40 backdrop-blur-sm" onClick={onClose} aria-hidden="true" />
      <div
        className={`fixed bottom-0 left-0 right-0 bg-background-50 rounded-t-2xl shadow-lg max-h-[85vh] flex flex-col transition-transform duration-300 ${className}`}
      >
        <div className="flex items-center justify-center pt-3 pb-1">
          <div className="w-10 h-1 rounded-full bg-background-300" />
        </div>
        <div className="flex items-center justify-between px-5 py-3 border-b border-background-200">
          {title && (
            <h3 className="font-heading text-lg font-semibold text-foreground-900">{title}</h3>
          )}
          <button
            onClick={onClose}
            className="ml-auto w-8 h-8 flex items-center justify-center rounded-md text-foreground-500 hover:text-foreground-800 hover:bg-background-100 transition-colors"
            aria-label="Close"
            type="button"
          >
            <i className="ri-close-line text-lg"></i>
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-5 py-4">{children}</div>
      </div>
    </div>
  );
}