import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { getPortalData, updateCommunicationPreferences, getCommunicationPreferences } from '@/lib/dataClient';
import type { PortalData, CustomerCommunicationPreference } from '@/types';
import { formatMinorCurrency, formatVatRate } from '@/types';
import { CUSTOMER_SAFE_STATUS_LABELS } from '@/types/portal';
import Button from '@/components/base/Button';
import Input from '@/components/base/Input';
import Select from '@/components/base/Select';
import Textarea from '@/components/base/Textarea';
import Toggle from '@/components/base/Toggle';
import StatusBadge from '@/components/feature/StatusBadge';

export default function CustomerPortal() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [portalData, setPortalData] = useState<PortalData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'vehicles' | 'jobs' | 'bookings' | 'quotes' | 'invoices' | 'preferences'>('vehicles');

  useEffect(() => { loadPortal(); }, []);

  async function loadPortal() {
    setLoading(true);
    setError(null);
    try {
      const data = await getPortalData();
      setPortalData(data);
    } catch (err: any) {
      setError(err.message);
    } finally { setLoading(false); }
  }

  function handleSignOut() { signOut(); navigate('/customer-login'); }

  if (loading) {
    return (
      <div className="min-h-screen bg-background-50">
        <PortalHeader garageName={portalData?.garages?.[0]?.name} onSignOut={handleSignOut} />
        <main className="max-w-6xl mx-auto px-4 md:px-6 py-12">
          <div className="bg-background-50 border border-background-200 rounded-lg p-12 text-center">
            <div className="animate-spin h-6 w-6 border-2 border-primary-500 border-t-transparent rounded-full mx-auto mb-3" />
            <p className="text-sm text-foreground-500">Loading your garage data...</p>
          </div>
        </main>
      </div>
    );
  }

  if (error || !portalData) {
    return (
      <div className="min-h-screen bg-background-50">
        <PortalHeader onSignOut={handleSignOut} />
        <main className="max-w-6xl mx-auto px-4 md:px-6 py-12">
          <div className="bg-red-50 border border-red-200 rounded-lg p-8 text-center">
            <p className="text-sm text-red-700 mb-3">{error || 'Failed to load portal data'}</p>
            <Button variant="secondary" onClick={loadPortal}>Retry</Button>
          </div>
        </main>
      </div>
    );
  }

  const garage = portalData.garages?.[0];
  const vehicles = portalData.vehicles || [];
  const bookings = portalData.bookings || [];
  const quotes = portalData.quotes || [];
  const invoices = portalData.invoices || [];
  const activeJobs = portalData.activeJobs || [];
  const activeBookings = bookings.filter((b: any) => !['completed','cancelled','no_show'].includes(b.status));
  const pendingQuotes = quotes.filter((q: any) => ['sent','viewed'].includes(q.status));
  const outstandingInvoices = invoices.filter((i: any) => i.balance_due_minor > 0 && i.status !== 'voided');
  const unreadCount = portalData.unreadMessages || 0;
  const documents = portalData.documents || [];

  const userName = user?.name?.split(' ')[0] || '';

  return (
    <div className="min-h-screen bg-background-50">
      <PortalHeader garageName={garage?.name} onSignOut={handleSignOut} />

      <main className="max-w-6xl mx-auto px-4 md:px-6 py-8 md:py-12">
        {/* Welcome */}
        <div className="mb-8">
          <h1 className="text-2xl md:text-3xl font-bold text-foreground-950 font-heading">Welcome back{userName ? `, ${userName}` : ''}</h1>
          {garage && <p className="mt-1 text-sm text-foreground-500">{garage.name}</p>}
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-8">
          <StatCard label="Vehicles" value={vehicles.length} icon="ri-car-line" />
          <StatCard label="Active Jobs" value={activeJobs.length} icon="ri-tools-line" accent={activeJobs.length > 0} />
          <StatCard label="Bookings" value={activeBookings.length} icon="ri-calendar-check-line" />
          <StatCard label="Quotes" value={pendingQuotes.length} icon="ri-file-text-line" accent={pendingQuotes.length > 0} />
          <StatCard label="Outstanding" value={`${outstandingInvoices.length}`} icon="ri-bill-line" accent={outstandingInvoices.length > 0} />
        </div>

        {/* Active Jobs Summary */}
        {activeJobs.length > 0 && (
          <div className="mb-8">
            <h2 className="text-sm font-semibold text-foreground-800 mb-3 uppercase tracking-wide">Active Jobs</h2>
            <div className="space-y-2">
              {activeJobs.map((j: any) => (
                <Link key={j.id} to={`/portal/jobs/${j.id}?garageId=${garage?.id || ''}&customerId=${j.customer_id || ''}`}
                  className="block bg-background-50 border border-background-200 rounded-lg p-4 hover:border-background-300 transition-colors">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono text-foreground-400">{j.job_number}</span>
                        <h3 className="text-sm font-semibold text-foreground-900">{j.title}</h3>
                      </div>
                      {j.vehicle && <p className="text-xs text-foreground-500 mt-0.5">{j.vehicle.registration} — {j.vehicle.make} {j.vehicle.model}</p>}
                    </div>
                    <StatusBadge label={CUSTOMER_SAFE_STATUS_LABELS[j.status] || j.status} variant={j.status === 'ready' ? 'positive' : j.status === 'awaiting_approval' ? 'warning' : 'neutral'} />
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* Navigation Cards */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-8">
          <Link to="/portal/documents" className="bg-background-50 border border-background-200 rounded-lg p-4 hover:border-background-300 transition-colors">
            <div className="w-10 h-10 flex items-center justify-center rounded-lg bg-primary-50 text-primary-600 mb-2">
              <i className="ri-folder-line text-lg" aria-hidden="true"></i>
            </div>
            <p className="text-sm font-semibold text-foreground-800">Documents</p>
            <p className="text-xs text-foreground-400">{documents.length} available</p>
          </Link>
          <Link to="/portal/messages" className="bg-background-50 border border-background-200 rounded-lg p-4 hover:border-background-300 transition-colors relative">
            <div className="w-10 h-10 flex items-center justify-center rounded-lg bg-primary-50 text-primary-600 mb-2">
              <i className="ri-message-2-line text-lg" aria-hidden="true"></i>
            </div>
            <p className="text-sm font-semibold text-foreground-800">Messages</p>
            {unreadCount > 0 ? <p className="text-xs text-accent-600 font-medium">{unreadCount} unread</p> : <p className="text-xs text-foreground-400">Ask a question</p>}
            {unreadCount > 0 && <span className="absolute top-3 right-3 bg-accent-500 text-white text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center">{unreadCount > 9 ? '9+' : unreadCount}</span>}
          </Link>
          <Link to="/portal/profile" className="bg-background-50 border border-background-200 rounded-lg p-4 hover:border-background-300 transition-colors">
            <div className="w-10 h-10 flex items-center justify-center rounded-lg bg-primary-50 text-primary-600 mb-2">
              <i className="ri-user-line text-lg" aria-hidden="true"></i>
            </div>
            <p className="text-sm font-semibold text-foreground-800">Profile</p>
            <p className="text-xs text-foreground-400">Your details</p>
          </Link>
        </div>

        {/* Tab Switcher */}
        <div className="mb-6">
          <div className="inline-flex items-center bg-background-200 rounded-full p-1 flex-wrap gap-1" role="tablist">
            {[
              { id: 'vehicles' as const, label: 'My Vehicles', icon: 'ri-car-line' },
              { id: 'jobs' as const, label: 'Active Jobs', icon: 'ri-tools-line' },
              { id: 'bookings' as const, label: 'Bookings', icon: 'ri-calendar-event-line' },
              { id: 'quotes' as const, label: 'Quotes', icon: 'ri-file-text-line' },
              { id: 'invoices' as const, label: 'Invoices', icon: 'ri-bill-line' },
              { id: 'preferences' as const, label: 'Preferences', icon: 'ri-settings-3-line' },
            ].map(tab => (
              <button key={tab.id} type="button" role="tab" aria-selected={activeTab === tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-1.5 px-4 py-2 text-sm font-semibold rounded-full transition-all whitespace-nowrap ${activeTab === tab.id ? 'bg-background-50 text-foreground-950 shadow-sm' : 'text-foreground-600 hover:text-foreground-800'}`}>
                <i className={`${tab.icon} text-base`} aria-hidden="true"></i>{tab.label}
              </button>
            ))}
          </div>
        </div>

        {activeTab === 'vehicles' && <VehiclesTab vehicles={vehicles} bookings={bookings} garageId={garage?.id} />}
        {activeTab === 'jobs' && <JobsTab jobs={activeJobs} garageId={garage?.id} />}
        {activeTab === 'bookings' && <BookingsTab bookings={bookings} />}
        {activeTab === 'quotes' && <QuotesTab quotes={quotes} />}
        {activeTab === 'invoices' && <InvoicesTab invoices={invoices} />}
        {activeTab === 'preferences' && <PreferencesTab garage={garage} portalData={portalData} onUpdate={loadPortal} />}
      </main>
    </div>
  );
}

function PortalHeader({ garageName, onSignOut }: { garageName?: string; onSignOut: () => void }) {
  return (
    <header className="h-16 flex items-center justify-between px-4 md:px-8 border-b border-background-200 bg-background-50">
      <span className="text-lg font-bold text-foreground-950 font-heading">{garageName || 'GarageFlow'}</span>
      <div className="flex items-center gap-3">
        <Link to="/portal/documents" className="text-sm text-foreground-500 hover:text-foreground-800 transition-colors" aria-label="Documents"><i className="ri-folder-line" aria-hidden="true"></i></Link>
        <Link to="/portal/messages" className="text-sm text-foreground-500 hover:text-foreground-800 transition-colors" aria-label="Messages"><i className="ri-message-2-line" aria-hidden="true"></i></Link>
        <Link to="/portal/profile" className="text-sm text-foreground-500 hover:text-foreground-800 transition-colors" aria-label="Profile"><i className="ri-user-line" aria-hidden="true"></i></Link>
        <button onClick={onSignOut} className="text-sm font-medium text-foreground-500 hover:text-foreground-800 transition-colors">Sign out</button>
      </div>
    </header>
  );
}

function StatCard({ label, value, icon, accent }: { label: string; value: string | number; icon: string; accent?: boolean }) {
  return (
    <div className={`rounded-lg p-4 ${accent ? 'bg-accent-50 border border-accent-200' : 'bg-background-100'}`}>
      <div className="flex items-center gap-2 mb-1">
        <i className={`${icon} text-sm ${accent ? 'text-accent-600' : 'text-foreground-400'}`} aria-hidden="true"></i>
        <p className="text-xs text-foreground-500 uppercase tracking-wide">{label}</p>
      </div>
      <p className={`text-2xl font-bold font-heading ${accent ? 'text-accent-700' : 'text-foreground-950'}`}>{value}</p>
    </div>
  );
}

function VehiclesTab({ vehicles, bookings, garageId }: { vehicles: any[]; bookings: any[]; garageId?: string }) {
  if (vehicles.length === 0) return <EmptyState icon="ri-car-line" title="No vehicles yet" description="Your vehicles will appear here once linked by your garage." />;
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {vehicles.map((v: any) => {
        const vehicleBookings = bookings.filter((b: any) => b.vehicle_id === v.id);
        const motDue = v.mot_expiry_date || v.mot_due_date;
        const motOverdue = motDue && new Date(motDue) < new Date();
        const motSoon = motDue && !motOverdue && new Date(motDue) < new Date(Date.now() + 30 * 86400000);
        return (
          <Link key={v.id} to={`/portal/vehicles/${v.id}?garageId=${garageId || ''}`} className="bg-background-50 border border-background-200 rounded-lg p-5 hover:border-background-300 transition-colors block">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-lg font-bold text-foreground-900 font-mono">{v.registration}</p>
                <p className="text-sm text-foreground-600">{[v.make, v.model].filter(Boolean).join(' ') || 'Vehicle'}</p>
              </div>
              {motDue && (
                <span className={`text-xs font-semibold px-2.5 py-1 rounded-full whitespace-nowrap ${motOverdue ? 'bg-red-50 text-red-700' : motSoon ? 'bg-accent-50 text-accent-700' : 'bg-green-50 text-green-700'}`}>
                  MOT {motOverdue ? 'Overdue' : new Date(motDue).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}
                </span>
              )}
            </div>
            <div className="mt-3 pt-3 border-t border-background-100 space-y-1.5">
              {v.mileage && <p className="text-xs text-foreground-500">Mileage: {v.mileage.toLocaleString()}</p>}
              {v.service_due_date && <p className="text-xs text-foreground-500">Next service: {new Date(v.service_due_date).toLocaleDateString('en-GB')}</p>}
              {vehicleBookings.length > 0 && <p className="text-xs text-foreground-500">{vehicleBookings.length} booking{vehicleBookings.length !== 1 ? 's' : ''} on record</p>}
            </div>
          </Link>
        );
      })}
    </div>
  );
}

function JobsTab({ jobs, garageId }: { jobs: any[]; garageId?: string }) {
  if (jobs.length === 0) return <EmptyState icon="ri-tools-line" title="No active jobs" description="Your active jobs will appear here." />;
  return (
    <div className="space-y-2">
      {jobs.map((j: any) => (
        <Link key={j.id} to={`/portal/jobs/${j.id}?garageId=${garageId || ''}&customerId=${j.customer_id || ''}`}
          className="block bg-background-50 border border-background-200 rounded-lg p-4 hover:border-background-300 transition-colors">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono text-foreground-400">{j.job_number}</span>
                <h3 className="text-sm font-semibold text-foreground-900">{j.title}</h3>
              </div>
              <p className="text-xs text-foreground-500 mt-0.5">{CUSTOMER_SAFE_STATUS_LABELS[j.status] || j.status}</p>
              {j.vehicle && <p className="text-xs text-foreground-400 mt-0.5">{j.vehicle.registration} — {j.vehicle.make} {j.vehicle.model}</p>}
            </div>
            <StatusBadge label={j.status} variant={j.status === 'ready' ? 'positive' : j.status === 'awaiting_approval' ? 'warning' : 'neutral'} />
          </div>
        </Link>
      ))}
    </div>
  );
}

function BookingsTab({ bookings }: { bookings: any[] }) {
  if (bookings.length === 0) return <EmptyState icon="ri-calendar-event-line" title="No bookings" description="Your bookings will appear here." />;
  const now = new Date();
  const upcoming = bookings.filter((b: any) => new Date(b.starts_at) >= now).sort((a: any, b: any) => new Date(a.starts_at).getTime() - new Date(b.starts_at).getTime());
  const past = bookings.filter((b: any) => new Date(b.starts_at) < now).sort((a: any, b: any) => new Date(b.starts_at).getTime() - new Date(a.starts_at).getTime());

  return (
    <div className="space-y-6">
      {upcoming.length > 0 && (
        <div>
          <h3 className="text-sm font-semibold text-foreground-800 mb-3 uppercase tracking-wide">Upcoming</h3>
          <div className="space-y-2">{upcoming.map((b: any) => (<BookingCard key={b.id} booking={b} />))}</div>
        </div>
      )}
      {past.length > 0 && (
        <div>
          <h3 className="text-sm font-semibold text-foreground-500 mb-3 uppercase tracking-wide">Past</h3>
          <div className="space-y-2">{past.slice(0, 10).map((b: any) => (<BookingCard key={b.id} booking={b} />))}</div>
        </div>
      )}
    </div>
  );
}

function BookingCard({ booking }: { booking: any }) {
  return (
    <div className="bg-background-50 border border-background-200 rounded-lg p-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <h4 className="text-sm font-semibold text-foreground-900">{booking.title}</h4>
          <p className="text-xs text-foreground-500">{new Date(booking.starts_at).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })} at {new Date(booking.starts_at).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}</p>
        </div>
        <StatusBadge label={booking.status} variant={booking.status === 'confirmed' ? 'positive' : booking.status === 'cancelled' ? 'negative' : 'neutral'} />
      </div>
      {booking.vehicle && <p className="text-xs text-foreground-500 mt-1">{booking.vehicle.registration} — {booking.vehicle.make} {booking.vehicle.model}</p>}
    </div>
  );
}

function QuotesTab({ quotes }: { quotes: any[] }) {
  if (quotes.length === 0) return <EmptyState icon="ri-file-text-line" title="No quotes" description="Your quotes will appear here." />;
  return (
    <div className="space-y-2">
      {quotes.map((q: any) => (
        <div key={q.id} className="bg-background-50 border border-background-200 rounded-lg p-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div>
              <div className="flex items-center gap-2">
                <h4 className="text-sm font-semibold text-foreground-900">{q.quote_number}</h4>
                <StatusBadge label={q.status} variant={q.status === 'approved' ? 'positive' : q.status === 'declined' ? 'negative' : 'neutral'} />
              </div>
              <p className="text-xs text-foreground-500 mt-0.5">{q.title}</p>
            </div>
            <div className="text-right">
              <p className="text-lg font-bold text-foreground-950 font-heading">{formatMinorCurrency(q.gross_total_minor || 0)}</p>
              {q.expires_at && <p className="text-xs text-foreground-500">Expires: {new Date(q.expires_at).toLocaleDateString('en-GB')}</p>}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

function InvoicesTab({ invoices }: { invoices: any[] }) {
  if (invoices.length === 0) return <EmptyState icon="ri-bill-line" title="No invoices" description="Your invoices will appear here." />;
  return (
    <div className="space-y-2">
      {invoices.map((inv: any) => (
        <div key={inv.id} className="bg-background-50 border border-background-200 rounded-lg p-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div>
              <div className="flex items-center gap-2">
                <h4 className="text-sm font-semibold text-foreground-900">{inv.invoice_number}</h4>
                <StatusBadge label={inv.status} variant={inv.status === 'paid' ? 'positive' : inv.status === 'voided' ? 'negative' : 'neutral'} />
              </div>
              <p className="text-xs text-foreground-500 mt-0.5">{inv.description || 'Invoice'}</p>
            </div>
            <div className="text-right">
              <p className="text-lg font-bold text-foreground-950 font-heading">{formatMinorCurrency(inv.gross_total_minor || 0)}</p>
              {(inv.balance_due_minor > 0 && inv.status !== 'voided') && <p className="text-xs text-foreground-500">Balance: {formatMinorCurrency(inv.balance_due_minor)}</p>}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

function PreferencesTab({ garage, portalData, onUpdate }: { garage: any; portalData: PortalData; onUpdate: () => void }) {
  const [saving, setSaving] = useState(false);
  const [prefs, setPrefs] = useState<CustomerCommunicationPreference | null>(portalData.preferences?.[0] || null);
  const [form, setForm] = useState({
    emailServiceUpdates: prefs?.emailServiceUpdates ?? true,
    smsServiceUpdates: prefs?.smsServiceUpdates ?? false,
    emailMarketing: prefs?.emailMarketing ?? false,
    smsMarketing: prefs?.smsMarketing ?? false,
    preferredChannel: prefs?.preferredChannel ?? 'email' as 'email' | 'sms',
  });

  useEffect(() => {
    const p = portalData.preferences?.[0] || null;
    setPrefs(p);
    setForm({
      emailServiceUpdates: p?.emailServiceUpdates ?? true,
      smsServiceUpdates: p?.smsServiceUpdates ?? false,
      emailMarketing: p?.emailMarketing ?? false,
      smsMarketing: p?.smsMarketing ?? false,
      preferredChannel: p?.preferredChannel ?? 'email',
    });
  }, [portalData]);

  async function handleSave() {
    if (!garage || !portalData.vehicles?.length) return;
    const customerId = portalData.vehicles[0]?.customer_id;
    if (!customerId) return;
    setSaving(true);
    try { await updateCommunicationPreferences(customerId, garage.id, form); await onUpdate(); }
    catch { /* ignore */ }
    finally { setSaving(false); }
  }

  return (
    <div className="max-w-lg">
      <h3 className="text-base font-bold text-foreground-900 font-heading mb-1">Communication Preferences</h3>
      <p className="text-sm text-foreground-500 mb-6">Manage how your garage contacts you about services, MOTs, and marketing.</p>
      <div className="space-y-5">
        <div className="bg-background-100 rounded-lg p-5">
          <h4 className="text-sm font-semibold text-foreground-800 mb-3">Service Updates</h4>
          <div className="space-y-3">
            <Toggle label="Email reminders for MOT, service and bookings" checked={form.emailServiceUpdates} onChange={v => setForm({ ...form, emailServiceUpdates: v })} />
            <Toggle label="SMS reminders for MOT, service and bookings" checked={form.smsServiceUpdates} onChange={v => setForm({ ...form, smsServiceUpdates: v })} />
          </div>
        </div>
        <div className="bg-background-100 rounded-lg p-5">
          <h4 className="text-sm font-semibold text-foreground-800 mb-3">Marketing</h4>
          <div className="space-y-3">
            <Toggle label="Marketing emails and special offers" checked={form.emailMarketing} onChange={v => setForm({ ...form, emailMarketing: v })} />
            <Toggle label="Marketing SMS messages" checked={form.smsMarketing} onChange={v => setForm({ ...form, smsMarketing: v })} />
          </div>
        </div>
        <div>
          <Select label="Preferred Contact Method" value={form.preferredChannel} onChange={e => setForm({ ...form, preferredChannel: e.target.value as 'email' | 'sms' })}>
            <option value="email">Email</option>
            <option value="sms">SMS</option>
          </Select>
        </div>
        <Button variant="primary" onClick={handleSave} loading={saving}>Save Preferences</Button>
      </div>
    </div>
  );
}

function EmptyState({ icon, title, description }: { icon: string; title: string; description: string }) {
  return (
    <div className="bg-background-50 border border-background-200 rounded-lg p-12 text-center">
      <div className="w-14 h-14 flex items-center justify-center rounded-2xl bg-primary-50 text-primary-600 mx-auto mb-4">
        <i className={`${icon} text-2xl`} aria-hidden="true"></i>
      </div>
      <h3 className="text-lg font-semibold text-foreground-800 font-heading">{title}</h3>
      <p className="mt-1.5 text-sm text-foreground-500 max-w-sm mx-auto">{description}</p>
    </div>
  );
}