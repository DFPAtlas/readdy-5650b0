import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { listJobs } from '@/lib/dataClient';
import { supabase } from '@/lib/supabase';
import type { Job } from '@/types';

interface InvoiceRecord {
  id: string;
  customer_name: string;
  amount_pence: number;
  description: string;
  payment_status: string;
  paid_at: string | null;
  created_at: string;
}

function formatCurrency(pence: number): string {
  return `£${(pence / 100).toFixed(2)}`;
}

function formatPercent(value: number): string {
  return `${Math.round(value)}%`;
}

export default function ProfitabilityDashboard() {
  const { user } = useAuth();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [invoices, setInvoices] = useState<InvoiceRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [timeframe, setTimeframe] = useState<'all' | 'month' | 'week'>('all');
  const [editingJobId, setEditingJobId] = useState<string | null>(null);
  const [editParts, setEditParts] = useState('');
  const [editLabour, setEditLabour] = useState('');
  const [editInvoice, setEditInvoice] = useState('');
  const [savingCosts, setSavingCosts] = useState(false);

  const garageId = user?.garageId || '';

  async function loadData() {
    if (!garageId) return;
    setLoading(true);
    setError(null);

    try {
      const [jobsData, { data: invData }] = await Promise.all([
        listJobs(garageId),
        supabase.from('garageflow_invoices').select('*').eq('garage_id', garageId).order('created_at', { ascending: false }),
      ]);

      setJobs(jobsData);
      setInvoices((invData as InvoiceRecord[]) || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load profitability data');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, [garageId]);

  const now = new Date();
  const startOfWeek = new Date(now); startOfWeek.setDate(now.getDate() - now.getDay()); startOfWeek.setHours(0, 0, 0, 0);
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

  const filteredJobs = jobs.filter((j) => {
    if (timeframe === 'week') return new Date(j.createdAt) >= startOfWeek;
    if (timeframe === 'month') return new Date(j.createdAt) >= startOfMonth;
    return true;
  });

  const filteredInvoices = invoices.filter((i) => {
    if (timeframe === 'week') return new Date(i.created_at) >= startOfWeek;
    if (timeframe === 'month') return new Date(i.created_at) >= startOfMonth;
    return true;
  });

  // Totals
  const totalRevenue = filteredInvoices
    .filter((i) => i.payment_status === 'paid')
    .reduce((s, i) => s + i.amount_pence, 0);

  const totalPartsCost = filteredJobs.reduce((s, j) => s + (j.partsCostPence || 0), 0);
  const totalLabourCost = filteredJobs.reduce((s, j) => s + (j.labourCostPence || 0), 0);
  const totalCosts = totalPartsCost + totalLabourCost;

  const grossProfit = totalRevenue - totalCosts;
  const profitMargin = totalRevenue > 0 ? (grossProfit / totalRevenue) * 100 : 0;

  // Per-job profitability
  const jobsWithCosts = filteredJobs.filter((j) => (j.partsCostPence || 0) + (j.labourCostPence || 0) > 0);
  const totalJobCosts = jobsWithCosts.reduce((s, j) => s + (j.partsCostPence || 0) + (j.labourCostPence || 0), 0);

  const avgCostPerJob = jobsWithCosts.length > 0 ? totalJobCosts / jobsWithCosts.length : 0;
  const avgInvoicePerJob = filteredJobs.length > 0
    ? filteredJobs.reduce((s, j) => s + (j.invoiceAmountPence || 0), 0) / filteredJobs.length
    : 0;

  async function handleSaveCosts(jobId: string) {
    setSavingCosts(true);
    try {
      const { error: updateErr } = await supabase
        .from('jobs')
        .update({
          parts_cost_pence: Math.round(parseFloat(editParts) * 100) || 0,
          labour_cost_pence: Math.round(parseFloat(editLabour) * 100) || 0,
          invoice_amount_pence: Math.round(parseFloat(editInvoice) * 100) || 0,
        })
        .eq('id', jobId)
        .eq('garage_id', garageId);

      if (updateErr) throw new Error(updateErr.message);

      setEditingJobId(null);
      await loadData();
    } catch (err) {
      // keep editing on error
    } finally {
      setSavingCosts(false);
    }
  }

  function startEditing(job: Job) {
    setEditingJobId(job.id);
    setEditParts(((job.partsCostPence || 0) / 100).toFixed(2));
    setEditLabour(((job.labourCostPence || 0) / 100).toFixed(2));
    setEditInvoice(((job.invoiceAmountPence || 0) / 100).toFixed(2));
  }

  if (loading) {
    return (
      <div>
        <h1 className="text-2xl font-bold text-foreground-950 font-heading">Profitability</h1>
        <div className="mt-8 bg-background-50 border border-background-200 rounded-lg p-12 text-center">
          <div className="animate-spin h-6 w-6 border-2 border-primary-500 border-t-transparent rounded-full mx-auto mb-3" />
          <p className="text-sm text-foreground-500">Loading profitability data...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div>
        <h1 className="text-2xl font-bold text-foreground-950 font-heading">Profitability</h1>
        <div className="mt-8 bg-red-50 border border-red-200 rounded-lg p-8 text-center">
          <p className="text-sm text-red-700 mb-3">{error}</p>
          <button onClick={loadData} className="px-4 py-2 text-sm font-medium text-red-700 bg-red-100 hover:bg-red-200 rounded-md transition-colors">Retry</button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-foreground-950 font-heading">Profitability</h1>
          <p className="mt-1 text-sm text-foreground-500">
            Track job costs, margins, and workshop financial performance.
          </p>
        </div>

        {/* Timeframe filter */}
        <div className="inline-flex items-center bg-background-200 rounded-full p-1 self-start">
          {[
            { id: 'all' as const, label: 'All Time' },
            { id: 'month' as const, label: 'This Month' },
            { id: 'week' as const, label: 'This Week' },
          ].map((tf) => (
            <button
              key={tf.id}
              onClick={() => setTimeframe(tf.id)}
              className={`px-4 py-2 text-sm font-semibold rounded-full transition-all whitespace-nowrap ${
                timeframe === tf.id ? 'bg-background-50 text-foreground-950 shadow-sm' : 'text-foreground-600 hover:text-foreground-800'
              }`}
            >
              {tf.label}
            </button>
          ))}
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Revenue', value: formatCurrency(totalRevenue), icon: 'ri-money-pound-circle-line', color: 'text-accent-600', bg: 'bg-accent-50' },
          { label: 'Total Costs', value: formatCurrency(totalCosts), icon: 'ri-shopping-basket-line', color: 'text-foreground-600', bg: 'bg-background-100' },
          { label: 'Gross Profit', value: formatCurrency(grossProfit), icon: 'ri-line-chart-line', color: grossProfit >= 0 ? 'text-green-600' : 'text-red-600', bg: grossProfit >= 0 ? 'bg-green-50' : 'bg-red-50' },
          { label: 'Profit Margin', value: formatPercent(profitMargin), icon: 'ri-pie-chart-line', color: profitMargin >= 30 ? 'text-green-600' : profitMargin >= 15 ? 'text-accent-600' : 'text-red-600', bg: profitMargin >= 30 ? 'bg-green-50' : profitMargin >= 15 ? 'bg-accent-50' : 'bg-red-50' },
        ].map((card) => (
          <div key={card.label} className="bg-background-50 border border-background-200 rounded-lg p-5">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs text-foreground-500 uppercase tracking-wide">{card.label}</p>
                <p className={`text-2xl font-bold font-heading mt-1 ${card.color}`}>{card.value}</p>
              </div>
              <div className={`w-10 h-10 flex items-center justify-center rounded-lg ${card.bg} ${card.color} flex-shrink-0`}>
                <i className={`${card.icon} text-lg`} aria-hidden="true"></i>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Breakdown bars */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        {/* Revenue vs Costs */}
        <div className="bg-background-50 border border-background-200 rounded-lg p-5">
          <h3 className="text-sm font-semibold text-foreground-900 mb-4">Revenue vs Costs</h3>
          {totalRevenue + totalCosts === 0 ? (
            <p className="text-sm text-foreground-400 text-center py-8">No data for this period</p>
          ) : (
            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="text-foreground-600">Revenue</span>
                  <span className="font-semibold text-foreground-900">{formatCurrency(totalRevenue)}</span>
                </div>
                <div className="w-full bg-background-200 rounded-full h-3">
                  <div className="bg-accent-500 h-3 rounded-full" style={{ width: '100%' }} />
                </div>
              </div>
              <div>
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="text-foreground-600">Parts Cost</span>
                  <span className="font-semibold text-foreground-900">{formatCurrency(totalPartsCost)}</span>
                </div>
                <div className="w-full bg-background-200 rounded-full h-3">
                  <div className="bg-secondary-500 h-3 rounded-full" style={{ width: totalRevenue > 0 ? `${Math.min(100, (totalPartsCost / totalRevenue) * 100)}%` : '0%' }} />
                </div>
              </div>
              <div>
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="text-foreground-600">Labour Cost</span>
                  <span className="font-semibold text-foreground-900">{formatCurrency(totalLabourCost)}</span>
                </div>
                <div className="w-full bg-background-200 rounded-full h-3">
                  <div className="bg-foreground-300 h-3 rounded-full" style={{ width: totalRevenue > 0 ? `${Math.min(100, (totalLabourCost / totalRevenue) * 100)}%` : '0%' }} />
                </div>
              </div>
              <div className="pt-3 border-t border-background-100">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-foreground-900">Gross Profit</span>
                  <span className={`font-bold ${grossProfit >= 0 ? 'text-green-600' : 'text-red-600'}`}>{formatCurrency(grossProfit)}</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Job Averages */}
        <div className="bg-background-50 border border-background-200 rounded-lg p-5">
          <h3 className="text-sm font-semibold text-foreground-900 mb-4">Per-Job Averages</h3>
          {filteredJobs.length === 0 ? (
            <p className="text-sm text-foreground-400 text-center py-8">No jobs in this period</p>
          ) : (
            <div className="space-y-4">
              {[
                { label: 'Avg Invoice Value', value: formatCurrency(avgInvoicePerJob) },
                { label: 'Avg Cost Per Job', value: formatCurrency(avgCostPerJob) },
                { label: 'Avg Parts Cost', value: formatCurrency(filteredJobs.length > 0 ? totalPartsCost / filteredJobs.length : 0) },
                { label: 'Avg Labour Cost', value: formatCurrency(filteredJobs.length > 0 ? totalLabourCost / filteredJobs.length : 0) },
                { label: 'Jobs With Costs Tracked', value: `${jobsWithCosts.length} of ${filteredJobs.length}` },
              ].map((row) => (
                <div key={row.label} className="flex items-center justify-between py-2 border-b border-background-100 last:border-0">
                  <span className="text-xs text-foreground-600">{row.label}</span>
                  <span className="text-sm font-semibold text-foreground-900">{row.value}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Job-level breakdown */}
      <div className="bg-background-50 border border-background-200 rounded-lg overflow-hidden">
        <div className="px-5 py-4 border-b border-background-200">
          <h3 className="text-sm font-semibold text-foreground-900">Job Cost Breakdown</h3>
          <p className="text-xs text-foreground-500 mt-0.5">Click a row to edit costs for that job.</p>
        </div>

        {filteredJobs.length === 0 ? (
          <div className="p-12 text-center">
            <div className="w-14 h-14 flex items-center justify-center rounded-2xl bg-primary-50 text-primary-600 mx-auto mb-4">
              <i className="ri-tools-line text-2xl" aria-hidden="true"></i>
            </div>
            <h3 className="text-lg font-semibold text-foreground-800 font-heading">No jobs yet</h3>
            <p className="mt-1 text-sm text-foreground-500 max-w-sm mx-auto">
              Jobs will appear here once they&apos;re created in the workshop. Add parts and labour costs to start tracking profitability.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-background-200 bg-background-100">
                  <th className="text-left px-4 py-3 font-semibold text-foreground-700 text-xs uppercase tracking-wide">Job</th>
                  <th className="text-right px-4 py-3 font-semibold text-foreground-700 text-xs uppercase tracking-wide">Parts</th>
                  <th className="text-right px-4 py-3 font-semibold text-foreground-700 text-xs uppercase tracking-wide">Labour</th>
                  <th className="text-right px-4 py-3 font-semibold text-foreground-700 text-xs uppercase tracking-wide">Invoice</th>
                  <th className="text-right px-4 py-3 font-semibold text-foreground-700 text-xs uppercase tracking-wide">Profit</th>
                  <th className="text-right px-4 py-3 font-semibold text-foreground-700 text-xs uppercase tracking-wide">Margin</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-background-100">
                {filteredJobs.map((job) => {
                  const parts = job.partsCostPence || 0;
                  const labour = job.labourCostPence || 0;
                  const invoiceAmount = job.invoiceAmountPence || 0;
                  const profit = invoiceAmount - parts - labour;
                  const margin = invoiceAmount > 0 ? (profit / invoiceAmount) * 100 : 0;
                  const isEditing = editingJobId === job.id;

                  return (
                    <tr key={job.id}>
                      {isEditing ? (
                        <td colSpan={6} className="px-4 py-3">
                          <div className="flex flex-wrap items-center gap-3">
                            <span className="text-xs font-medium text-foreground-700 min-w-[120px] truncate">{job.title}</span>
                            <input
                              type="number"
                              step="0.01"
                              min="0"
                              value={editParts}
                              onChange={(e) => setEditParts(e.target.value)}
                              className="w-20 px-2 py-1.5 text-xs border border-background-300 rounded-md bg-background-50"
                              placeholder="Parts £"
                              aria-label="Parts cost"
                            />
                            <input
                              type="number"
                              step="0.01"
                              min="0"
                              value={editLabour}
                              onChange={(e) => setEditLabour(e.target.value)}
                              className="w-20 px-2 py-1.5 text-xs border border-background-300 rounded-md bg-background-50"
                              placeholder="Labour £"
                              aria-label="Labour cost"
                            />
                            <input
                              type="number"
                              step="0.01"
                              min="0"
                              value={editInvoice}
                              onChange={(e) => setEditInvoice(e.target.value)}
                              className="w-20 px-2 py-1.5 text-xs border border-background-300 rounded-md bg-background-50"
                              placeholder="Invoice £"
                              aria-label="Invoice amount"
                            />
                            <button
                              onClick={() => handleSaveCosts(job.id)}
                              disabled={savingCosts}
                              className="px-3 py-1.5 text-xs font-semibold bg-primary-500 text-background-50 hover:bg-primary-600 rounded-md whitespace-nowrap disabled:opacity-50"
                            >
                              {savingCosts ? 'Saving...' : 'Save'}
                            </button>
                            <button
                              onClick={() => setEditingJobId(null)}
                              className="px-3 py-1.5 text-xs font-medium text-foreground-500 hover:text-foreground-700 whitespace-nowrap"
                            >
                              Cancel
                            </button>
                          </div>
                        </td>
                      ) : (
                        <>
                          <td className="px-4 py-2.5">
                            <button
                              onClick={() => startEditing(job)}
                              className="text-left hover:text-primary-600 transition-colors"
                            >
                              <p className="font-medium text-foreground-900 max-w-[200px] truncate">{job.title}</p>
                              <p className="text-[10px] text-foreground-400">{job.status}</p>
                            </button>
                          </td>
                          <td className="px-4 py-2.5 text-right text-foreground-700">
                            {parts > 0 ? formatCurrency(parts) : <span className="text-foreground-300">—</span>}
                          </td>
                          <td className="px-4 py-2.5 text-right text-foreground-700">
                            {labour > 0 ? formatCurrency(labour) : <span className="text-foreground-300">—</span>}
                          </td>
                          <td className="px-4 py-2.5 text-right font-medium text-foreground-900">
                            {invoiceAmount > 0 ? formatCurrency(invoiceAmount) : <span className="text-foreground-300">—</span>}
                          </td>
                          <td className={`px-4 py-2.5 text-right font-semibold ${profit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                            {invoiceAmount > 0 ? formatCurrency(profit) : <span className="text-foreground-300">—</span>}
                          </td>
                          <td className={`px-4 py-2.5 text-right text-xs font-medium ${margin >= 30 ? 'text-green-600' : margin >= 15 ? 'text-accent-600' : 'text-red-600'}`}>
                            {invoiceAmount > 0 ? formatPercent(margin) : '—'}
                          </td>
                        </>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}