import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { PageLoading } from '@/components/feature/LoadingState';
import ErrorState from '@/components/feature/ErrorState';
import { listTestCases, seedDefaultTestCases } from '@/lib/dataClient';
import { mockTestCases } from '@/mocks/releaseData';
import type { UATTestCase } from '@/types/release';
import { TEST_CASE_PRIORITY_LABELS, TEST_CASE_PRIORITY_COLORS, TEST_CASE_TYPE_LABELS } from '@/types/release';

export default function TestCasesPage() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [cases, setCases] = useState<UATTestCase[]>([]);
  const [filterModule, setFilterModule] = useState('All');
  const [filterPriority, setFilterPriority] = useState('All');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [seeding, setSeeding] = useState(false);
  const [seedResult, setSeedResult] = useState<string | null>(null);
  const [showSeedConfirm, setShowSeedConfirm] = useState(false);

  useEffect(() => { loadData(); }, []);

  async function loadData() {
    try { setLoading(true); setError(null); const result = await listTestCases(); setCases(result); }
    catch (e: any) { setCases(mockTestCases); }
    finally { setLoading(false); }
  }

  async function handleSeed() {
    setShowSeedConfirm(false);
    setSeeding(true);
    setSeedResult(null);
    try {
      const result = await seedDefaultTestCases();
      setSeedResult(`Created ${result.created}, updated ${result.updated}, skipped ${result.skipped} (total: ${result.total})`);
      await loadData();
    } catch (e: any) {
      setSeedResult(`Error: ${e.message}`);
    }
    setSeeding(false);
  }

  const modules = ['All', ...Array.from(new Set(cases.map(c => c.module)))].sort();
  const priorities = ['All', 'critical', 'high', 'medium', 'low'];
  const filtered = cases.filter(c => {
    if (filterModule !== 'All' && c.module !== filterModule) return false;
    if (filterPriority !== 'All' && c.priority !== filterPriority) return false;
    return true;
  });

  if (loading) return <PageLoading />;

  return (
    <div className="max-w-6xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground-950 font-heading">Test Cases</h1>
          <p className="text-sm text-foreground-600 mt-1">{cases.length} test cases across {modules.length - 1} modules</p>
        </div>
        <button
          onClick={() => setShowSeedConfirm(true)}
          disabled={seeding}
          className="px-4 py-2 text-sm rounded-md bg-background-100 text-foreground-700 hover:bg-background-200 transition-colors cursor-pointer whitespace-nowrap disabled:opacity-50"
        >
          <i className="ri-download-cloud-2-line mr-1.5"></i>
          {seeding ? 'Loading...' : 'Load default test cases'}
        </button>
      </div>

      {seedResult && (
        <div className={`mb-4 p-3 rounded-md text-sm ${seedResult.startsWith('Error') ? 'bg-accent-50 text-accent-700 border border-accent-200' : 'bg-primary-50 text-primary-700 border border-primary-200'}`}>
          {seedResult}
        </div>
      )}

      <div className="flex flex-wrap gap-2 mb-4">
        <select value={filterModule} onChange={e => setFilterModule(e.target.value)} className="px-3 py-1.5 text-sm rounded-md border border-background-300 bg-background-50 text-foreground-700 cursor-pointer">
          {modules.map(m => <option key={m} value={m}>{m === 'All' ? 'All Modules' : m}</option>)}
        </select>
        <select value={filterPriority} onChange={e => setFilterPriority(e.target.value)} className="px-3 py-1.5 text-sm rounded-md border border-background-300 bg-background-50 text-foreground-700 cursor-pointer">
          {priorities.map(p => <option key={p} value={p}>{p === 'All' ? 'All Priorities' : TEST_CASE_PRIORITY_LABELS[p as keyof typeof TEST_CASE_PRIORITY_LABELS]}</option>)}
        </select>
        <span className="ml-auto text-xs text-foreground-500 self-center">{filtered.length} test cases</span>
      </div>

      <div className="space-y-3">
        {filtered.map(tc => (
          <div key={tc.id} className="rounded-lg border border-background-200 bg-background-50 overflow-hidden">
            <button onClick={() => setExpandedId(expandedId === tc.id ? null : tc.id)} className="w-full text-left p-4 hover:bg-background-100 transition-colors cursor-pointer">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <span className="text-xs font-mono text-foreground-500">{tc.reference}</span>
                    <span className={`px-1.5 py-0.5 text-xs rounded-full ${TEST_CASE_PRIORITY_COLORS[tc.priority]}`}>{TEST_CASE_PRIORITY_LABELS[tc.priority]}</span>
                    <span className="px-1.5 py-0.5 text-xs rounded-full bg-accent-100 text-accent-800">{TEST_CASE_TYPE_LABELS[tc.testType]}</span>
                    {tc.automated && <span className="px-1.5 py-0.5 text-xs rounded-full bg-primary-100 text-primary-800">Automated</span>}
                  </div>
                  <p className="text-sm font-medium text-foreground-900">{tc.title}</p>
                  <p className="text-xs text-foreground-500 mt-0.5">{tc.module}</p>
                </div>
                <i className={`ri-${expandedId === tc.id ? 'arrow-up-s' : 'arrow-down-s'}-line text-foreground-400 flex-shrink-0 mt-1`}></i>
              </div>
            </button>
            {expandedId === tc.id && (
              <div className="px-4 pb-4 border-t border-background-200 pt-3 space-y-3">
                <div>
                  <p className="text-xs font-medium text-foreground-600 mb-1">Description</p>
                  <p className="text-sm text-foreground-800">{tc.description}</p>
                </div>
                {tc.preconditions && (
                  <div>
                    <p className="text-xs font-medium text-foreground-600 mb-1">Preconditions</p>
                    <p className="text-sm text-foreground-800">{tc.preconditions}</p>
                  </div>
                )}
                <div>
                  <p className="text-xs font-medium text-foreground-600 mb-1">Test Steps</p>
                  <pre className="text-sm text-foreground-800 whitespace-pre-wrap font-sans bg-background-100 rounded p-3">{tc.testSteps}</pre>
                </div>
                <div>
                  <p className="text-xs font-medium text-foreground-600 mb-1">Expected Result</p>
                  <p className="text-sm text-foreground-800">{tc.expectedResult}</p>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Seed Confirmation Modal */}
      {showSeedConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-background-50 rounded-lg shadow-lg w-full max-w-md p-6 mx-4">
            <h3 className="text-lg font-semibold text-foreground-950 mb-2">Load Default Test Cases</h3>
            <p className="text-sm text-foreground-600 mb-4">
              This will seed the 17 default GarageFlow UAT test cases. Existing custom test cases will not be deleted. Running this more than once will not create duplicates.
            </p>
            <div className="flex items-center gap-2">
              <button onClick={handleSeed} disabled={seeding} className="px-4 py-2 text-sm rounded-md font-medium bg-foreground-900 text-background-50 hover:bg-foreground-800 transition-colors cursor-pointer whitespace-nowrap disabled:opacity-50">
                {seeding ? 'Seeding...' : 'Load defaults'}
              </button>
              <button onClick={() => setShowSeedConfirm(false)} className="px-4 py-2 text-sm rounded-md bg-background-200 text-foreground-700 hover:bg-background-300 transition-colors cursor-pointer whitespace-nowrap">Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}