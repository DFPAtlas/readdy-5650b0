import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import ErrorState from '@/components/feature/ErrorState';
import { getOrganisations, getNetworkDashboard } from '@/lib/dataClient';
import type { GarageOrganisation, NetworkDashboardData } from '@/types/network';
import { formatMinorCurrency } from '@/types';

export default function NetworkDashboardPage() {
  const { user } = useAuth();
  const [organisations, setOrganisations] = useState<GarageOrganisation[]>([]);
  const [selectedOrgId, setSelectedOrgId] = useState<string>('');
  const [dashboard, setDashboard] = useState<NetworkDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const orgs = await getOrganisations();
        if (cancelled) return;
        setOrganisations(orgs);
        if (orgs.length > 0) {
          setSelectedOrgId(orgs[0].id);
          const dash = await getNetworkDashboard(orgs[0].id);
          if (!cancelled) setDashboard(dash);
        }
      } catch (e: any) {
        if (!cancelled) setError(e.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => { cancelled = true; };
  }, []);

  async function handleOrgChange(orgId: string) {
    setSelectedOrgId(orgId);
    setLoading(true);
    try {
      const dash = await getNetworkDashboard(orgId);
      setDashboard(dash);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return <div className="flex items-center justify-center h-64"><p className="text-foreground-500">Loading network...</p></div>;
  }
  if (error) return <ErrorState message={error} onRetry={() => window.location.reload()} />;

  if (organisations.length === 0) {
    return (
      <div className="max-w-4xl mx-auto">
        <h1 className="text-2xl font-bold text-foreground-950 font-heading mb-6">Network</h1>
        <div className="bg-background-50 border border-background-200 rounded-lg p-12 text-center">
          <i className="ri-building-2-line text-5xl text-foreground-400 mb-4 block"></i>
          <h2 className="text-lg font-semibold text-foreground-800 mb-2">No Network Access</h2>
          <p className="text-foreground-500 mb-6">Your account is not linked to any network organisation. Contact GarageFlow to set up Network plan access.</p>
          <Link to="/dashboard" className="inline-flex items-center gap-2 px-4 py-2 bg-primary-500 text-background-50 rounded-md text-sm font-medium hover:bg-primary-600 transition-colors whitespace-nowrap">
            <i className="ri-arrow-left-line"></i> Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  const stats = dashboard?.stats;

  return (
    <div className="max-w-6xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground-950 font-heading">Network Dashboard</h1>
          <p className="text-sm text-foreground-500 mt-1">Consolidated view across all locations</p>
        </div>
        {organisations.length > 1 && (
          <select value={selectedOrgId} onChange={(e) => handleOrgChange(e.target.value)} className="px-3 py-2 border border-background-200 rounded-md text-sm bg-background-50 text-foreground-800">
            {organisations.map((org) => <option key={org.id} value={org.id}>{org.name}</option>)}
          </select>
        )}
      </div>

      {/* Stats grid */}
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <StatCard icon="ri-building-line" label="Locations" value={String(stats.locationCount)} />
          <StatCard icon="ri-file-list-3-line" label="Open Jobs" value={String(stats.openJobs)} />
          <StatCard icon="ri-calendar-check-line" label="Bookings Today" value={String(stats.bookingsToday)} />
          <StatCard icon="ri-car-line" label="Ready for Collection" value={String(stats.vehiclesReady)} />
          <StatCard icon="ri-money-pound-circle-line" label="Net Invoiced Revenue" value={formatMinorCurrency(stats.netInvoicedRevenue)} />
          <StatCard icon="ri-bank-card-line" label="Payments Collected" value={formatMinorCurrency(stats.paymentsCollected)} />
          <StatCard icon="ri-error-warning-line" label="Outstanding Balance" value={formatMinorCurrency(stats.outstandingBalance)} />
          <StatCard icon="ri-shopping-cart-line" label="Stock Value" value={formatMinorCurrency(stats.stockValue)} />
        </div>
      )}

      {/* Quick links */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-8">
        {[
          { to: `/network/locations`, icon: 'ri-map-pin-line', label: 'Locations' },
          { to: `/network/team`, icon: 'ri-group-line', label: 'Team' },
          { to: `/network/customers`, icon: 'ri-user-search-line', label: 'Customer Search' },
          { to: `/network/vehicles`, icon: 'ri-car-line', label: 'Vehicle Search' },
          { to: `/network/diary`, icon: 'ri-calendar-2-line', label: 'Network Diary' },
          { to: `/network/stock`, icon: 'ri-store-2-line', label: 'Stock Overview' },
          { to: `/network/transfers`, icon: 'ri-exchange-line', label: 'Stock Transfers' },
          { to: `/network/reports`, icon: 'ri-file-chart-line', label: 'Reports' },
          { to: `/network/settings`, icon: 'ri-settings-3-line', label: 'Settings' },
        ].map((link) => (
          <Link key={link.to} to={link.to} className="flex items-center gap-3 p-4 bg-background-50 border border-background-200 rounded-lg hover:border-primary-300 transition-colors">
            <i className={`${link.icon} text-xl text-foreground-600`}></i>
            <span className="text-sm font-medium text-foreground-800">{link.label}</span>
          </Link>
        ))}
      </div>

      {/* Location list */}
      {dashboard?.locations && (
        <div className="bg-background-50 border border-background-200 rounded-lg p-5">
          <h2 className="text-base font-semibold text-foreground-900 mb-4">Locations</h2>
          <div className="space-y-3">
            {dashboard.locations.map((loc: any) => (
              <div key={loc.garage_id} className="flex items-center justify-between p-3 bg-background-100 rounded-md">
                <div className="flex items-center gap-3">
                  <i className="ri-store-2-line text-lg text-foreground-500"></i>
                  <div>
                    <p className="text-sm font-medium text-foreground-800">{loc.display_name || loc.garages?.name || 'Unknown'}</p>
                    {loc.garages?.name && loc.display_name && <p className="text-xs text-foreground-500">{loc.garages.name}</p>}
                  </div>
                </div>
                <Link to={`/network/locations/${loc.garage_id}`} className="text-sm text-primary-600 hover:text-primary-700 font-medium whitespace-nowrap">View</Link>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({ icon, label, value }: { icon: string; label: string; value: string }) {
  return (
    <div className="bg-background-50 border border-background-200 rounded-lg p-4">
      <div className="flex items-center gap-2 mb-2">
        <i className={`${icon} text-sm text-foreground-500`}></i>
        <span className="text-xs text-foreground-500">{label}</span>
      </div>
      <p className="text-lg font-bold text-foreground-950 font-heading">{value}</p>
    </div>
  );
}