import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getCallDetail } from '@/lib/dataClient';
import type { CallDetailData, CallTranscriptSegment, ReceptionistAction } from '@/types';
import { CALL_STATUS_LABELS, CALL_OUTCOME_LABELS } from '@/types';
import { PageLoading } from '@/components/feature/LoadingState';
import ErrorState from '@/components/feature/ErrorState';

export default function CallDetailPage() {
  const { callId } = useParams<{ callId: string }>();
  const [data, setData] = useState<CallDetailData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'transcript' | 'actions' | 'escalation'>('transcript');

  useEffect(() => {
    async function load() {
      if (!callId) return;
      try {
        setLoading(true);
        const detail = await getCallDetail(callId);
        setData(detail);
        setError(null);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [callId]);

  if (loading) return <PageLoading />;
  if (error) return <ErrorState message={error} onRetry={() => window.location.reload()} />;
  if (!data) return <ErrorState message="Call not found" />;

  const { call, transcript, actions, escalation, recording } = data;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <Link to="/dashboard/receptionist/calls" className="text-sm text-primary-600 hover:text-primary-700 font-medium mb-2 inline-block">
            <i className="ri-arrow-left-line mr-1"></i>Back to Calls
          </Link>
          <h1 className="text-2xl font-bold text-foreground-950 font-heading">Call Detail</h1>
        </div>
        {call.outcome && (
          <span className="inline-flex items-center px-3 py-1.5 rounded-full text-sm font-medium bg-background-100 text-foreground-700">
            {CALL_OUTCOME_LABELS[call.outcome] || call.outcome}
          </span>
        )}
      </div>

      {/* Call Info Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <InfoCard label="Caller" value={call.callerNumberNormalised || 'Unknown'} icon="ri-phone-line" />
        <InfoCard label="Status" value={CALL_STATUS_LABELS[call.status] || call.status} icon="ri-signal-tower-line" />
        <InfoCard label="Duration" value={call.durationSeconds ? `${Math.floor(call.durationSeconds / 60)}m ${call.durationSeconds % 60}s` : '—'} icon="ri-timer-line" />
        <InfoCard label="Started" value={call.startedAt ? new Date(call.startedAt).toLocaleString('en-GB') : '—'} icon="ri-calendar-line" />
      </div>

      {/* AI Summary */}
      {call.summary && (
        <div className="bg-accent-50 border border-accent-200 rounded-xl p-5">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-full bg-accent-100 flex items-center justify-center flex-shrink-0 mt-0.5">
              <i className="ri-robot-2-line text-accent-600"></i>
            </div>
            <div>
              <p className="text-xs font-medium text-accent-600 uppercase mb-1">AI-Generated Summary</p>
              <p className="text-sm text-foreground-800">{call.summary}</p>
              {call.sentimentLabel && (
                <span className="inline-flex items-center mt-2 px-2 py-0.5 rounded-full text-xs font-medium bg-accent-100 text-accent-700 capitalize">
                  Sentiment: {call.sentimentLabel}
                </span>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-1 bg-background-100 rounded-lg p-1">
        {(['transcript', 'actions', 'escalation'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`flex-1 py-2 px-3 rounded-md text-sm font-medium transition-colors whitespace-nowrap ${activeTab === tab ? 'bg-background-50 text-foreground-950 shadow-sm' : 'text-foreground-500 hover:text-foreground-700'}`}
          >
            {tab === 'transcript' ? 'Transcript' : tab === 'actions' ? `Actions (${actions.length})` : 'Escalation'}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === 'transcript' && (
        <div className="bg-background-50 border border-background-200 rounded-xl p-5 space-y-4 max-h-[500px] overflow-y-auto">
          {transcript.length === 0 ? (
            <p className="text-foreground-500 text-sm text-center py-8">No transcript available</p>
          ) : (
            transcript.map((seg: CallTranscriptSegment) => (
              <div key={seg.id} className={`flex gap-3 ${seg.speaker === 'assistant' ? 'justify-start' : 'justify-end'}`}>
                <div className={`max-w-[70%] rounded-lg px-4 py-2.5 text-sm ${seg.speaker === 'assistant' ? 'bg-background-100 text-foreground-800' : 'bg-primary-50 text-foreground-800'}`}>
                  <p className="text-xs font-medium text-foreground-400 mb-1 capitalize">{seg.speaker}</p>
                  <p>{seg.text}</p>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {activeTab === 'actions' && (
        <div className="bg-background-50 border border-background-200 rounded-xl overflow-hidden">
          {actions.length === 0 ? (
            <p className="text-foreground-500 text-sm text-center py-8">No tool actions recorded</p>
          ) : (
            <div className="divide-y divide-background-200">
              {actions.map((action: ReceptionistAction) => (
                <div key={action.id} className="px-5 py-4">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-secondary-50 flex items-center justify-center">
                      <i className="ri-tools-line text-secondary-600"></i>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-foreground-900">{action.actionType}</p>
                      <p className="text-xs text-foreground-500">
                        Status: {action.status} {action.requiresReview ? '(needs review)' : ''}
                      </p>
                    </div>
                  </div>
                  {action.trustedResult && (
                    <pre className="mt-2 p-3 bg-background-100 rounded text-xs text-foreground-600 overflow-x-auto">{JSON.stringify(action.trustedResult, null, 2)}</pre>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'escalation' && (
        <div className="bg-background-50 border border-background-200 rounded-xl p-5">
          {escalation ? (
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-full bg-red-50 flex items-center justify-center flex-shrink-0">
                  <i className="ri-alert-line text-red-600 text-lg"></i>
                </div>
                <div>
                  <p className="text-sm font-semibold text-foreground-950">
                    {escalation.priority.charAt(0).toUpperCase() + escalation.priority.slice(1)} Priority
                  </p>
                  <p className="text-sm text-foreground-700 mt-1">{escalation.reason}</p>
                  <div className="flex items-center gap-3 mt-2">
                    <span className="inline-flex px-2 py-0.5 rounded-full text-xs font-medium bg-background-100 text-foreground-600">{escalation.status}</span>
                    {escalation.resolutionNote && <span className="text-xs text-foreground-500">Resolution: {escalation.resolutionNote}</span>}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <p className="text-foreground-500 text-sm text-center py-8">No escalation recorded</p>
          )}
        </div>
      )}

      {/* Recording */}
      {recording && recording.status === 'ready' && (
        <div className="bg-background-50 border border-background-200 rounded-xl p-5">
          <h3 className="text-sm font-semibold text-foreground-950 font-heading mb-3">Recording</h3>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-secondary-50 flex items-center justify-center">
              <i className="ri-music-line text-secondary-600"></i>
            </div>
            <div>
              <p className="text-sm font-medium text-foreground-900">
                {recording.durationSeconds ? `${Math.floor(recording.durationSeconds / 60)}m ${recording.durationSeconds % 60}s` : 'Unknown duration'}
              </p>
              <p className="text-xs text-foreground-500">Recording available — access via secure link</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function InfoCard({ label, value, icon }: { label: string; value: string; icon: string }) {
  return (
    <div className="bg-background-50 border border-background-200 rounded-xl p-4">
      <div className="flex items-center gap-2 text-foreground-400 mb-1">
        <i className={`${icon} text-sm`}></i>
        <span className="text-xs font-medium uppercase">{label}</span>
      </div>
      <p className="text-base font-semibold text-foreground-950">{value}</p>
    </div>
  );
}