import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import ErrorState from '@/components/feature/ErrorState';
import { getOrganisations, getNetworkReports } from '@/lib/dataClient';
import type { NetworkReportsData } from '@/types/network';
import { formatMinorCurrency } from '@/types';

export default function NetworkReportsPage() {
  const [orgId, setOrgId] = useState('');
  const [data, setData] = useState<NetworkReportsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function load() {
      try {
        const orgs = await getOrganisations();
        if (orgs.length > 0) {
          setOrgId(orgs[0].id);
          const d = await getNetworkReports(orgs[0].id);
          setData(d);
        }
      } catch (e: any) {
        setError(e.message);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  if (loading) return <div className="flex items-center justify-center h-64"><p className="text-foreground-500">Loading reports...</p></div>;
  if (error) return <ErrorState message={error} onRetry={() => window.location.reload()} />;

  const locations = data?.locations || [];
  const totals = {
    revenue: locations.reduce((s, l) => s + l.revenue, 0),
    payments: locations.reduce((s, l) => s + l.payments, 0),
    outstanding: locations.reduce((s, l) => s + l.outstanding, 0),
    jobs: locations.reduce((s, l) => s + l.jobsCompleted, 0),
    bookings: locations.reduce((s, l) => s + l.bookingsCount, 0),
  };

  return (
    <div className="max-w-6xl mx-auto">
      <Link to="/network" className="text-sm text-foreground-500 hover:text-foreground-700 mb-1 inline-flex items-center gap-1"><i className="ri-arrow-left-line"></i> Network</Link>
      <h1 className="text-2xl font-bold text-foreground-950 font-heading mb-6">Network Reports</h1>

      {data && (
        <>
          {/* Totals */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-8">
            <div className="bg-background-50 border border-background-200 rounded-lg p-3 text-center"><p className="text-xs text-foreground-500 mb-1">Total Revenue</p><p className="text-lg font-bold text-foreground-950 font-heading">{formatMinorCurrency(totals.revenue)}</p></div>
            <div className="bg-background-50 border border-background-200 rounded-lg p-3 text-center"><p className="text-xs text-foreground-500 mb-1">Payments</p><p className="text-lg font-bold text-foreground-950 font-heading">{formatMinorCurrency(totals.payments)}</p></div>
            <div className="bg-background-50 border border-background-200 rounded-lg p-3 text-center"><p className="text-xs text-foreground-500 mb-1">Outstanding</p><p className="text-lg font-bold text-foreground-950 font-heading">{formatMinorCurrency(totals.outstanding)}</p></div>
            <div className="bg-background-50 border border-background-200 rounded-lg p-3 text-center"><p className="text-xs text-foreground-500 mb-1">Jobs</p><p className="text-lg font-bold text-foreground-950 font-heading">{totals.jobs}</p></div>
            <div className="bg-background-50 border border-background-200 rounded-lg p-3 text-center"><p className="text-xs text-foreground-500 mb-1">Bookings</p><p className="text-lg font-bold text-foreground-950 font-heading">{totals.bookings}</p></div>
          </div>

          {/* Location breakdown */}
          <h2 className="text-base font-semibold text-foreground-900 mb-3">By Location</h2>
          <div className="bg-background-50 border border-background-200 rounded-lg overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-background-100 text-left">
                <tr>
                  <th className="px-4 py-3 font-medium text-foreground-700">Location</th>
                  <th className="px-4 py-3 font-medium text-foreground-700 text-right">Revenue</th>
                  <th className="px-4 py-3 font-medium text-foreground-700 text-right">Payments</th>
                  <th className="px-4 py-3 font-medium text-foreground-700 text-right">Outstanding</th>
                  <th className="px-4 py-3 font-medium text-foreground-700 text-right">Jobs</th>
                  <th className="px-4 py-3 font-medium text-foreground-700 text-right">Bookings</th>
                </tr>
              </thead>
              <tbody>
                {locations.map((loc) => (
                  <tr key={loc.garageId} className="border-t border-background-200">
                    <td className="px-4 py-3 font-medium text-foreground-800">{loc.displayName || loc.name}</td>
                    <td className="px-4 py-3 text-right text-foreground-700">{formatMinorCurrency(loc.revenue)}</td>
                    <td className="px-4 py-3 text-right text-foreground-700">{formatMinorCurrency(loc.payments)}</td>
                    <td className="px-4 py-3 text-right text-foreground-700">{formatMinorCurrency(loc.outstanding)}</td>
                    <td className="px-4 py-3 text-right text-foreground-700">{loc.jobsCompleted}</td>
                    <td className="px-4 py-3 text-right text-foreground-700">{loc.bookingsCount}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}