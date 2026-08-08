import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { PageLoading } from '@/components/feature/LoadingState';
import ErrorState from '@/components/feature/ErrorState';
import { getAccountingMappings, saveAccountingMappings, getXeroAccounts, getXeroTaxRates } from '@/lib/dataClient';
import type { AccountingMapping, ProviderAccount, ProviderTaxRate } from '@/types/accounting';

interface MappingEntry {
  mappingType: string;
  localKey: string;
  externalId: string;
  externalCode: string;
  externalNameSnapshot: string;
  label: string;
}

export default function XeroMappingPage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [accounts, setAccounts] = useState<ProviderAccount[]>([]);
  const [taxRates, setTaxRates] = useState<ProviderTaxRate[]>([]);
  const [existingMappings, setExistingMappings] = useState<AccountingMapping[]>([]);
  const [mappings, setMappings] = useState<MappingEntry[]>([]);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      setLoading(true);
      setError(null);
      const [acctData, taxData, mappingData] = await Promise.all([
        getXeroAccounts(),
        getXeroTaxRates(),
        getAccountingMappings('xero'),
      ]);
      setAccounts(acctData.accounts || []);
      setTaxRates(taxData.taxRates || []);
      setExistingMappings(mappingData || []);

      // Build mapping form entries
      const existing: MappingEntry[] = [
        { mappingType: 'sales_account', localKey: 'labour_sales', externalId: '', externalCode: '', externalNameSnapshot: '', label: 'Labour Sales Account' },
        { mappingType: 'sales_account', localKey: 'parts_sales', externalId: '', externalCode: '', externalNameSnapshot: '', label: 'Parts Sales Account' },
        { mappingType: 'sales_account', localKey: 'service_fee', externalId: '', externalCode: '', externalNameSnapshot: '', label: 'Service / Fee Account' },
        { mappingType: 'sales_account', localKey: 'discount', externalId: '', externalCode: '', externalNameSnapshot: '', label: 'Discount Account' },
        { mappingType: 'tax_rate', localKey: 'standard_vat', externalId: '', externalCode: '', externalNameSnapshot: '', label: 'Standard VAT Rate (20%)' },
        { mappingType: 'tax_rate', localKey: 'reduced_vat', externalId: '', externalCode: '', externalNameSnapshot: '', label: 'Reduced VAT Rate (5%)' },
        { mappingType: 'tax_rate', localKey: 'zero_rated', externalId: '', externalCode: '', externalNameSnapshot: '', label: 'Zero-Rated' },
        { mappingType: 'tax_rate', localKey: 'exempt', externalId: '', externalCode: '', externalNameSnapshot: '', label: 'Exempt' },
        { mappingType: 'sales_account', localKey: 'default_customer', externalId: '', externalCode: '', externalNameSnapshot: '', label: 'Default Customer Account (Debtors)' },
        { mappingType: 'bank_account', localKey: 'bank_clearing', externalId: '', externalCode: '', externalNameSnapshot: '', label: 'Bank / Clearing Account (Payments)' },
      ];

      // Pre-fill from existing mappings
      for (const m of existing) {
        const entry = existing.find((e) => e.localKey === m.local_key);
        if (entry) {
          entry.externalId = m.external_id || '';
          entry.externalCode = m.external_code || '';
          entry.externalNameSnapshot = m.external_name_snapshot || '';
        }
      }

      setMappings(mappingData.length > 0 ? existing.map((e) => {
        const found = mappingData.find((m: AccountingMapping) => m.local_key === e.localKey);
        if (found && found.external_id) {
          return { ...e, externalId: found.external_id, externalCode: found.external_code || '', externalNameSnapshot: found.external_name_snapshot || '' };
        }
        return e;
      }) : existing);
    } catch (e: any) {
      setError(e.message || 'Failed to load mapping data');
    } finally {
      setLoading(false);
    }
  }

  function handleMappingChange(localKey: string, externalId: string) {
    setMappings((prev) =>
      prev.map((m) => {
        if (m.localKey !== localKey) return m;
        const acct = accounts.find((a) => a.id === externalId);
        return {
          ...m,
          externalId,
          externalCode: acct?.code || '',
          externalNameSnapshot: acct?.name || '',
        };
      })
    );
  }

  async function handleSave() {
    try {
      setSaving(true);
      setSaveMessage(null);
      setError(null);

      const data = mappings.map((m) => ({
        mappingType: m.mappingType,
        localKey: m.localKey,
        externalId: m.externalId,
        externalCode: m.externalCode,
        externalNameSnapshot: m.externalNameSnapshot,
      }));

      await saveAccountingMappings('xero', data);
      setSaveMessage('Mappings saved successfully.');
      setTimeout(() => setSaveMessage(null), 3000);
    } catch (e: any) {
      setError(e.message || 'Failed to save mappings');
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <PageLoading />;
  if (error && accounts.length === 0) return <ErrorState message={error} onRetry={loadData} />;

  const revenueAccounts = accounts.filter((a) => a.class === 'REVENUE');
  const bankAccounts = accounts.filter((a) => a.class === 'ASSET' && a.type === 'BANK');
  const debtorAccounts = accounts.filter((a) => a.class === 'ASSET' && a.type === 'CURRENT');

  return (
    <div className="max-w-3xl mx-auto">
      <div className="mb-8">
        <Link to="/dashboard/settings/integrations/xero" className="text-sm text-foreground-500 hover:text-foreground-700 mb-2 inline-flex items-center gap-1">
          <i className="ri-arrow-left-line"></i> Xero Integration
        </Link>
        <h1 className="text-2xl font-bold text-foreground-950 font-heading">Account Mapping</h1>
        <p className="text-sm text-foreground-600 mt-1">Map GarageFlow categories to your Xero chart of accounts and tax rates.</p>
      </div>

      {error && (
        <div className="p-3 rounded-md bg-red-50 text-red-700 text-sm mb-4">{error}</div>
      )}
      {saveMessage && (
        <div className="p-3 rounded-md bg-green-50 text-green-700 text-sm mb-4">{saveMessage}</div>
      )}

      <div className="rounded-lg border border-background-200 bg-background-50 p-6 mb-5">
        <h2 className="font-semibold text-foreground-950 mb-1">Sales Accounts</h2>
        <p className="text-xs text-foreground-500 mb-4">Map GarageFlow revenue to Xero accounts</p>

        <div className="space-y-4">
          {mappings.filter((m) => m.mappingType === 'sales_account').map((m) => (
            <div key={m.localKey}>
              <label className="block text-sm font-medium text-foreground-800 mb-1">{m.label}</label>
              <select
                value={m.externalId}
                onChange={(e) => handleMappingChange(m.localKey, e.target.value)}
                className="w-full px-3 py-2 rounded-md border border-background-200 bg-background-50 text-sm text-foreground-900 focus:outline-none focus:ring-2 focus:ring-primary-400"
              >
                <option value="">-- Select Xero Account --</option>
                <optgroup label="Revenue">
                  {revenueAccounts.map((a) => (
                    <option key={a.id} value={a.id}>{a.code} — {a.name}</option>
                  ))}
                </optgroup>
                <optgroup label="Debtors">
                  {debtorAccounts.map((a) => (
                    <option key={a.id} value={a.id}>{a.code} — {a.name}</option>
                  ))}
                </optgroup>
              </select>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-lg border border-background-200 bg-background-50 p-6 mb-5">
        <h2 className="font-semibold text-foreground-950 mb-1">Tax Rates</h2>
        <p className="text-xs text-foreground-500 mb-4">Map GarageFlow VAT rates to Xero tax types</p>

        <div className="space-y-4">
          {mappings.filter((m) => m.mappingType === 'tax_rate').map((m) => (
            <div key={m.localKey}>
              <label className="block text-sm font-medium text-foreground-800 mb-1">{m.label}</label>
              <select
                value={m.externalId}
                onChange={(e) => handleMappingChange(m.localKey, e.target.value)}
                className="w-full px-3 py-2 rounded-md border border-background-200 bg-background-50 text-sm text-foreground-900 focus:outline-none focus:ring-2 focus:ring-primary-400"
              >
                <option value="">-- Select Tax Rate --</option>
                {taxRates.map((t) => (
                  <option key={t.id} value={t.id}>{t.name} ({t.displayTaxRate}%) — {t.taxType}</option>
                ))}
              </select>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-lg border border-background-200 bg-background-50 p-6 mb-5">
        <h2 className="font-semibold text-foreground-950 mb-1">Payment Account</h2>
        <p className="text-xs text-foreground-500 mb-4">Bank account for recording customer payments</p>

        <div className="space-y-4">
          {mappings.filter((m) => m.mappingType === 'bank_account').map((m) => (
            <div key={m.localKey}>
              <label className="block text-sm font-medium text-foreground-800 mb-1">{m.label}</label>
              <select
                value={m.externalId}
                onChange={(e) => handleMappingChange(m.localKey, e.target.value)}
                className="w-full px-3 py-2 rounded-md border border-background-200 bg-background-50 text-sm text-foreground-900 focus:outline-none focus:ring-2 focus:ring-primary-400"
              >
                <option value="">-- Select Bank Account --</option>
                {bankAccounts.map((a) => (
                  <option key={a.id} value={a.id}>{a.code} — {a.name}</option>
                ))}
              </select>
            </div>
          ))}
        </div>
      </div>

      {/* Mapped summary */}
      <div className="rounded-lg border border-background-200 bg-background-50 p-6">
        <h2 className="font-semibold text-foreground-950 mb-3">Mapping Summary</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
          {mappings.map((m) => (
            <div key={m.localKey} className="flex items-center gap-2 py-1">
              {m.externalId ? (
                <i className="ri-checkbox-circle-fill text-green-600"></i>
              ) : (
                <i className="ri-error-warning-line text-amber-600"></i>
              )}
              <span className="text-foreground-700">{m.label}</span>
              <span className="text-foreground-500 text-xs">
                {m.externalCode ? `${m.externalCode} — ${m.externalNameSnapshot}` : 'Not set'}
              </span>
            </div>
          ))}
        </div>

        <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-background-200">
          <Link to="/dashboard/settings/integrations/xero" className="px-4 py-2 rounded-md bg-background-100 text-sm text-foreground-700 hover:bg-background-200 transition-colors whitespace-nowrap">
            Cancel
          </Link>
          <button
            onClick={handleSave}
            disabled={saving}
            className="px-5 py-2 rounded-md bg-primary-500 text-background-50 text-sm font-medium hover:bg-primary-600 disabled:opacity-50 transition-colors whitespace-nowrap"
          >
            {saving ? 'Saving...' : 'Save Mappings'}
          </button>
        </div>
      </div>
    </div>
  );
}