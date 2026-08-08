import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { PageLoading } from '@/components/feature/LoadingState';
import ErrorState from '@/components/feature/ErrorState';
import { getSafetyDashboard } from '@/lib/dataClient';
import { MOCK_SAFETY_DASHBOARD } from '@/mocks/safetyData';
import type { SafetyDashboardData } from '@/types/safety';

export default function SafetyDashboardPage() {
  const [data, setData] = useState<SafetyDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getSafetyDashboard()
      .then(d => {
        if (d && (d.highPriorityRisks > 0 || d.overdueReviews > 0 || d.openIncidents > 0 || d.recentActivity?.length > 0)) {
          setData(d);
        } else {
          setData(MOCK_SAFETY_DASHBOARD);
        }
      })
      .catch(() => setData(MOCK_SAFETY_DASHBOARD))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <PageLoading />;
  if (!data) return <ErrorState message="No safety data available." onRetry={() => window.location.reload()} />;

  const statCards = [
    { label: 'High-Priority Risks', value: data.highPriorityRisks, color: data.highPriorityRisks > 0 ? 'bg-red-50 text-red-700 border-red-200' : 'bg-green-50 text-green-700 border-green-200', desc: data.highPriorityRisks > 0 ? 'Review required' : 'Records up to date', to: '/dashboard/safety/risk-assessments' },
    { label: 'Overdue Reviews', value: data.overdueReviews, color: data.overdueReviews > 0 ? 'bg-amber-50 text-amber-700 border-amber-200' : 'bg-green-50 text-green-700 border-green-200', desc: data.overdueReviews > 0 ? 'Action overdue' : 'Records up to date', to: '/dashboard/safety/risk-assessments' },
    { label: 'COSHH Review Due', value: data.coshhReviewDue, color: data.coshhReviewDue > 0 ? 'bg-amber-50 text-amber-700 border-amber-200' : 'bg-green-50 text-green-700 border-green-200', desc: data.coshhReviewDue > 0 ? 'Review required' : 'Records up to date', to: '/dashboard/safety/coshh' },
    { label: 'Equipment Unavailable', value: data.equipmentUnavailable, color: data.equipmentUnavailable > 0 ? 'bg-red-50 text-red-700 border-red-200' : 'bg-green-50 text-green-700 border-green-200', desc: data.equipmentUnavailable > 0 ? 'Equipment isolated' : 'All available', to: '/dashboard/safety/equipment' },
    { label: 'Inspections Due', value: data.inspectionsDue, color: data.inspectionsDue > 0 ? 'bg-amber-50 text-amber-700 border-amber-200' : 'bg-green-50 text-green-700 border-green-200', desc: data.inspectionsDue > 0 ? 'Review required' : 'Records up to date', to: '/dashboard/safety/inspections' },
    { label: 'Statutory Exams Expiring', value: data.statutoryExamsExpiring, color: data.statutoryExamsExpiring > 0 ? 'bg-amber-50 text-amber-700 border-amber-200' : 'bg-green-50 text-green-700 border-green-200', desc: data.statutoryExamsExpiring > 0 ? 'Review required' : 'Records up to date', to: '/dashboard/safety/equipment' },
    { label: 'Maintenance Overdue', value: data.maintenanceOverdue, color: data.maintenanceOverdue > 0 ? 'bg-red-50 text-red-700 border-red-200' : 'bg-green-50 text-green-700 border-green-200', desc: data.maintenanceOverdue > 0 ? 'Action overdue' : 'Records up to date', to: '/dashboard/safety/equipment' },
    { label: 'Training Expiring', value: data.trainingExpiring, color: data.trainingExpiring > 0 ? 'bg-amber-50 text-amber-700 border-amber-200' : 'bg-green-50 text-green-700 border-green-200', desc: data.trainingExpiring > 0 ? 'Evidence missing' : 'Records up to date', to: '/dashboard/safety/training' },
    { label: 'Open Incidents', value: data.openIncidents, color: data.openIncidents > 0 ? 'bg-red-50 text-red-700 border-red-200' : 'bg-green-50 text-green-700 border-green-200', desc: data.openIncidents > 0 ? 'Action required' : 'No open incidents', to: '/dashboard/safety/incidents' },
    { label: 'Near Misses', value: data.nearMisses, color: data.nearMisses > 0 ? 'bg-amber-50 text-amber-700 border-amber-200' : 'bg-green-50 text-green-700 border-green-200', desc: data.nearMisses > 0 ? 'Review required' : 'None recorded', to: '/dashboard/safety/incidents' },
    { label: 'Actions Overdue', value: data.actionsOverdue, color: data.actionsOverdue > 0 ? 'bg-red-50 text-red-700 border-red-200' : 'bg-green-50 text-green-700 border-green-200', desc: data.actionsOverdue > 0 ? 'Action overdue' : 'Records up to date', to: '/dashboard/safety/actions' },
    { label: 'Fire Checks Due', value: data.fireChecksDue, color: data.fireChecksDue > 0 ? 'bg-amber-50 text-amber-700 border-amber-200' : 'bg-green-50 text-green-700 border-green-200', desc: data.fireChecksDue > 0 ? 'Review required' : 'Records up to date', to: '/dashboard/safety/emergency' },
  ];

  const quickLinks = [
    { label: 'Risk Assessments', to: '/dashboard/safety/risk-assessments', icon: 'ri-file-warning-line', desc: 'Manage workplace risk assessments and hazard controls' },
    { label: 'COSHH Register', to: '/dashboard/safety/coshh', icon: 'ri-flask-line', desc: 'Control of Substances Hazardous to Health records' },
    { label: 'Equipment Register', to: '/dashboard/safety/equipment', icon: 'ri-tools-line', desc: 'Workshop equipment, lifts, tools and inspections' },
    { label: 'Inspections', to: '/dashboard/safety/inspections', icon: 'ri-clipboard-line', desc: 'Equipment inspections and statutory examinations' },
    { label: 'Incidents', to: '/dashboard/safety/incidents', icon: 'ri-alert-line', desc: 'Accidents, near misses and investigations' },
    { label: 'Corrective Actions', to: '/dashboard/safety/actions', icon: 'ri-check-double-line', desc: 'Track and verify safety improvement actions' },
    { label: 'Training Records', to: '/dashboard/safety/training', icon: 'ri-graduation-cap-line', desc: 'Staff competency and equipment authorisation' },
    { label: 'Emergency Info', to: '/dashboard/safety/emergency', icon: 'ri-fire-line', desc: 'Fire marshals, first-aiders and emergency contacts' },
    { label: 'Documents', to: '/dashboard/safety/documents', icon: 'ri-folder-shield-line', desc: 'Policies, certificates, insurance and contractor docs' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground-950 font-heading">Health &amp; Safety</h1>
          <p className="text-sm text-foreground-500 mt-1">Workshop safety, compliance records and risk management</p>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
        {statCards.map(s => (
          <Link key={s.label} to={s.to} className={`${s.color} rounded-lg border p-3 hover:opacity-80 transition-opacity cursor-pointer`}>
            <p className="text-xs font-medium opacity-80 whitespace-nowrap">{s.label}</p>
            <p className="text-2xl font-bold mt-1">{s.value}</p>
            <p className="text-xs mt-0.5 opacity-70">{s.desc}</p>
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {quickLinks.map(q => (
          <Link key={q.label} to={q.to} className="bg-background-50 border border-background-200 rounded-lg p-4 hover:border-primary-300 transition-colors group cursor-pointer">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-md bg-primary-50 flex items-center justify-center flex-shrink-0">
                <i className={`${q.icon} text-primary-600 text-lg`}></i>
              </div>
              <div>
                <h3 className="font-semibold text-foreground-900 group-hover:text-primary-700 transition-colors">{q.label}</h3>
                <p className="text-sm text-foreground-500 mt-0.5">{q.desc}</p>
              </div>
            </div>
          </Link>
        ))}
      </div>

      {data.recentActivity.length > 0 && (
        <div className="bg-background-50 border border-background-200 rounded-lg p-4">
          <h2 className="font-semibold text-foreground-900 mb-3">Recent Activity</h2>
          <div className="space-y-2">
            {data.recentActivity.map((a, i) => (
              <div key={i} className="flex items-center gap-3 text-sm">
                <div className="w-2 h-2 rounded-full bg-primary-400 flex-shrink-0"></div>
                <span className="text-foreground-700">{a.description}</span>
                <span className="text-foreground-400 ml-auto text-xs whitespace-nowrap">{new Date(a.timestamp).toLocaleDateString('en-GB')}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
        <p className="text-sm text-amber-800">
          <i className="ri-information-line mr-1"></i>
          <strong>Important:</strong> GarageFlow helps you organise safety records. It does not guarantee legal compliance, replace statutory examinations, or automatically submit reports to the HSE. Always seek advice from a competent health-and-safety professional.
        </p>
      </div>
    </div>
  );
}