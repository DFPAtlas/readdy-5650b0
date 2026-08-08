import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { PageLoading } from '@/components/feature/LoadingState';
import ErrorState from '@/components/feature/ErrorState';
import { getRiskAssessment, addRiskHazard, updateRiskHazard, updateRiskAssessment } from '@/lib/dataClient';
import { RISK_ASSESSMENT_STATUS_LABELS, RISK_ACTIVITY_LABELS, LIKELIHOOD_LABELS, SEVERITY_LABELS, RISK_HAZARD_STATUSES, riskRating, RISK_BAND_LABELS, RISK_BAND_COLORS } from '@/types/safety';
import { MOCK_RISK_ASSESSMENTS, MOCK_RISK_HAZARDS } from '@/mocks/safetyData';
import type { RiskAssessment, RiskAssessmentHazard } from '@/types/safety';

export default function RiskAssessmentDetailPage() {
  const { assessmentId } = useParams<{ assessmentId: string }>();
  const [assessment, setAssessment] = useState<RiskAssessment | null>(null);
  const [hazards, setHazards] = useState<RiskAssessmentHazard[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showAddHazard, setShowAddHazard] = useState(false);
  const [hazardForm, setHazardForm] = useState({ hazard: '', peopleAtRisk: '', existingControls: '', initialLikelihood: 'possible', initialSeverity: 'moderate', furtherControls: '' });
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    if (!assessmentId) return;
    getRiskAssessment(assessmentId)
      .then(d => {
        if (d?.assessment) {
          setAssessment(d.assessment);
          setHazards(d.hazards || []);
        } else {
          const mock = MOCK_RISK_ASSESSMENTS.find(a => a.id === assessmentId);
          setAssessment(mock || null);
          setHazards(MOCK_RISK_HAZARDS[assessmentId] || []);
        }
      })
      .catch(() => {
        const mock = MOCK_RISK_ASSESSMENTS.find(a => a.id === assessmentId);
        setAssessment(mock || null);
        setHazards(MOCK_RISK_HAZARDS[assessmentId] || []);
      })
      .finally(() => setLoading(false));
  }, [assessmentId]);

  async function handleAddHazard(e: React.FormEvent) {
    e.preventDefault();
    if (!hazardForm.hazard.trim()) return;
    setAdding(true);
    try {
      const h = await addRiskHazard({ assessmentId: assessmentId!, ...hazardForm });
      setHazards(prev => [...prev, h]);
      setShowAddHazard(false);
      setHazardForm({ hazard: '', peopleAtRisk: '', existingControls: '', initialLikelihood: 'possible', initialSeverity: 'moderate', furtherControls: '' });
    } catch (err: any) { setError(err.message); }
    finally { setAdding(false); }
  }

  async function handleApprove() {
    if (!assessmentId) return;
    try {
      await updateRiskAssessment(assessmentId, { status: 'approved' });
      setAssessment(prev => prev ? { ...prev, status: 'approved' } : null);
    } catch (err: any) { setError(err.message); }
  }

  async function handleUpdateHazardStatus(hazardId: string, status: string) {
    try {
      await updateRiskHazard(hazardId, { status });
      setHazards(prev => prev.map(h => h.id === hazardId ? { ...h, status: status as any } : h));
    } catch (err: any) { setError(err.message); }
  }

  if (loading) return <PageLoading />;
  if (!assessment) return <ErrorState message="Assessment not found." />;

  const isReviewOverdue = assessment.reviewDate && new Date(assessment.reviewDate) < new Date();

  return (
    <div className="space-y-5">
      <div>
        <Link to="/dashboard/safety/risk-assessments" className="text-sm text-foreground-500 hover:text-foreground-700"><i className="ri-arrow-left-line mr-1"></i>Risk Assessments</Link>
        <div className="flex items-center justify-between mt-1">
          <div>
            <h1 className="text-2xl font-bold text-foreground-950 font-heading">{assessment.title}</h1>
            <p className="text-sm text-foreground-500">
              {RISK_ACTIVITY_LABELS[assessment.activityType] || assessment.activityType}{' '}
              — v{assessment.version}{' '}
              — <span className="font-medium">{RISK_ASSESSMENT_STATUS_LABELS[assessment.status]}</span>
              {isReviewOverdue && <span className="text-red-600 ml-1">— Review overdue</span>}
            </p>
          </div>
          <div className="flex gap-2">
            {['draft', 'in_review'].includes(assessment.status) && (
              <button onClick={handleApprove} className="px-4 py-2 bg-green-600 text-white rounded-md text-sm font-medium hover:bg-green-700 whitespace-nowrap">
                <i className="ri-check-line mr-1"></i>Approve
              </button>
            )}
            <button onClick={() => setShowAddHazard(true)} className="px-4 py-2 bg-primary-500 text-background-50 rounded-md text-sm font-medium hover:bg-primary-600 whitespace-nowrap">
              <i className="ri-add-line mr-1"></i>Add Hazard
            </button>
          </div>
        </div>
      </div>

      {assessment.locationDescription && (
        <div className="bg-background-50 border border-background-200 rounded-lg p-4">
          <div className="flex items-center gap-4 text-sm">
            <span className="text-foreground-600"><i className="ri-map-pin-line mr-1 text-foreground-400"></i><strong>Location:</strong> {assessment.locationDescription}</span>
            {assessment.reviewDate && (
              <span className={isReviewOverdue ? 'text-red-600 font-medium' : 'text-foreground-600'}>
                <i className="ri-calendar-check-line mr-1 text-foreground-400"></i><strong>Review:</strong> {new Date(assessment.reviewDate).toLocaleDateString('en-GB')}
              </span>
            )}
            {assessment.createdByName && <span className="text-foreground-500"><i className="ri-user-line mr-1 text-foreground-400"></i>Created by {assessment.createdByName}</span>}
          </div>
        </div>
      )}

      {showAddHazard && (
        <div className="bg-background-50 border border-background-200 rounded-lg p-4">
          <h3 className="font-semibold text-foreground-900 mb-3">Add Hazard</h3>
          <form onSubmit={handleAddHazard} className="space-y-3">
            <input value={hazardForm.hazard} onChange={e => setHazardForm(p => ({ ...p, hazard: e.target.value }))} placeholder="Describe the hazard" className="w-full px-3 py-2 border border-background-300 rounded-md text-sm" required />
            <input value={hazardForm.peopleAtRisk} onChange={e => setHazardForm(p => ({ ...p, peopleAtRisk: e.target.value }))} placeholder="People at risk" className="w-full px-3 py-2 border border-background-300 rounded-md text-sm" />
            <textarea value={hazardForm.existingControls} onChange={e => setHazardForm(p => ({ ...p, existingControls: e.target.value }))} placeholder="Existing controls" rows={2} className="w-full px-3 py-2 border border-background-300 rounded-md text-sm" />
            <div className="grid grid-cols-2 gap-3">
              <select value={hazardForm.initialLikelihood} onChange={e => setHazardForm(p => ({ ...p, initialLikelihood: e.target.value }))} className="px-3 py-2 border border-background-300 rounded-md text-sm">
                {Object.entries(LIKELIHOOD_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
              <select value={hazardForm.initialSeverity} onChange={e => setHazardForm(p => ({ ...p, initialSeverity: e.target.value }))} className="px-3 py-2 border border-background-300 rounded-md text-sm">
                {Object.entries(SEVERITY_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </div>
            <textarea value={hazardForm.furtherControls} onChange={e => setHazardForm(p => ({ ...p, furtherControls: e.target.value }))} placeholder="Further controls required" rows={2} className="w-full px-3 py-2 border border-background-300 rounded-md text-sm" />
            <div className="flex gap-2">
              <button type="submit" disabled={adding} className="px-4 py-2 bg-primary-500 text-background-50 rounded-md text-sm font-medium hover:bg-primary-600 whitespace-nowrap">{adding ? 'Adding...' : 'Add Hazard'}</button>
              <button type="button" onClick={() => setShowAddHazard(false)} className="px-4 py-2 border border-background-300 rounded-md text-sm text-foreground-600 hover:bg-background-100 whitespace-nowrap">Cancel</button>
            </div>
          </form>
        </div>
      )}

      <div className="space-y-3">
        <h2 className="font-semibold text-foreground-900">Hazards ({hazards.length})</h2>
        {hazards.length === 0 ? (
          <p className="text-sm text-foreground-400 py-4">No hazards recorded yet. Add the first hazard to begin the risk assessment.</p>
        ) : (
          hazards.map(h => {
            const initialRating = riskRating(h.initialLikelihood, h.initialSeverity);
            const residualRating = h.residualLikelihood && h.residualSeverity ? riskRating(h.residualLikelihood, h.residualSeverity) : null;
            const improved = residualRating && residualRating.score < initialRating.score;
            return (
              <div key={h.id} className={`bg-background-50 border rounded-lg p-4 ${initialRating.band === 'very_high' ? 'border-red-200 bg-red-50/20' : initialRating.band === 'high' ? 'border-orange-200 bg-orange-50/20' : 'border-background-200'}`}>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <h3 className="font-medium text-foreground-900">{h.hazard}</h3>
                    {h.peopleAtRisk && <p className="text-sm text-foreground-600 mt-1"><strong>At risk:</strong> {h.peopleAtRisk}</p>}
                    {h.existingControls && <p className="text-sm text-foreground-500 mt-1"><strong>Existing controls:</strong> {h.existingControls}</p>}
                    {h.furtherControls && <p className="text-sm text-primary-700 mt-2 bg-primary-50 p-2 rounded-md"><strong>Further controls:</strong> {h.furtherControls}</p>}
                    {h.responsibleName && h.targetDate && (
                      <p className="text-xs text-foreground-400 mt-2">Responsible: {h.responsibleName} — Target: {new Date(h.targetDate).toLocaleDateString('en-GB')}</p>
                    )}
                  </div>
                  <div className="flex flex-col items-end gap-2 flex-shrink-0">
                    <div className="flex items-center gap-1.5">
                      <span className={`text-xs px-2 py-0.5 rounded-full ${RISK_BAND_COLORS[initialRating.band]}`}>
                        Initial: {initialRating.score} ({RISK_BAND_LABELS[initialRating.band]})
                      </span>
                      {residualRating && (
                        <span className={`text-xs px-2 py-0.5 rounded-full ${RISK_BAND_COLORS[residualRating.band]}`}>
                          Residual: {residualRating.score} ({RISK_BAND_LABELS[residualRating.band]})
                        </span>
                      )}
                    </div>
                    {improved && <span className="text-xs text-green-600"><i className="ri-arrow-down-line mr-0.5"></i>Risk reduced</span>}
                    <select value={h.status} onChange={e => handleUpdateHazardStatus(h.id, e.target.value)} className="text-xs px-2 py-1 border border-background-300 rounded-md mt-1">
                      {RISK_HAZARD_STATUSES.map(s => <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>)}
                    </select>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}