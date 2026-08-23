import { ReactNode, useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';

interface TabItem {
  to: string;
  label: string;
  icon: string;
}

const TABS: TabItem[] = [
  { to: '/tech', label: 'Home', icon: 'ri-home-5-line' },
  { to: '/tech/jobs', label: 'Jobs', icon: 'ri-file-list-3-line' },
  { to: '/tech/history', label: 'History', icon: 'ri-time-line' },
];

export default function TechLayout({ children }: { children: ReactNode }) {
  const { user, signOut } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [online, setOnline] = useState<boolean>(navigator.onLine);

  useEffect(() => {
    const on = () => setOnline(true);
    const off = () => setOnline(false);
    window.addEventListener('online', on);
    window.addEventListener('offline', off);
    return () => {
      window.removeEventListener('online', on);
      window.removeEventListener('offline', off);
    };
  }, []);

  function handleSignOut() {
    signOut();
    navigate('/login');
  }

  return (
    <div className="min-h-screen bg-background-50 flex flex-col">
      {/* Top app bar */}
      <header className="sticky top-0 z-30 bg-background-50 border-b border-background-200">
        <div className="max-w-3xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 flex items-center justify-center rounded-lg bg-primary-500 text-background-50 shrink-0">
              <i className="ri-tools-line text-lg" aria-hidden="true"></i>
            </div>
            <div className="min-w-0">
              <p className="text-sm font-bold text-foreground-950 font-heading leading-tight truncate">Technician Workspace</p>
              <p className="text-xs text-foreground-500 leading-tight truncate">{user?.name}</p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <span
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${
                online ? 'bg-primary-100 text-primary-700' : 'bg-secondary-100 text-secondary-700'
              }`}
            >
              <span className={`w-2 h-2 rounded-full ${online ? 'bg-primary-500' : 'bg-secondary-500'}`} aria-hidden="true" />
              {online ? 'Online' : 'Offline'}
            </span>
            <button
              onClick={handleSignOut}
              className="w-10 h-10 flex items-center justify-center rounded-lg text-foreground-600 hover:bg-background-100 hover:text-foreground-900 transition-colors cursor-pointer"
              aria-label="Sign out"
            >
              <i className="ri-logout-box-r-line text-xl" aria-hidden="true"></i>
            </button>
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="flex-1 w-full">
        <div className="max-w-3xl mx-auto px-4 py-5 pb-28">{children}</div>
      </main>

      {/* Bottom tab bar */}
      <nav
        className="fixed bottom-0 inset-x-0 z-30 bg-background-50 border-t border-background-200"
        aria-label="Technician navigation"
      >
        <div className="max-w-3xl mx-auto grid grid-cols-3">
          {TABS.map((tab) => {
            const active = location.pathname === tab.to || (tab.to !== '/tech' && location.pathname.startsWith(tab.to));
            return (
              <Link
                key={tab.to}
                to={tab.to}
                className={`flex flex-col items-center gap-1 py-2.5 text-xs font-medium transition-colors cursor-pointer ${
                  active ? 'text-primary-600' : 'text-foreground-500 hover:text-foreground-800'
                }`}
              >
                <span className={`w-10 h-7 flex items-center justify-center rounded-full ${active ? 'bg-primary-100' : ''}`}>
                  <i className={`${tab.icon} text-xl`} aria-hidden="true"></i>
                </span>
                {tab.label}
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}