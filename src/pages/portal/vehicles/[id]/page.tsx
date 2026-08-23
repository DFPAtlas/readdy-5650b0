import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { getPortalVehicleHistory } from '@/lib/dataClient';
import type { VehicleHistoryData } from '@/types/portal';
import Button from '@/components/base/Button';
import StatusBadge from '@/components/feature/StatusBadge';

function formatMinorCurrency(minor: number): string { return `£${(minor / 100).toFixed(2)}`; }

export default function PortalVehiclePage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user, signOut } = useAuth();
  const [data, setData] = useState<VehicleHistoryData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [garageId, setGarageId] = useState('');

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const gid = params.get('garageId') || '';
    setGarageId(gid);
    if (gid && id) loadHistory(gid, id);
  }, [id]);

  async function loadHistory(gid: string, vid: string) {
    setLoading(true);
    setError(null);
    try {
      const result = await getPortalVehicleHistory(gid, vid);
      setData(result);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  if (loading) return <PortalShell><div className="animate-spin h-6 w-6 border-2 border-primary-500 border-t-transparent rounded-full mx-auto mt-20" /></PortalShell>;
  if (error || !data) return <PortalShell><div className="text-center py-20"><p className="text-red-600 text-sm">{error || 'Vehicle not found'}</p><Button variant="secondary" className="mt-3" onClick={() => navigate('/portal')}>Back to Dashboard</Button></div></PortalShell>;

  const { vehicle, jobs, bookings, invoices, documents } = data;
  const motDue = vehicle.motDueDate ? new Date(vehicle.motDueDate) : null;
  const motOverdue = motDue && motDue < new Date();

  return (
    <PortalShell>
      <div className="px-4 md:px-6 py-6 max-w-3xl mx-auto">
        <Link to="/portal" className="inline-flex items-center gap-1.5 text-sm text-foreground-500 hover:text-foreground-800 mb-5">
          <i className="ri-arrow-left-s-line" aria-hidden="true"></i> Back to Dashboard
        </Link>

        {/* Vehicle Header */}
        <div className="bg-background-50 border border-background-200 rounded-lg p-5 mb-6">
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
            <div>
              <h1 className="text-2xl font-bold text-foreground-950 font-heading font-mono">{vehicle.registration}</h1>
              <p className="text-sm text-foreground-600">{[vehicle.make, vehicle.model, vehicle.year].filter(Boolean).join(' ')}</p>
            </div>
            {motDue && (
              <span className={`text-xs font-semibold px-3 py-1.5 rounded-full self-start whitespace-nowrap ${motOverdue ? 'bg-red-50 text-red-700' : 'bg-green-50 text-green-700'}`}>
                MOT {motOverdue ? 'Overdue' : `Due ${motDue.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}`}
              </span>
            )}
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4 pt-4 border-t border-background-100">
            {vehicle.mileage !== undefined && vehicle.mileage !== null && (
              <div><p className="text-xs text-foreground-400">Mileage</p><p className="text-sm font-semibold text-foreground-800">{vehicle.mileage.toLocaleString()}</p></div>
            )}
            {vehicle.fuelType && <div><p className="text-xs text-foreground-400">Fuel</p><p className="text-sm font-semibold text-foreground-800">{vehicle.fuelType}</p></div>}
            {vehicle.serviceDueDate && <div><p className="text-xs text-foreground-400">Next Service</p><p className="text-sm font-semibold text-foreground-800">{new Date(vehicle.serviceDueDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</p></div>}
            {vehicle.lastServiceDate && <div><p className="text-xs text-foreground-400">Last Serviced</p><p className="text-sm font-semibold text-foreground-800">{new Date(vehicle.lastServiceDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</p></div>}
          </div>
        </div>

        {/* Jobs */}
        <section className="mb-8">
          <h2 className="text-base font-bold text-foreground-900 font-heading mb-3">Job History</h2>
          {jobs.length === 0 ? (
            <div className="bg-background-50 border border-background-200 rounded-lg p-6 text-center">
              <p className="text-sm text-foreground-500">No previous jobs on record.</p>
            </div>
          ) : (
            <div className="space-y-2">
              {jobs.map((j: any) => (
                <Link key={j.id} to={`/portal/jobs/${j.id}?garageId=${garageId}`} className="block bg-background-50 border border-background-200 rounded-lg p-4 hover:border-background-300 transition-colors">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-foreground-400 font-mono">{j.job_number}</span>
                        <h3 className="text-sm font-semibold text-foreground-900">{j.title}</h3>
                      </div>
                      <p className="text-xs text-foreground-500 mt-0.5">{j.diagnosis_summary || 'No diagnosis recorded'}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <StatusBadge label={j.status} variant={j.status === 'completed' ? 'positive' : j.status === 'cancelled' ? 'negative' : 'neutral'} />
                      {j.completed_at && <span className="text-xs text-foreground-400">{new Date(j.completed_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</span>}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>

        {/* Bookings */}
        <section className="mb-8">
          <h2 className="text-base font-bold text-foreground-900 font-heading mb-3">Booking History</h2>
          {bookings.length === 0 ? (
            <div className="bg-background-50 border border-background-200 rounded-lg p-6 text-center">
              <p className="text-sm text-foreground-500">No bookings on record.</p>
            </div>
          ) : (
            <div className="space-y-2">
              {bookings.map((b: any) => (
                <div key={b.id} className="bg-background-50 border border-background-200 rounded-lg p-4">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-semibold text-foreground-900">{b.title}</h3>
                      <p className="text-xs text-foreground-500">{new Date(b.starts_at).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}</p>
                    </div>
                    <StatusBadge label={b.status} variant={b.status === 'confirmed' ? 'positive' : b.status === 'cancelled' ? 'negative' : 'neutral'} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Invoices */}
        <section className="mb-8">
          <h2 className="text-base font-bold text-foreground-900 font-heading mb-3">Invoice History</h2>
          {invoices.length === 0 ? (
            <div className="bg-background-50 border border-background-200 rounded-lg p-6 text-center">
              <p className="text-sm text-foreground-500">No invoices on record.</p>
            </div>
          ) : (
            <div className="space-y-2">
              {invoices.map((inv: any) => (
                <div key={inv.id} className="bg-background-50 border border-background-200 rounded-lg p-4">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-foreground-400 font-mono">{inv.invoice_number}</span>
                        <StatusBadge label={inv.status} variant={inv.status === 'paid' ? 'positive' : 'negative'} />
                      </div>
                      <p className="text-xs text-foreground-500 mt-0.5">{new Date(inv.created_at).toLocaleDateString('en-GB')}</p>
                    </div>
                    <p className="text-sm font-bold text-foreground-950">{formatMinorCurrency(inv.gross_total_minor)}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Documents */}
        <section>
          <h2 className="text-base font-bold text-foreground-900 font-heading mb-3">Documents</h2>
          {documents.length === 0 ? (
            <div className="bg-background-50 border border-background-200 rounded-lg p-6 text-center">
              <p className="text-sm text-foreground-500">No documents available yet.</p>
            </div>
          ) : (
            <div className="space-y-2">
              {documents.map((d: any) => (
                <div key={d.id} className="bg-background-50 border border-background-200 rounded-lg p-4 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 flex items-center justify-center rounded-lg bg-primary-50 text-primary-600">
                      <i className={d.documentType === 'invoice' ? 'ri-bill-line' : d.documentType === 'estimate' ? 'ri-file-text-line' : d.documentType === 'inspection_photo' ? 'ri-image-line' : 'ri-file-line'} aria-hidden="true"></i>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-foreground-800">{d.displayName || d.documentType}</p>
                      <p className="text-xs text-foreground-400">{new Date(d.createdAt).toLocaleDateString('en-GB')}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </PortalShell>
  );
}

function PortalShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-background-50">
      <header className="h-14 flex items-center justify-between px-4 md:px-6 border-b border-background-200 bg-background-50">
        <Link to="/portal" className="text-base font-bold text-foreground-950 font-heading">My Garage</Link>
      </header>
      <main>{children}</main>
    </div>
  );
}