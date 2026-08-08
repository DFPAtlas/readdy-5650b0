import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import ErrorState from '@/components/feature/ErrorState';
import { getOrganisations, getNetworkReports } from '@/lib/dataClient';
import type { GarageOrganisation, NetworkReportsData } from '@/types/network';
import { formatMinorCurrency } from '@/types';

export default function NetworkStockPage() {
  const [organisations, setOrganisations] = useState<GarageOrganisation[]>([]);
  const [selectedOrgId, setSelectedOrgId] = useState('');
  const [reports, setReports] = useState<NetworkReportsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function load() {
      try {
        const orgs = await getOrganisations();
        setOrganisations(orgs);
        if (orgs.length > 0) {
          setSelectedOrgId(orgs[0].id);
          const data = await getNetworkReports(orgs[0].id);
          setReports(data);
        }
      } catch (e: any) {
        setError(e.message);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  if (organisations.length === 0) {
    return (
      <div className="max-w-4xl mx-auto">
        <Link to="/network" className="text-sm text-foreground-500 hover:text-foreground-700 mb-1 inline-flex items-center gap-1"><i className="ri-arrow-left-line"></i> Network</Link>
        <h1 className="text-2xl font-bold text-foreground-950 font-heading mb-6">Stock Overview</h1>
        <div className="bg-background-50 border border-background-200 rounded-lg p-12 text-center"><p className="text-foreground-500">No network access available.</p></div>
      </div>
    );
  }

  if (loading) return <div className="flex items-center justify-center h-64"><p className="text-foreground-500">Loading stock data...</p></div>;
  if (error) return <ErrorState message={error} onRetry={() => window.location.reload()} />;

  return (
    <div className="max-w-6xl mx-auto">
      <Link to="/network" className="text-sm text-foreground-500 hover:text-foreground-700 mb-1 inline-flex items-center gap-1"><i className="ri-arrow-left-line"></i> Network</Link>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-foreground-950 font-heading">Stock Overview</h1>
        <Link to="/network/transfers" className="px-4 py-2 bg-primary-500 text-background-50 rounded-md text-sm font-medium hover:bg-primary-600 transition-colors whitespace-nowrap">
          <i className="ri-exchange-line mr-1"></i> Stock Transfers
        </Link>
      </div>

      {reports && (
        <div className="space-y-4">
          {reports.locations.map((loc) => (
            <div key={loc.garageId} className="bg-background-50 border border-background-200 rounded-lg p-5">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-base font-semibold text-foreground-900">{loc.displayName || loc.name}</h2>
                <Link to={`/dashboard/parts/stock`} className="text-xs text-primary-600 hover:text-primary-700 font-medium whitespace-nowrap">View Stock</Link>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
                <div><span className="text-foreground-500">Revenue</span><p className="font-medium text-foreground-800">{formatMinorCurrency(loc.revenue)}</p></div>
                <div><span className="text-foreground-500">Payments</span><p className="font-medium text-foreground-800">{formatMinorCurrency(loc.payments)}</p></div>
                <div><span className="text-foreground-500">Outstanding</span><p className="font-medium text-foreground-800">{formatMinorCurrency(loc.outstanding)}</p></div>
                <div><span className="text-foreground-500">Jobs Completed</span><p className="font-medium text-foreground-800">{loc.jobsCompleted}</p></div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}