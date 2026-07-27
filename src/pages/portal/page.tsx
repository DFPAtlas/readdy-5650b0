import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import EmptyState from '@/components/feature/EmptyState';

export default function CustomerPortal() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  function handleSignOut() {
    signOut();
    navigate('/customer-login');
  }

  return (
    <div className="min-h-screen bg-background-50">
      <header className="h-16 flex items-center justify-between px-4 md:px-8 border-b border-background-200">
        <span className="text-lg font-bold text-foreground-950 font-heading">GarageFlow</span>
        <button
          onClick={handleSignOut}
          className="text-sm font-medium text-foreground-600 hover:text-foreground-900"
        >
          Sign out
        </button>
      </header>

      <main className="max-w-3xl mx-auto px-4 md:px-6 py-12">
        <h1 className="text-2xl font-bold text-foreground-950 font-heading">
          Welcome{user ? `, ${user.name}` : ''}
        </h1>
        <p className="mt-1 text-sm text-foreground-500">Your vehicles and service history will appear here.</p>

        <div className="mt-8">
          <EmptyState
            icon="ri-car-line"
            title="No vehicles linked yet"
            description="Once your garage adds your vehicle to a job, its service history, estimates, and approvals will show up here — this is where Phase 4c (digital VHC + customer sign-off) connects in."
          />
        </div>
      </main>
    </div>
  );
}
