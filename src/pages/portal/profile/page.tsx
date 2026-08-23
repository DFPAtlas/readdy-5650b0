import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getPortalData, getPortalProfile, updatePortalProfile } from '@/lib/dataClient';
import Button from '@/components/base/Button';

export default function PortalProfilePage() {
  const navigate = useNavigate();
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [garageId, setGarageId] = useState('');
  const [customerId, setCustomerId] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => { loadData(); }, []);

  async function loadData() {
    setLoading(true);
    try {
      const portalData = await getPortalData();
      const gid = portalData.garages?.[0]?.id || '';
      setGarageId(gid);
      const cids = (portalData.vehicles || []).map((v: any) => v.customer_id).filter(Boolean);
      const cid = cids[0] || '';
      setCustomerId(cid);

      if (gid && cid) {
        const result = await getPortalProfile(gid, cid);
        setProfile(result);
        setPhone(result.customer?.phone || '');
        setAddress(result.customer?.address || '');
      }
    } catch { /* fail silently */ }
    finally { setLoading(false); }
  }

  async function handleSave() {
    if (!garageId || !customerId) return;
    setSaving(true);
    setSaved(false);
    try {
      await updatePortalProfile(garageId, customerId, { phone, address });
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch { /* fail silently */ }
    finally { setSaving(false); }
  }

  return (
    <div className="min-h-screen bg-background-50">
      <header className="h-14 flex items-center justify-between px-4 md:px-6 border-b border-background-200 bg-background-50">
        <Link to="/portal" className="text-base font-bold text-foreground-950 font-heading">My Garage</Link>
      </header>
      <main className="px-4 md:px-6 py-6 max-w-lg mx-auto">
        <Link to="/portal" className="inline-flex items-center gap-1.5 text-sm text-foreground-500 hover:text-foreground-800 mb-5">
          <i className="ri-arrow-left-s-line" aria-hidden="true"></i> Dashboard
        </Link>

        <h1 className="text-xl font-bold text-foreground-950 font-heading mb-2">Profile</h1>
        <p className="text-sm text-foreground-500 mb-6">Your account details and contact information.</p>

        {loading ? (
          <div className="animate-spin h-6 w-6 border-2 border-primary-500 border-t-transparent rounded-full mx-auto mt-20" />
        ) : !profile ? (
          <div className="text-center py-10"><p className="text-sm text-foreground-500">Unable to load profile.</p></div>
        ) : (
          <div className="space-y-5">
            <div className="bg-background-100 rounded-lg p-5">
              <h3 className="text-sm font-semibold text-foreground-800 mb-3">Personal Details</h3>
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-medium text-foreground-500 mb-1">Name</label>
                  <p className="text-sm font-semibold text-foreground-900">{profile.customer?.name || '—'}</p>
                </div>
                <div>
                  <label className="block text-xs font-medium text-foreground-500 mb-1">Email</label>
                  <p className="text-sm font-semibold text-foreground-900">{profile.customer?.email || '—'}</p>
                </div>
              </div>
            </div>

            <div className="bg-background-100 rounded-lg p-5">
              <h3 className="text-sm font-semibold text-foreground-800 mb-3">Contact Details</h3>
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-medium text-foreground-500 mb-1">Phone number</label>
                  <input type="tel" value={phone} onChange={e => setPhone(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-background-200 rounded-md bg-background-50 text-foreground-950 placeholder:text-foreground-400 focus:outline-none focus:ring-2 focus:ring-primary-300" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-foreground-500 mb-1">Address</label>
                  <textarea value={address} onChange={e => setAddress(e.target.value)} rows={3}
                    className="w-full px-3 py-2 text-sm border border-background-200 rounded-md bg-background-50 text-foreground-950 placeholder:text-foreground-400 focus:outline-none focus:ring-2 focus:ring-primary-300 resize-none" />
                </div>
              </div>
            </div>

            {profile.vehicles && profile.vehicles.length > 0 && (
              <div className="bg-background-100 rounded-lg p-5">
                <h3 className="text-sm font-semibold text-foreground-800 mb-3">Your Vehicles</h3>
                <div className="space-y-2">
                  {profile.vehicles.map((v: any) => (
                    <div key={v.id} className="flex items-center gap-2">
                      <i className="ri-car-line text-foreground-400" aria-hidden="true"></i>
                      <span className="text-sm font-medium text-foreground-700 font-mono">{v.registration}</span>
                      <span className="text-xs text-foreground-400">{[v.make, v.model].filter(Boolean).join(' ')}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <Button variant="primary" onClick={handleSave} loading={saving} className="w-full">
              {saved ? 'Saved!' : 'Save Changes'}
            </Button>
          </div>
        )}
      </main>
    </div>
  );
}