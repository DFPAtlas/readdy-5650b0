import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { PageLoading } from '@/components/feature/LoadingState';
import ErrorState from '@/components/feature/ErrorState';
import { listRiskAssessments, createRiskAssessment } from '@/lib/dataClient';
import { RISK_ASSESSMENT_STATUS_LABELS, RISK_ACTIVITY_LABELS } from '@/types/safety';
import { MOCK_RISK_ASSESSMENTS } from '@/mocks/safetyData';
import type { RiskAssessment } from '@/types/safety';

export default function RiskAssessmentsPage() {
  const [assessments, setAssessments] = useState<RiskAssessment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({ title: '', activityType: 'general_workshop' as string, locationDescription: '' });

  useEffect(() => {
    listRiskAssessments()
      .then(d => setAssessments(d?.length ? d : MOCK_RISK_ASSESSMENTS))
      .catch(() => setAssessments(MOCK_RISK_ASSESSMENTS))
      .finally(() => setLoading(false));
  }, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!form.title.trim()) return;
    setCreating(true);
    try {
      const r = await createRiskAssessment({ title: form.title, activityType: form.activityType, locationDescription: form.locationDescription, assessmentDate: new Date().toISOString().split('T')[0] });
      setAssessments(prev => [r, ...prev]);
      setShowCreate(false);
      setForm({ title: '', activityType: 'general_workshop', locationDescription: '' });
    } catch (err: any) { setError(err.message); }
    finally { setCreating(false); }
  }

  const statusClass = (status: string) => {
    if (status === 'approved' || status === 'published') return 'bg-green-100 text-green-700';
    if (status === 'in_review') return 'bg-amber-100 text-amber-700';
    if (status === 'draft') return 'bg-background-200 text-foreground-600';
    if (status === 'superseded') return 'bg-background-200 text-foreground-500';
    return 'bg-background-200 text-foreground-600';
  };

  if (loading) return <PageLoading />;
  if (error) return <ErrorState message={error} onRetry={() => window.location.reload()} />;

  const assessmentsDueReview = assessments.filter(a => a.reviewDate && new Date(a.reviewDate) <= new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)).length;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <Link to="/dashboard/safety" className="text-sm text-foreground-500 hover:text-foreground-700"><i className="ri-arrow-left-line mr-1"></i>Safety</Link>
          <h1 className="text-2xl font-bold text-foreground-950 font-heading">Risk Assessments</h1>
          <p className="text-sm text-foreground-500 mt-1">Manage workplace risk assessments and hazard controls — {assessments.length} assessments, {assessmentsDueReview} due review</p>
        </div>
        <button onClick={() => setShowCreate(true)} className="px-4 py-2 bg-primary-500 text-background-50 rounded-md text-sm font-medium hover:bg-primary-600 transition-colors whitespace-nowrap">
          <i className="ri-add-line mr-1"></i>New Assessment
        </button>
      </div>

      <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 text-sm text-amber-800">
        <i className="ri-information-line mr-1"></i>
        A risk assessment created from a template is not automatically suitable for your workshop. Each assessment must be reviewed and tailored to your specific operations. A numerical score alone does not determine whether a risk is acceptable.
      </div>

      {showCreate && (
        <div className="bg-background-50 border border-background-200 rounded-lg p-4">
          <form onSubmit={handleCreate} className="space-y-3">
            <input value={form.title} onChange={e => setForm(p => ({ ...p, title: e.target.value }))} placeholder="Assessment title" className="w-full px-3 py-2 border border-background-300 rounded-md text-sm" required />
            <select value={form.activityType} onChange={e => setForm(p => ({ ...p, activityType: e.target.value }))} className="w-full px-3 py-2 border border-background-300 rounded-md text-sm">
              {Object.entries(RISK_ACTIVITY_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
            <input value={form.locationDescription} onChange={e => setForm(p => ({ ...p, locationDescription: e.target.value }))} placeholder="Location (optional)" className="w-full px-3 py-2 border border-background-300 rounded-md text-sm" />
            <div className="flex gap-2">
              <button type="submit" disabled={creating} className="px-4 py-2 bg-primary-500 text-background-50 rounded-md text-sm font-medium hover:bg-primary-600 whitespace-nowrap">{creating ? 'Creating...' : 'Create'}</button>
              <button type="button" onClick={() => setShowCreate(false)} className="px-4 py-2 border border-background-300 rounded-md text-sm text-foreground-600 hover:bg-background-100 whitespace-nowrap">Cancel</button>
            </div>
          </form>
        </div>
      )}

      <div className="bg-background-50 border border-background-200 rounded-lg overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-background-100 text-foreground-600 text-xs uppercase">
            <tr>
              <th className="text-left px-4 py-3">Title</th>
              <th className="text-left px-4 py-3">Type</th>
              <th className="text-left px-4 py-3">Status</th>
              <th className="text-left px-4 py-3">Version</th>
              <th className="text-left px-4 py-3">Review Date</th>
              <th className="text-left px-4 py-3">Approved By</th>
              <th className="text-right px-4 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {assessments.map(a => (
              <tr key={a.id} className="border-t border-background-200 hover:bg-background-50">
                <td className="px-4 py-3 font-medium text-foreground-800 max-w-xs truncate">{a.title}</td>
                <td className="px-4 py-3 text-foreground-600 text-xs">{RISK_ACTIVITY_LABELS[a.activityType] || a.activityType}</td>
                <td className="px-4 py-3">
                  <span className={`text-xs px-2 py-0.5 rounded-full ${statusClass(a.status)}`}>
                    {RISK_ASSESSMENT_STATUS_LABELS[a.status] || a.status}
                  </span>
                </td>
                <td className="px-4 py-3 text-foreground-600">v{a.version}</td>
                <td className="px-4 py-3">
                  {a.reviewDate ? (
                    <span className={new Date(a.reviewDate) < new Date() ? 'text-red-600 font-medium' : 'text-foreground-600'}>
                      {new Date(a.reviewDate).toLocaleDateString('en-GB')}
                    </span>
                  ) : '—'}
                </td>
                <td className="px-4 py-3 text-foreground-600">{a.approvedByName || '—'}</td>
                <td className="px-4 py-3 text-right">
                  <Link to={`/dashboard/safety/risk-assessments/${a.id}`} className="text-primary-600 hover:text-primary-800 text-sm font-medium whitespace-nowrap">View</Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}