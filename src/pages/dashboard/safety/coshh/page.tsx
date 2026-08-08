import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { PageLoading } from '@/components/feature/LoadingState';
import ErrorState from '@/components/feature/ErrorState';
import { listCOSHHSubstances, createCOSHHSubstance } from '@/lib/dataClient';
import { COSHH_STATUS_LABELS } from '@/types/safety';
import { MOCK_COSHH_SUBSTANCES } from '@/mocks/safetyData';
import type { COSHHSubstance } from '@/types/safety';

export default function COSHHPage() {
  const [substances, setSubstances] = useState<COSHHSubstance[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({ productName: '', manufacturer: '', useDescription: '', storageLocation: '', hazardSummary: '', requiredControls: '', requiredPPE: '' });

  useEffect(() => {
    listCOSHHSubstances()
      .then(d => setSubstances(d?.length ? d : MOCK_COSHH_SUBSTANCES))
      .catch(() => setSubstances(MOCK_COSHH_SUBSTANCES))
      .finally(() => setLoading(false));
  }, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!form.productName.trim()) return;
    setCreating(true);
    try {
      const s = await createCOSHHSubstance({ ...form, assessmentStatus: 'draft' });
      setSubstances(prev => [s, ...prev]);
      setShowCreate(false);
      setForm({ productName: '', manufacturer: '', useDescription: '', storageLocation: '', hazardSummary: '', requiredControls: '', requiredPPE: '' });
    } catch (err: any) { setError(err.message); }
    finally { setCreating(false); }
  }

  const reviewDue = substances.filter(s => s.reviewDate && new Date(s.reviewDate) < new Date()).length;

  if (loading) return <PageLoading />;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <Link to="/dashboard/safety" className="text-sm text-foreground-500 hover:text-foreground-700"><i className="ri-arrow-left-line mr-1"></i>Safety</Link>
          <h1 className="text-2xl font-bold text-foreground-950 font-heading">COSHH Register</h1>
          <p className="text-sm text-foreground-500 mt-1">Control of Substances Hazardous to Health — {substances.length} substances, {reviewDue} reviews overdue</p>
        </div>
        <button onClick={() => setShowCreate(true)} className="px-4 py-2 bg-primary-500 text-background-50 rounded-md text-sm font-medium hover:bg-primary-600 whitespace-nowrap">
          <i className="ri-add-line mr-1"></i>Add Substance
        </button>
      </div>

      <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 text-sm text-amber-800">
        <i className="ri-information-line mr-1"></i>
        A safety data sheet is supporting evidence and does not replace a workplace-specific COSHH assessment. Do not automatically interpret uploaded chemical documents as authoritative controls.
      </div>

      {showCreate && (
        <div className="bg-background-50 border border-background-200 rounded-lg p-4">
          <form onSubmit={handleCreate} className="space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <input value={form.productName} onChange={e => setForm(p => ({ ...p, productName: e.target.value }))} placeholder="Product name *" className="px-3 py-2 border border-background-300 rounded-md text-sm" required />
              <input value={form.manufacturer} onChange={e => setForm(p => ({ ...p, manufacturer: e.target.value }))} placeholder="Manufacturer" className="px-3 py-2 border border-background-300 rounded-md text-sm" />
            </div>
            <input value={form.useDescription} onChange={e => setForm(p => ({ ...p, useDescription: e.target.value }))} placeholder="How is it used?" className="w-full px-3 py-2 border border-background-300 rounded-md text-sm" />
            <input value={form.storageLocation} onChange={e => setForm(p => ({ ...p, storageLocation: e.target.value }))} placeholder="Storage location" className="w-full px-3 py-2 border border-background-300 rounded-md text-sm" />
            <textarea value={form.hazardSummary} onChange={e => setForm(p => ({ ...p, hazardSummary: e.target.value }))} placeholder="Hazard summary" rows={2} className="w-full px-3 py-2 border border-background-300 rounded-md text-sm" />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <textarea value={form.requiredControls} onChange={e => setForm(p => ({ ...p, requiredControls: e.target.value }))} placeholder="Required controls" rows={2} className="px-3 py-2 border border-background-300 rounded-md text-sm" />
              <input value={form.requiredPPE} onChange={e => setForm(p => ({ ...p, requiredPPE: e.target.value }))} placeholder="Required PPE" className="px-3 py-2 border border-background-300 rounded-md text-sm" />
            </div>
            <div className="flex gap-2">
              <button type="submit" disabled={creating} className="px-4 py-2 bg-primary-500 text-background-50 rounded-md text-sm font-medium hover:bg-primary-600 whitespace-nowrap">{creating ? 'Adding...' : 'Add Substance'}</button>
              <button type="button" onClick={() => setShowCreate(false)} className="px-4 py-2 border border-background-300 rounded-md text-sm text-foreground-600 hover:bg-background-100 whitespace-nowrap">Cancel</button>
            </div>
          </form>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {substances.map(s => (
          <Link key={s.id} to={`/dashboard/safety/coshh/${s.id}`} className={`bg-background-50 border rounded-lg p-4 hover:border-primary-300 transition-colors group cursor-pointer ${s.assessmentStatus === 'review_due' ? 'border-red-200 bg-red-50/50' : 'border-background-200'}`}>
            <div className="flex items-start justify-between">
              <h3 className="font-semibold text-foreground-900 group-hover:text-primary-700 transition-colors">{s.productName}</h3>
              <span className={`text-xs px-2 py-0.5 rounded-full ${s.assessmentStatus === 'approved' ? 'bg-green-100 text-green-700' : s.assessmentStatus === 'review_due' ? 'bg-red-100 text-red-700' : s.assessmentStatus === 'in_review' ? 'bg-amber-100 text-amber-700' : 'bg-background-200 text-foreground-600'}`}>
                {COSHH_STATUS_LABELS[s.assessmentStatus] || s.assessmentStatus}
              </span>
            </div>
            {s.manufacturer && <p className="text-sm text-foreground-500 mt-1">{s.manufacturer}</p>}
            {s.storageLocation && <p className="text-xs text-foreground-400 mt-1"><i className="ri-map-pin-line mr-0.5"></i>{s.storageLocation}</p>}
            <div className="flex items-center gap-3 mt-2 text-xs text-foreground-400">
              {s.reviewDate && <span className={new Date(s.reviewDate) < new Date() ? 'text-red-600 font-medium' : ''}>Review: {new Date(s.reviewDate).toLocaleDateString('en-GB')}</span>}
              {s.assessmentDate && <span>Assessed: {new Date(s.assessmentDate).toLocaleDateString('en-GB')}</span>}
            </div>
            {s.hazardSummary && <p className="text-xs text-foreground-500 mt-2 line-clamp-2">{s.hazardSummary}</p>}
          </Link>
        ))}
      </div>
    </div>
  );
}