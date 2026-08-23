import { useState, useEffect, useCallback, type ReactNode } from 'react';
import {
  getFleetAccountCredit,
  setFleetAccountHold,
  getFleetReportData,
  listFleetCostCentres,
  createFleetCostCentre,
  deleteFleetCostCentre,
  listFleetAuthorisationRules,
  createFleetAuthorisationRule,
  deleteFleetAuthorisationRule,
  listFleetPurchaseOrders,
  createFleetPurchaseOrder,
  listFleetContacts,
} from '@/lib/dataClient';
import type { FleetCreditSummary, FleetReportData, FleetCostCentre, FleetAuthorisationRule, FleetPurchaseOrder, FleetContact } from '@/types/fleet';
import { FLEET_AUTH_RULE_SCOPE_LABELS, FLEET_PO_STATUS_LABELS, FLEET_PO_STATUS_COLORS, formatFleetMinorCurrency } from '@/types/fleet';

interface Props {
  fleetAccountId: string;
  accountStatus: string;
}

function Panel({ title, icon, children }: { title: string; icon: string; children: ReactNode }) {
  return (
    <div className="bg-background-50 border border-background-200 rounded-lg p-5">
      <h3 className="font-semibold text-foreground-900 mb-4 flex items-center gap-2">
        <i className={`${icon} text-foreground-500`} aria-hidden="true"></i>{title}
      </h3>
      {children}
    </div>
  );
}

