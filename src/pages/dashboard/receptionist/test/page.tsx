import { useState } from 'react';
import { Link } from 'react-router-dom';
import { runSimulation } from '@/lib/dataClient';
import type { SimulationResult } from '@/types';
import ErrorState from '@/components/feature/ErrorState';

export default function ReceptionistTest() {
  const [callerName, setCallerName] = useState('');
  const [registration, setRegistration] = useState('');
  const [question, setQuestion] = useState('');
  const [result, setResult] = useState<SimulationResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSimulate(e: React.FormEvent) {
    e.preventDefault();
    if (!question.trim()) return;
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const data = await runSimulation({ callerName, registration, question });
      setResult(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground-950 font-heading">Test Simulator</h1>
          <p className="text-sm text-foreground-600 mt-1">Test how the AI receptionist responds to sample conversations</p>
        </div>
        <Link to="/dashboard/receptionist" className="text-sm text-primary-600 hover:text-primary-700 font-medium whitespace-nowrap">
          <i className="ri-arrow-left-line mr-1"></i>Dashboard
        </Link>
      </div>

      {/* Simulation warning */}
      <div className="bg-accent-50 border border-accent-200 rounded-lg px-4 py-3 text-sm text-accent-800 flex items-start gap-3">
        <i className="ri-information-line mt-0.5 flex-shrink-0"></i>
        <div>
          <strong className="font-semibold">Simulation Mode</strong> — This is a text-based test. No real calls are made, no real bookings are created, and no emails or SMS are sent. Results are for preview only.
        </div>
      </div>

      {/* Input Form */}
      <form onSubmit={handleSimulate} className="bg-background-50 border border-background-200 rounded-xl p-6 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-foreground-700 mb-1">Test Caller Name</label>
            <input value={callerName} onChange={(e) => setCallerName(e.target.value)} className="w-full px-3 py-2 text-sm border border-background-200 rounded-lg bg-background-50 text-foreground-900 focus:outline-none focus:ring-2 focus:ring-primary-300" placeholder="e.g. John Smith" />
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground-700 mb-1">Vehicle Registration</label>
            <input value={registration} onChange={(e) => setRegistration(e.target.value)} className="w-full px-3 py-2 text-sm border border-background-200 rounded-lg bg-background-50 text-foreground-900 focus:outline-none focus:ring-2 focus:ring-primary-300" placeholder="e.g. AB12 CDE" />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-foreground-700 mb-1">Caller's Question or Request</label>
          <textarea value={question} onChange={(e) => setQuestion(e.target.value)} rows={3} className="w-full px-3 py-2 text-sm border border-background-200 rounded-lg bg-background-50 text-foreground-900 focus:outline-none focus:ring-2 focus:ring-primary-300 resize-none" placeholder="e.g. I need to book an MOT for next Tuesday, or: What are your opening hours?" required />
        </div>
        <button type="submit" disabled={loading || !question.trim()} className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium rounded-md bg-primary-500 text-background-50 hover:bg-primary-600 transition-colors disabled:opacity-50 whitespace-nowrap">
          <i className="ri-flask-line"></i>
          {loading ? 'Simulating...' : 'Run Simulation'}
        </button>
      </form>

      {error && <ErrorState message={error} />}

      {/* Result */}
      {result && (
        <div className="space-y-4">
          <div className="bg-background-50 border border-background-200 rounded-xl overflow-hidden">
            <div className="px-5 py-3 border-b border-background-200 bg-background-50">
              <h3 className="text-sm font-semibold text-foreground-950 font-heading">Simulated Conversation</h3>
            </div>
            <div className="p-5 space-y-4 max-h-[400px] overflow-y-auto">
              <ConversationBubble speaker="assistant" text={result.opening} />
              <ConversationBubble speaker="caller" text={question} />
              <ConversationBubble speaker="assistant" text={result.assistantResponse} />
            </div>
          </div>

          {/* Analysis */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-background-50 border border-background-200 rounded-xl p-5">
              <h4 className="text-sm font-semibold text-foreground-950 font-heading mb-3">Tools Requested</h4>
              {result.toolsRequested.length === 0 ? (
                <p className="text-sm text-foreground-500">No tools needed</p>
              ) : (
                <div className="space-y-2">
                  {result.toolsRequested.map((tool, i) => (
                    <div key={i} className="flex items-center gap-2 text-sm text-foreground-700">
                      <i className="ri-tools-line text-secondary-600"></i>
                      <code className="text-xs bg-secondary-50 px-2 py-0.5 rounded">{tool}</code>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="bg-background-50 border border-background-200 rounded-xl p-5">
              <h4 className="text-sm font-semibold text-foreground-950 font-heading mb-3">Knowledge Used</h4>
              {result.knowledgeUsed.length === 0 ? (
                <p className="text-sm text-foreground-500">No knowledge entries matched</p>
              ) : (
                <div className="space-y-2">
                  {result.knowledgeUsed.map((k, i) => (
                    <div key={i} className="flex items-center gap-2 text-sm text-foreground-700">
                      <i className="ri-book-open-line text-accent-600"></i>
                      <span>{k.title} <span className="text-xs text-foreground-400">({k.category})</span></span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="bg-background-50 border border-background-200 rounded-xl p-5">
              <h4 className="text-sm font-semibold text-foreground-950 font-heading mb-3">Review Status</h4>
              <div className="flex items-center gap-2">
                <span className={`w-3 h-3 rounded-full ${result.needsHumanReview ? 'bg-amber-500' : 'bg-green-500'}`}></span>
                <span className="text-sm text-foreground-700">{result.needsHumanReview ? 'Human review required' : 'No review needed'}</span>
              </div>
            </div>

            <div className="bg-background-50 border border-background-200 rounded-xl p-5">
              <h4 className="text-sm font-semibold text-foreground-950 font-heading mb-3">What Would Be Saved</h4>
              <p className="text-xs text-foreground-600 mb-2">{result.dataThatWouldBeSaved.callSummary}</p>
              <div className="flex flex-wrap gap-2 text-xs">
                {result.dataThatWouldBeSaved.wouldCreateBooking && <span className="inline-flex px-2 py-0.5 rounded bg-green-50 text-green-700">Would create booking</span>}
                {result.dataThatWouldBeSaved.wouldEscalate && <span className="inline-flex px-2 py-0.5 rounded bg-red-50 text-red-700">Would escalate</span>}
              </div>
            </div>
          </div>

          <div className="bg-accent-50 border border-accent-200 rounded-lg px-4 py-3 text-sm text-accent-700 flex items-center gap-2">
            <i className="ri-information-line"></i>
            No real booking, email, SMS, or billable call was created.
          </div>
        </div>
      )}
    </div>
  );
}

function ConversationBubble({ speaker, text }: { speaker: 'assistant' | 'caller'; text: string }) {
  return (
    <div className={`flex gap-3 ${speaker === 'assistant' ? 'justify-start' : 'justify-end'}`}>
      <div className={`max-w-[75%] rounded-lg px-4 py-2.5 text-sm ${speaker === 'assistant' ? 'bg-background-100 text-foreground-800' : 'bg-primary-50 text-foreground-800'}`}>
        <p className="text-xs font-medium text-foreground-400 mb-1 capitalize">{speaker}</p>
        <p>{text}</p>
      </div>
    </div>
  );
}