import { useAuth } from '@/contexts/AuthContext';
import Alert from '@/components/feature/Alert';

export default function SettingsPage() {
  const { user } = useAuth();

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-foreground-950 font-heading">Settings</h1>
        <p className="mt-1 text-sm text-foreground-500">Garage details and configuration.</p>
      </div>

      <Alert variant="info">
        Signed in as {user?.email}. Full garage settings (address, opening hours, billing, integrations) land
        alongside the Phase 5 feature build — this is a placeholder so the route and owner-only guard exist now.
      </Alert>
    </div>
  );
}