export default function FleetWorkspacePanels({ fleetAccountId, accountStatus }: Props) {
  const [credit, setCredit] = useState<FleetCreditSummary | null>(null);
  const [report, setReport] = useState<FleetReportData | null>(null);
  const [costCentres, setCostCentres] = useState<FleetCostCentre[]>([]);
  const [rules, setRules] = useState<FleetAuthorisationRule[]>([]);
  const [purchaseOrders, setPurchaseOrders] = useState<FleetPurchaseOrder[]>([]);
  const [contacts, setContacts] = useState<FleetContact[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [financialError, setFinancialError] = useState('');

  const [holdReason, setHoldReason] = useState('');
  const [showHoldForm, setShowHoldForm] = useState(false);
  const [holdOverride, setHoldOverride] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [showCcForm, setShowCcForm] = useState(false);
  const [ccName, setCcName] = useState('');
  const [ccCode, setCcCode] = useState('');

  const [showRuleForm, setShowRuleForm] = useState(false);
  const [ruleName, setRuleName] = useState('');
  const [ruleLimit, setRuleLimit] = useState('');
  const [ruleApprover, setRuleApprover] = useState('');
  const [ruleRequiresPo, setRuleRequiresPo] = useState(false);

  const [showPoForm, setShowPoForm] = useState(false);
  const [poNumber, setPoNumber] = useState('');
  const [poAmount, setPoAmount] = useState('');
  const [poSourceType, setPoSourceType] = useState('job');

  const load = useCallback(async () => {
    try {
      setLoading(true); setError(''); setFinancialError('');
      const [cc, rl, po, ct] = await Promise.all([
        listFleetCostCentres(fleetAccountId),
        listFleetAuthorisationRules(fleetAccountId),
        listFleetPurchaseOrders(fleetAccountId),
        listFleetContacts(fleetAccountId),
      ]);
      setCostCentres(cc); setRules(rl); setPurchaseOrders(po); setContacts(ct);

      // Financial data is permission-gated; degrade gracefully for staff/reception roles.
      try {
        const [c, r] = await Promise.all([getFleetAccountCredit(fleetAccountId), getFleetReportData(fleetAccountId)]);
        setCredit(c); setReport(r);
      } catch (finErr: any) {
        setFinancialError(finErr.message || 'Financial details unavailable');
      }
    } catch (e: any) { setError(e.message); }
    finally { setLoading(false); }
  }, [fleetAccountId]);

  useEffect(() => { load(); }, [load]);

  async function handleHold(hold: boolean) {
    if (!holdReason.trim()) return;
    try {
      setSubmitting(true);
      await setFleetAccountHold(fleetAccountId, hold, holdReason, holdOverride);
      setShowHoldForm(false); setHoldReason(''); setHoldOverride(false);
      await load();
    } catch (e: any) { setError(e.message); }
    finally { setSubmitting(false); }
  }

  async function handleAddCostCentre() {
    if (!ccName.trim()) return;
    try {
      await createFleetCostCentre({ fleetAccountId, name: ccName.trim(), code: ccCode.trim() || null });
      setShowCcForm(false); setCcName(''); setCcCode('');
      setCostCentres(await listFleetCostCentres(fleetAccountId));
    } catch (e: any) { setError(e.message); }
  }

  async function handleDeleteCostCentre(id: string) {
    try { await deleteFleetCostCentre(id); setCostCentres(await listFleetCostCentres(fleetAccountId)); }
    catch (e: any) { setError(e.message); }
  }

  async function handleAddRule() {
    if (!ruleName.trim()) return;
    try {
      await createFleetAuthorisationRule({
        fleetAccountId,
        name: ruleName.trim(),
        approverContactId: ruleApprover || null,
        approvalLimitMinor: ruleLimit ? Math.round(Number(ruleLimit) * 100) : 0,
        requiresPo: ruleRequiresPo,
        requiresApprovalAboveMinor: 0,
        vehicleScope: 'all',
      });
      setShowRuleForm(false); setRuleName(''); setRuleLimit(''); setRuleApprover(''); setRuleRequiresPo(false);
      setRules(await listFleetAuthorisationRules(fleetAccountId));
    } catch (e: any) { setError(e.message); }
  }

  async function handleDeleteRule(id: string) {
    try { await deleteFleetAuthorisationRule(id); setRules(await listFleetAuthorisationRules(fleetAccountId)); }
    catch (e: any) { setError(e.message); }
  }

  async function handleAddPo() {
    if (!poNumber.trim()) return;
    try {
      await createFleetPurchaseOrder({
        fleetAccountId,
        poNumber: poNumber.trim(),
        amountMinor: poAmount ? Math.round(Number(poAmount) * 100) : 0,
        sourceType: poSourceType,
      });
      setShowPoForm(false); setPoNumber(''); setPoAmount('');
      setPurchaseOrders(await listFleetPurchaseOrders(fleetAccountId));
    } catch (e: any) { setError(e.message); }
  }

  if (loading) return <div className="text-sm text-foreground-500 py-6">Loading account workspace…</div>;

  const isOnHold = accountStatus === 'on_hold';
  const overLimit = credit && credit.creditLimitMinor > 0 && credit.outstandingBalance > credit.creditLimitMinor;
  const hasOverdue = (credit?.overdueBalance ?? 0) > 0;

  return (
    <div className="space-y-5">
      {error && (
        <div className="p-4 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">{error}</div>
      )}

      {/* Credit control */}
      <Panel title="Credit Control" icon="ri-money-pound-circle-line">
        {credit ? (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              <div>
                <p className="text-xs text-foreground-500">Current balance</p>
                <p className={`text-lg font-bold ${hasOverdue ? 'text-red-700' : 'text-foreground-900'}`}>{formatFleetMinorCurrency(credit.outstandingBalance)}</p>
              </div>
              <div>
                <p className="text-xs text-foreground-500">Overdue</p>
                <p className={`text-lg font-bold ${hasOverdue ? 'text-red-700' : 'text-foreground-900'}`}>{formatFleetMinorCurrency(credit.overdueBalance)}</p>
              </div>
              <div>
                <p className="text-xs text-foreground-500">Credit limit</p>
                <p className="text-lg font-bold text-foreground-900">{credit.creditLimitMinor > 0 ? formatFleetMinorCurrency(credit.creditLimitMinor) : 'None set'}</p>
              </div>
              <div>
                <p className="text-xs text-foreground-500">Available credit</p>
                <p className={`text-lg font-bold ${overLimit ? 'text-red-700' : 'text-foreground-900'}`}>{credit.availableCreditMinor === null ? 'Unlimited' : formatFleetMinorCurrency(credit.availableCreditMinor)}</p>
              </div>
            </div>

            {credit.oldestOverdueDate && (
              <p className="text-sm text-red-700 mt-3 flex items-center gap-1.5">
                <i className="ri-alert-line" aria-hidden="true"></i>
                Oldest overdue invoice: {new Date(credit.oldestOverdueDate).toLocaleDateString('en-GB')}
              </p>
            )}

            {overLimit && (
              <p className="text-sm text-amber-700 mt-2 flex items-center gap-1.5">
                <i className="ri-error-warning-line" aria-hidden="true"></i>
                This account has exceeded its credit limit. New credit work should be blocked.
              </p>
            )}

            <div className="mt-4 border-t border-background-100 pt-4">
              {!showHoldForm ? (
                <button
                  onClick={() => setShowHoldForm(true)}
                  className={`whitespace-nowrap px-4 py-2 rounded-md text-sm font-medium transition-colors ${isOnHold ? 'bg-primary-500 text-background-50 hover:bg-primary-600' : 'border border-background-200 text-foreground-700 hover:bg-background-100'}`}
                >
                  {isOnHold ? 'Release Account' : 'Place On Hold'}
                </button>
              ) : (
                <div className="space-y-3">
                  <div>
                    <label className="block text-sm font-medium text-foreground-700 mb-1">{isOnHold ? 'Release reason' : 'Hold reason'} (required)</label>
                    <textarea
                      value={holdReason}
                      onChange={e => setHoldReason(e.target.value)}
                      maxLength={500}
                      rows={2}
                      className="w-full px-3 py-2 rounded-md border border-background-200 bg-background-50 text-sm"
                      placeholder={isOnHold ? 'e.g. Outstanding balance cleared' : 'e.g. Overdue balance exceeds credit limit'}
                    />
                  </div>
                  {!isOnHold && (
                    <label className="flex items-center gap-2 text-sm text-foreground-700">
                      <input type="checkbox" checked={holdOverride} onChange={e => setHoldOverride(e.target.checked)} /> Authorised override (owner only)
                    </label>
                  )}
                  <div className="flex gap-3">
                    <button onClick={() => handleHold(!isOnHold)} disabled={submitting || !holdReason.trim()} className="whitespace-nowrap px-4 py-2 rounded-md bg-primary-500 text-background-50 text-sm font-medium hover:bg-primary-600 disabled:opacity-50">
                      {submitting ? 'Saving…' : isOnHold ? 'Confirm Release' : 'Confirm Hold'}
                    </button>
                    <button onClick={() => { setShowHoldForm(false); setHoldReason(''); setHoldOverride(false); }} className="whitespace-nowrap px-4 py-2 rounded-md text-sm font-medium text-foreground-600 hover:bg-background-100">Cancel</button>
                  </div>
                </div>
              )}
            </div>
          </>
        ) : (
          <p className="text-sm text-foreground-500">{financialError ? 'Financial details require owner, manager or accountant permission.' : 'Loading…'}</p>
        )}
      </Panel>

      {/* Report summary */}
      {report ? (
        <Panel title="Account Summary" icon="ri-bar-chart-2-line">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 text-center">
            {[
              { label: 'Current', value: report.ageing.current },
              { label: '1–30 days', value: report.ageing.days30 },
              { label: '31–60 days', value: report.ageing.days60 },
              { label: '61–90 days', value: report.ageing.days90 },
              { label: '90+ days', value: report.ageing.days90plus },
            ].map(b => (
              <div key={b.label} className="p-3 rounded-md bg-background-100">
                <p className="text-xs text-foreground-500">{b.label}</p>
                <p className="text-base font-bold text-foreground-900">{formatFleetMinorCurrency(b.value)}</p>
              </div>
            ))}
            <div className="p-3 rounded-md bg-background-100">
              <p className="text-xs text-foreground-500">Awaiting approval</p>
              <p className="text-base font-bold text-foreground-900">{report.awaitingApprovalCount}</p>
            </div>
          </div>

          {report.missingPoInvoices.length > 0 && (
            <p className="text-sm text-amber-700 mt-3 flex items-center gap-1.5">
              <i className="ri-error-warning-line" aria-hidden="true"></i>
              {report.missingPoInvoices.length} invoice{report.missingPoInvoices.length === 1 ? '' : 's'} missing a required PO number.
            </p>
          )}
        </Panel>
      ) : null}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Cost centres */}
        <Panel title="Cost Centres" icon="ri-funds-box-line">
          {showCcForm ? (
            <div className="mb-4 p-4 bg-background-100 rounded-md space-y-3">
              <input type="text" value={ccName} onChange={e => setCcName(e.target.value)} placeholder="Name (e.g. Service Vans)" className="w-full px-3 py-2 rounded-md border border-background-200 bg-background-50 text-sm" />
              <input type="text" value={ccCode} onChange={e => setCcCode(e.target.value)} placeholder="Code (e.g. SV-01)" className="w-full px-3 py-2 rounded-md border border-background-200 bg-background-50 text-sm" />
              <div className="flex gap-2">
                <button onClick={handleAddCostCentre} disabled={!ccName.trim()} className="whitespace-nowrap px-3 py-1.5 rounded-md bg-primary-500 text-background-50 text-xs font-medium disabled:opacity-50">Save</button>
                <button onClick={() => setShowCcForm(false)} className="whitespace-nowrap px-3 py-1.5 rounded-md text-xs font-medium text-foreground-600 hover:bg-background-50">Cancel</button>
              </div>
            </div>
          ) : (
            <button onClick={() => setShowCcForm(true)} className="whitespace-nowrap inline-flex items-center gap-1 px-3 py-1.5 rounded-md text-sm font-medium text-primary-600 hover:bg-primary-50 transition-colors mb-3">
              <i className="ri-add-line" aria-hidden="true"></i> Add
            </button>
          )}
          {!costCentres.length ? (
            <p className="text-sm text-foreground-500">No cost centres</p>
          ) : (
            <div className="space-y-2">
              {costCentres.map(cc => (
                <div key={cc.id} className="flex items-center justify-between py-2 border-b border-background-100 last:border-0">
                  <div className="text-sm">
                    <span className="font-medium text-foreground-800">{cc.name}</span>
                    {cc.code && <span className="text-foreground-500 ml-2 font-mono text-xs">{cc.code}</span>}
                    {cc.isDefault && <span className="text-xs text-primary-600 ml-2">(Default)</span>}
                  </div>
                  <button onClick={() => handleDeleteCostCentre(cc.id)} className="text-xs text-red-600 hover:text-red-800">Remove</button>
                </div>
              ))}
            </div>
          )}
        </Panel>

        {/* Authorisation rules */}
        <Panel title="Authorisation Rules" icon="ri-shield-check-line">
          {showRuleForm ? (
            <div className="mb-4 p-4 bg-background-100 rounded-md space-y-3">
              <input type="text" value={ruleName} onChange={e => setRuleName(e.target.value)} placeholder="Rule name (e.g. Repairs above £500)" className="w-full px-3 py-2 rounded-md border border-background-200 bg-background-50 text-sm" />
              <select value={ruleApprover} onChange={e => setRuleApprover(e.target.value)} className="w-full px-3 py-2 rounded-md border border-background-200 bg-background-50 text-sm">
                <option value="">— Approver (any) —</option>
                {contacts.filter(c => c.canApproveWork).map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
              <input type="number" min="0" step="0.01" value={ruleLimit} onChange={e => setRuleLimit(e.target.value)} placeholder="Approval limit (£)" className="w-full px-3 py-2 rounded-md border border-background-200 bg-background-50 text-sm" />
              <label className="flex items-center gap-2 text-sm text-foreground-700">
                <input type="checkbox" checked={ruleRequiresPo} onChange={e => setRuleRequiresPo(e.target.checked)} /> Requires PO number
              </label>
              <div className="flex gap-2">
                <button onClick={handleAddRule} disabled={!ruleName.trim()} className="whitespace-nowrap px-3 py-1.5 rounded-md bg-primary-500 text-background-50 text-xs font-medium disabled:opacity-50">Save</button>
                <button onClick={() => setShowRuleForm(false)} className="whitespace-nowrap px-3 py-1.5 rounded-md text-xs font-medium text-foreground-600 hover:bg-background-50">Cancel</button>
              </div>
            </div>
          ) : (
            <button onClick={() => setShowRuleForm(true)} className="whitespace-nowrap inline-flex items-center gap-1 px-3 py-1.5 rounded-md text-sm font-medium text-primary-600 hover:bg-primary-50 transition-colors mb-3">
              <i className="ri-add-line" aria-hidden="true"></i> Add
            </button>
          )}
          {!rules.length ? (
            <p className="text-sm text-foreground-500">No authorisation rules</p>
          ) : (
            <div className="space-y-2">
              {rules.map(r => (
                <div key={r.id} className="flex items-center justify-between py-2 border-b border-background-100 last:border-0">
                  <div className="text-sm min-w-0">
                    <p className="font-medium text-foreground-800 truncate">{r.name}</p>
                    <p className="text-foreground-500 text-xs">
                      {r.approverName ? `Approver: ${r.approverName} · ` : ''}
                      {r.approvalLimitMinor > 0 ? `Limit ${formatFleetMinorCurrency(r.approvalLimitMinor)}` : 'No limit'}
                      {r.requiresPo ? ' · Requires PO' : ''} · {FLEET_AUTH_RULE_SCOPE_LABELS[r.vehicleScope] || r.vehicleScope}
                    </p>
                  </div>
                  <button onClick={() => handleDeleteRule(r.id)} className="text-xs text-red-600 hover:text-red-800 ml-3">Remove</button>
                </div>
              ))}
            </div>
          )}
        </Panel>
      </div>

      {/* Purchase orders */}
      <Panel title="Purchase Orders" icon="ri-file-list-3-line">
        {showPoForm ? (
          <div className="mb-4 p-4 bg-background-100 rounded-md grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input type="text" value={poNumber} onChange={e => setPoNumber(e.target.value)} placeholder="PO number (e.g. PO-1042)" className="w-full px-3 py-2 rounded-md border border-background-200 bg-background-50 text-sm" />
            <input type="number" min="0" step="0.01" value={poAmount} onChange={e => setPoAmount(e.target.value)} placeholder="Amount (£)" className="w-full px-3 py-2 rounded-md border border-background-200 bg-background-50 text-sm" />
            <select value={poSourceType} onChange={e => setPoSourceType(e.target.value)} className="w-full px-3 py-2 rounded-md border border-background-200 bg-background-50 text-sm">
              <option value="job">Job</option>
              <option value="estimate">Estimate</option>
              <option value="booking">Booking</option>
              <option value="invoice">Invoice</option>
            </select>
            <div className="sm:col-span-3 flex gap-2">
              <button onClick={handleAddPo} disabled={!poNumber.trim()} className="whitespace-nowrap px-3 py-1.5 rounded-md bg-primary-500 text-background-50 text-xs font-medium disabled:opacity-50">Save</button>
              <button onClick={() => setShowPoForm(false)} className="whitespace-nowrap px-3 py-1.5 rounded-md text-xs font-medium text-foreground-600 hover:bg-background-50">Cancel</button>
            </div>
          </div>
        ) : (
          <button onClick={() => setShowPoForm(true)} className="whitespace-nowrap inline-flex items-center gap-1 px-3 py-1.5 rounded-md text-sm font-medium text-primary-600 hover:bg-primary-50 transition-colors mb-3">
            <i className="ri-add-line" aria-hidden="true"></i> Add
          </button>
        )}
        {!purchaseOrders.length ? (
          <p className="text-sm text-foreground-500">No purchase orders</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-background-200">
                <tr>
                  <th className="text-left px-3 py-2 font-medium text-foreground-600 whitespace-nowrap">PO Number</th>
                  <th className="text-left px-3 py-2 font-medium text-foreground-600 whitespace-nowrap">Source</th>
                  <th className="text-left px-3 py-2 font-medium text-foreground-600 whitespace-nowrap">Amount</th>
                  <th className="text-left px-3 py-2 font-medium text-foreground-600 whitespace-nowrap">Status</th>
                </tr>
              </thead>
              <tbody>
                {purchaseOrders.map(po => (
                  <tr key={po.id} className="border-b border-background-100">
                    <td className="px-3 py-2 font-mono text-foreground-800">{po.poNumber}</td>
                    <td className="px-3 py-2 text-foreground-700 capitalize">{po.sourceType}</td>
                    <td className="px-3 py-2 text-foreground-700">{formatFleetMinorCurrency(po.amountMinor)}</td>
                    <td className="px-3 py-2"><span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${FLEET_PO_STATUS_COLORS[po.status] || 'bg-background-100 text-foreground-600'}`}>{FLEET_PO_STATUS_LABELS[po.status] || po.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>
    </div>
  );
}