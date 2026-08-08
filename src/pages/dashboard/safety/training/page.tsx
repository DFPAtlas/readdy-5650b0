import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { PageLoading } from '@/components/feature/LoadingState';
import ErrorState from '@/components/feature/ErrorState';
import { listStaffTraining, listTrainingTypes, createTrainingRecord, verifyTrainingRecord, listGarageMembers } from '@/lib/dataClient';
import { TRAINING_VERIFICATION_LABELS } from '@/types/safety';
import { MOCK_STAFF_TRAINING, MOCK_TRAINING_TYPES } from '@/mocks/safetyData';
import type { StaffTrainingRecord, TrainingType } from '@/types/safety';

export default function SafetyTrainingPage() {
  const [records, setRecords] = useState<StaffTrainingRecord[]>([]);
  const [trainingTypes, setTrainingTypes] = useState<TrainingType[]>([]);
  const [members, setMembers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showAdd, setShowAdd] = useState(false);
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState({ trainingTypeId: '', memberId: '', provider: '', completedAt: '', expiresAt: '', notes: '' });

  useEffect(() => {
    Promise.all([
      listStaffTraining().then(d => d?.length ? d : MOCK_STAFF_TRAINING).catch(() => MOCK_STAFF_TRAINING),
      listTrainingTypes().then(d => d?.length ? d : MOCK_TRAINING_TYPES).catch(() => MOCK_TRAINING_TYPES),
      listGarageMembers('').catch(() => []),
    ])
      .then(([r, t, m]) => { setRecords(r); setTrainingTypes(t); setMembers(m); })
      .catch(() => { setRecords(MOCK_STAFF_TRAINING); setTrainingTypes(MOCK_TRAINING_TYPES); })
      .finally(() => setLoading(false));
  }, []);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!form.trainingTypeId || !form.memberId) return;
    setAdding(true);
    try {
      const r = await createTrainingRecord({ ...form });
      setRecords(prev => [r, ...prev]);
      setShowAdd(false);
      setForm({ trainingTypeId: '', memberId: '', provider: '', completedAt: '', expiresAt: '', notes: '' });
    } catch (err: any) { setError(err.message); }
    finally { setAdding(false); }
  }

  async function handleVerify(recordId: string) {
    try { await verifyTrainingRecord(recordId); setRecords(prev => prev.map(r => r.id === recordId ? { ...r, verificationStatus: 'verified' } : r)); } catch (err: any) { setError(err.message); }
  }

  const statusColor = (s: string) => s === 'verified' ? 'bg-green-100 text-green-700' : s === 'expired' ? 'bg-red-100 text-red-700' : s === 'renewal_due' ? 'bg-amber-100 text-amber-700' : 'bg-background-200 text-foreground-600';

  const expiringSoon = records.filter(r => r.expiresAt && new Date(r.expiresAt) <= new Date(Date.now() + 60 * 24 * 60 * 60 * 1000) && r.verificationStatus !== 'expired').length;

  if (loading) return <PageLoading />;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <Link to="/dashboard/safety" className="text-sm text-foreground-500 hover:text-foreground-700"><i className="ri-arrow-left-line mr-1"></i>Safety</Link>
          <h1 className="text-2xl font-bold text-foreground-950 font-heading">Training &amp; Competency</h1>
          <p className="text-sm text-foreground-500 mt-1">{records.length} training records — {expiringSoon} expiring within 60 days</p>
        </div>
        <button onClick={() => setShowAdd(true)} className="px-4 py-2 bg-primary-500 text-background-50 rounded-md text-sm font-medium hover:bg-primary-600 whitespace-nowrap">
          <i className="ri-add-line mr-1"></i>Record Training
        </button>
      </div>

      <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 text-sm text-amber-800">
        <i className="ri-information-line mr-1"></i>
        GarageFlow does not automatically declare a staff member legally incompetent based on training records. Expired or missing records may trigger configurable warnings or assignment blocks. A manager must review exceptions and record a reason.
      </div>

      {showAdd && (
        <div className="bg-background-50 border border-background-200 rounded-lg p-4">
          <form onSubmit={handleAdd} className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <select value={form.memberId} onChange={e => setForm(p => ({ ...p, memberId: e.target.value }))} className="px-3 py-2 border border-background-300 rounded-md text-sm" required>
                <option value="">Select staff member</option>
                {members.map((m: any) => <option key={m.id} value={m.id}>{m.displayName || m.userId}</option>)}
              </select>
              <select value={form.trainingTypeId} onChange={e => setForm(p => ({ ...p, trainingTypeId: e.target.value }))} className="px-3 py-2 border border-background-300 rounded-md text-sm" required>
                <option value="">Select training type</option>
                {trainingTypes.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
              </select>
            </div>
            <input value={form.provider} onChange={e => setForm(p => ({ ...p, provider: e.target.value }))} placeholder="Training provider" className="w-full px-3 py-2 border border-background-300 rounded-md text-sm" />
            <div className="grid grid-cols-2 gap-3">
              <input value={form.completedAt} onChange={e => setForm(p => ({ ...p, completedAt: e.target.value }))} type="date" className="px-3 py-2 border border-background-300 rounded-md text-sm" />
              <input value={form.expiresAt} onChange={e => setForm(p => ({ ...p, expiresAt: e.target.value }))} type="date" className="px-3 py-2 border border-background-300 rounded-md text-sm" />
            </div>
            <input value={form.notes} onChange={e => setForm(p => ({ ...p, notes: e.target.value }))} placeholder="Notes" className="w-full px-3 py-2 border border-background-300 rounded-md text-sm" />
            <div className="flex gap-2">
              <button type="submit" disabled={adding} className="px-4 py-2 bg-primary-500 text-background-50 rounded-md text-sm font-medium hover:bg-primary-600 whitespace-nowrap">{adding ? 'Adding...' : 'Add Record'}</button>
              <button type="button" onClick={() => setShowAdd(false)} className="px-4 py-2 border border-background-300 rounded-md text-sm text-foreground-600 hover:bg-background-100 whitespace-nowrap">Cancel</button>
            </div>
          </form>
        </div>
      )}

      <div className="bg-background-50 border border-background-200 rounded-lg overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-background-100 text-foreground-600 text-xs uppercase">
            <tr>
              <th className="text-left px-4 py-3">Staff</th>
              <th className="text-left px-4 py-3">Training</th>
              <th className="text-left px-4 py-3">Provider</th>
              <th className="text-left px-4 py-3">Completed</th>
              <th className="text-left px-4 py-3">Expires</th>
              <th className="text-left px-4 py-3">Status</th>
              <th className="text-right px-4 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {records.map(r => (
              <tr key={r.id} className={`border-t border-background-200 hover:bg-background-50 ${r.verificationStatus === 'expired' ? 'bg-red-50/30' : r.verificationStatus === 'renewal_due' ? 'bg-amber-50/30' : ''}`}>
                <td className="px-4 py-3 font-medium text-foreground-800">{r.memberName || r.memberId}</td>
                <td className="px-4 py-3 text-foreground-600">{r.trainingTypeName || r.trainingTypeId}</td>
                <td className="px-4 py-3 text-foreground-600">{r.provider || '—'}</td>
                <td className="px-4 py-3 text-foreground-600">{r.completedAt ? new Date(r.completedAt).toLocaleDateString('en-GB') : '—'}</td>
                <td className="px-4 py-3">{r.expiresAt ? <span className={new Date(r.expiresAt) < new Date() ? 'text-red-600 font-medium' : new Date(r.expiresAt) <= new Date(Date.now() + 60 * 24 * 60 * 60 * 1000) ? 'text-amber-600 font-medium' : 'text-foreground-600'}>{new Date(r.expiresAt).toLocaleDateString('en-GB')}</span> : <span className="text-foreground-400">—</span>}</td>
                <td className="px-4 py-3"><span className={`text-xs px-2 py-0.5 rounded-full ${statusColor(r.verificationStatus)}`}>{TRAINING_VERIFICATION_LABELS[r.verificationStatus] || r.verificationStatus}</span></td>
                <td className="px-4 py-3 text-right">
                  {r.verificationStatus === 'unverified' && (
                    <button onClick={() => handleVerify(r.id)} className="text-green-600 hover:text-green-800 text-xs font-medium whitespace-nowrap"><i className="ri-check-line mr-0.5"></i>Verify</button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}