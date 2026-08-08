import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import ErrorState from '@/components/feature/ErrorState';
import { getOrganisations, getNetworkDiary } from '@/lib/dataClient';
import type { GarageOrganisation, NetworkDiaryData } from '@/types/network';
import { SERVICE_TYPE_LABELS } from '@/types';

export default function NetworkDiaryPage() {
  const [organisations, setOrganisations] = useState<GarageOrganisation[]>([]);
  const [selectedOrgId, setSelectedOrgId] = useState('');
  const [diary, setDiary] = useState<NetworkDiaryData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [viewDate, setViewDate] = useState(new Date().toISOString().slice(0, 10));

  useEffect(() => {
    async function load() {
      const orgs = await getOrganisations();
      setOrganisations(orgs);
      if (orgs.length > 0) setSelectedOrgId(orgs[0].id);
      setLoading(false);
    }
    load();
  }, []);

  useEffect(() => {
    if (!selectedOrgId) return;
    setLoading(true);
    const dateFrom = `${viewDate}T00:00:00`;
    const dateTo = `${viewDate}T23:59:59`;
    getNetworkDiary(selectedOrgId, { dateFrom, dateTo }).then((d) => { setDiary(d); setLoading(false); }).catch((e) => { setError(e.message); setLoading(false); });
  }, [selectedOrgId, viewDate]);

  function changeDay(offset: number) {
    const d = new Date(viewDate);
    d.setDate(d.getDate() + offset);
    setViewDate(d.toISOString().slice(0, 10));
  }

  if (organisations.length === 0) {
    return (
      <div className="max-w-6xl mx-auto">
        <Link to="/network" className="text-sm text-foreground-500 hover:text-foreground-700 mb-1 inline-flex items-center gap-1"><i className="ri-arrow-left-line"></i> Network</Link>
        <h1 className="text-2xl font-bold text-foreground-950 font-heading mb-6">Network Diary</h1>
        <div className="bg-background-50 border border-background-200 rounded-lg p-12 text-center"><p className="text-foreground-500">No network access available.</p></div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto">
      <Link to="/network" className="text-sm text-foreground-500 hover:text-foreground-700 mb-1 inline-flex items-center gap-1"><i className="ri-arrow-left-line"></i> Network</Link>
      <h1 className="text-2xl font-bold text-foreground-950 font-heading mb-6">Network Diary</h1>

      {/* Date nav */}
      <div className="flex items-center gap-4 mb-6">
        <button onClick={() => changeDay(-1)} className="w-8 h-8 flex items-center justify-center rounded-full bg-background-100 hover:bg-background-200 transition-colors"><i className="ri-arrow-left-s-line"></i></button>
        <input type="date" value={viewDate} onChange={(e) => setViewDate(e.target.value)} className="px-3 py-2 border border-background-200 rounded-md text-sm bg-background-50" />
        <button onClick={() => changeDay(1)} className="w-8 h-8 flex items-center justify-center rounded-full bg-background-100 hover:bg-background-200 transition-colors"><i className="ri-arrow-right-s-line"></i></button>
        <span className="text-sm text-foreground-500 ml-2">{new Date(viewDate).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}</span>
      </div>

      {loading && <p className="text-foreground-500 text-sm">Loading diary...</p>}
      {error && <ErrorState message={error} onRetry={() => setViewDate(viewDate)} />}

      {diary && diary.bookings.length === 0 && (
        <div className="bg-background-50 border border-background-200 rounded-lg p-12 text-center">
          <i className="ri-calendar-2-line text-4xl text-foreground-400 mb-3 block"></i>
          <p className="text-foreground-500">No bookings for this date.</p>
        </div>
      )}

      {diary && diary.bookings.length > 0 && (
        <div className="space-y-3">
          {diary.bookings.map((booking) => {
            const locationName = diary.locations?.find((l: any) => l.garageId === booking.garageId)?.displayName || booking.garageId;
            return (
              <div key={booking.id} className="bg-background-50 border border-background-200 rounded-lg p-4 flex items-center gap-4 flex-wrap">
                <div className="w-2 h-10 rounded-full bg-primary-500"></div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-foreground-900">{booking.title}</p>
                  <div className="flex items-center gap-2 text-xs text-foreground-500">
                    <span>{booking.customers?.name || 'Unknown'}</span>
                    <span>·</span>
                    <span>{booking.vehicles?.registration || 'No reg'}</span>
                    <span>·</span>
                    <span>{SERVICE_TYPE_LABELS[booking.serviceType as keyof typeof SERVICE_TYPE_LABELS] || booking.serviceType}</span>
                  </div>
                </div>
                <div className="text-sm text-foreground-600">
                  {new Date(booking.startsAt).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })} - {new Date(booking.endsAt).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}
                </div>
                <span className="px-2 py-0.5 bg-background-100 text-foreground-600 rounded-full text-xs">{locationName}</span>
                <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${booking.status === 'confirmed' ? 'bg-green-100 text-green-700' : booking.status === 'in_progress' ? 'bg-blue-100 text-blue-700' : 'bg-amber-100 text-amber-700'}`}>{booking.status}</span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}