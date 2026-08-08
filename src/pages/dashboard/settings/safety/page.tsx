import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { PageLoading } from '@/components/feature/LoadingState';
import ErrorState from '@/components/feature/ErrorState';
import { listTrainingTypes } from '@/lib/dataClient';
import { MOCK_TRAINING_TYPES } from '@/mocks/safetyData';

export default function SafetySettingsPage() {
  const [trainingTypes, setTrainingTypes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    listTrainingTypes()
      .then(d => setTrainingTypes(d?.length ? d : MOCK_TRAINING_TYPES))
      .catch(() => setTrainingTypes(MOCK_TRAINING_TYPES))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <PageLoading />;
  if (error) return <ErrorState message={error} onRetry={() => window.location.reload()} />;

  return (
    <div className="space-y-6">
      <div>
        <Link to="/dashboard/safety" className="text-sm text-foreground-500 hover:text-foreground-700"><i className="ri-arrow-left-line mr-1"></i>Safety</Link>
        <h1 className="text-2xl font-bold text-foreground-950 font-heading">Safety Settings</h1>
        <p className="text-sm text-foreground-500 mt-1">Configure training types, checklist templates and review intervals</p>
      </div>

      <div className="bg-background-50 border border-background-200 rounded-lg p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-foreground-900">Training Types</h2>
          <button className="px-3 py-1.5 border border-background-300 rounded-md text-sm text-foreground-600 hover:bg-background-100 whitespace-nowrap">
            <i className="ri-add-line mr-1"></i>Add Type
          </button>
        </div>
        <div className="space-y-1">
          {trainingTypes.map((t: any) => (
            <div key={t.id} className="flex items-center justify-between py-2.5 border-t border-background-200 text-sm">
              <div className="flex items-center gap-3">
                <span className="font-medium text-foreground-800">{t.name}</span>
                {t.description && <span className="text-foreground-500 text-xs hidden md:inline">— {t.description}</span>}
              </div>
              <div className="flex items-center gap-2 text-xs flex-wrap">
                {t.renewalRequired && (
                  <span className="bg-amber-50 text-amber-700 border border-amber-200 px-2 py-0.5 rounded-full whitespace-nowrap">
                    Renewal: {t.defaultValidityMonths ? `${t.defaultValidityMonths} months` : 'Required'}
                  </span>
                )}
                {t.evidenceRequired && (
                  <span className="bg-background-100 text-foreground-600 border border-background-200 px-2 py-0.5 rounded-full whitespace-nowrap">
                    Evidence required
                  </span>
                )}
                <span className={`px-2 py-0.5 rounded-full text-xs whitespace-nowrap ${t.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-background-200 text-foreground-500'}`}>
                  {t.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-background-50 border border-background-200 rounded-lg p-5">
        <h2 className="font-semibold text-foreground-900 mb-4">Quick Links</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {[
            { label: 'Risk Assessments', to: '/dashboard/safety/risk-assessments', icon: 'ri-file-warning-line' },
            { label: 'COSHH Register', to: '/dashboard/safety/coshh', icon: 'ri-flask-line' },
            { label: 'Equipment Register', to: '/dashboard/safety/equipment', icon: 'ri-tools-line' },
            { label: 'Training Records', to: '/dashboard/safety/training', icon: 'ri-graduation-cap-line' },
            { label: 'Incidents', to: '/dashboard/safety/incidents', icon: 'ri-alert-line' },
            { label: 'Corrective Actions', to: '/dashboard/safety/actions', icon: 'ri-check-double-line' },
            { label: 'Emergency Info', to: '/dashboard/safety/emergency', icon: 'ri-fire-line' },
            { label: 'Safety Documents', to: '/dashboard/safety/documents', icon: 'ri-folder-shield-line' },
          ].map(l => (
            <Link key={l.to} to={l.to} className="flex items-center gap-2 text-sm text-primary-600 hover:text-primary-800 p-2 rounded-md hover:bg-primary-50 transition-colors">
              <i className={l.icon}></i>{l.label}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}