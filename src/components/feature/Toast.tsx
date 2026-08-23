import { useState, useEffect, useCallback, createContext, useContext, ReactNode } from 'react';

type ToastType = 'success' | 'error' | 'info' | 'warning';

interface Toast {
  id: string;
  type: ToastType;
  message: string;
  duration?: number;
}

interface ToastContextType {
  addToast: (type: ToastType, message: string, duration?: number) => void;
}

const ToastContext = createContext<ToastContextType | null>(null);

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within ToastProvider');
  return ctx;
}

const typeStyles: Record<ToastType, { bg: string; icon: string; iconColor: string }> = {
  success: {
    bg: 'bg-primary-600',
    icon: 'ri-check-line',
    iconColor: 'text-background-50',
  },
  error: {
    bg: 'bg-accent-600',
    icon: 'ri-close-circle-line',
    iconColor: 'text-background-50',
  },
  info: {
    bg: 'bg-primary-600',
    icon: 'ri-information-line',
    iconColor: 'text-background-50',
  },
  warning: {
    bg: 'bg-secondary-600',
    icon: 'ri-error-warning-line',
    iconColor: 'text-background-50',
  },
};

function ToastItem({ toast, onRemove }: { toast: Toast; onRemove: (id: string) => void }) {
  const [exiting, setExiting] = useState(false);
  const styles = typeStyles[toast.type];

  useEffect(() => {
    const timer = setTimeout(() => setExiting(true), toast.duration || 4000);
    return () => clearTimeout(timer);
  }, [toast.duration]);

  useEffect(() => {
    if (exiting) {
      const timer = setTimeout(() => onRemove(toast.id), 300);
      return () => clearTimeout(timer);
    }
  }, [exiting, onRemove, toast.id]);

  return (
    <div
      className={`flex items-center gap-3 px-4 py-3 rounded-lg shadow-lg backdrop-blur-sm min-w-[300px] max-w-[420px] ${styles.bg} ${
        exiting ? 'opacity-0 translate-x-4' : 'opacity-100 translate-x-0'
      } transition-all duration-300`}
      role="status"
      aria-live="polite"
    >
      <span className={`${styles.iconColor} flex-shrink-0`}>
        <i className={`${styles.icon} text-lg`} aria-hidden="true"></i>
      </span>
      <p className="text-sm font-medium text-background-50 flex-1">{toast.message}</p>
      <button
        type="button"
        onClick={() => setExiting(true)}
        className="text-background-50/70 hover:text-background-50 flex-shrink-0 transition-colors"
        aria-label="Dismiss"
      >
        <i className="ri-close-line text-base"></i>
      </button>
    </div>
  );
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const addToast = useCallback((type: ToastType, message: string, duration?: number) => {
    const id = Math.random().toString(36).slice(2, 11);
    setToasts((prev) => [...prev, { id, type, message, duration }]);
  }, []);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  return (
    <ToastContext.Provider value={{ addToast }}>
      {children}
      <div
        className="fixed bottom-6 right-6 z-[100] flex flex-col-reverse gap-2 pointer-events-none"
        aria-label="Notifications"
      >
        {toasts.map((t) => (
          <div key={t.id} className="pointer-events-auto">
            <ToastItem toast={t} onRemove={removeToast} />
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}