import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { listFleetContacts, createFleetContact, updateFleetContact, deleteFleetContact } from '@/lib/dataClient';
import { PageLoading } from '@/components/feature/LoadingState';
import ErrorState from '@/components/feature/ErrorState';
import EmptyState from '@/components/feature/EmptyState';
import type { FleetContact } from '@/types/fleet';
import { FLEET_CONTACT_TYPE_LABELS, formatFleetMinorCurrency } from '@/types/fleet';

const EMPTY_FORM = {
  name: '',
  jobTitle: '',
  email: '',
  phone: '',
  contactType: 'workshop_contact',
  isPrimary: false,
  canApproveWork: false,
  approvalLimitPounds: '',
  canViewFinancials: false,
};

export default function FleetContactsPage() {
  const { fleetId } = useParams<{ fleetId: string }>();
  const [contacts, setContacts] = useState<FleetContact[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  useEffect(() => { if (fleetId) load(); }, [fleetId]);

  async function load() {
    try { setLoading(true); setError(''); setContacts(await listFleetContacts(fleetId!)); }
    catch (e: any) { setError(e.message); }
    finally { setLoading(false); }
  }

  function startAdd() {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setShowForm(true);
  }

  function startEdit(c: FleetContact) {
    setEditingId(c.id);
    setForm({
      name: c.name,
      jobTitle: c.jobTitle ?? '',
      email: c.email ?? '',
      phone: c.phone ?? '',
      contactType: c.contactType,
      isPrimary: c.isPrimary,
      canApproveWork: c.canApproveWork,
      approvalLimitPounds: c.approvalLimitMinor ? String(c.approvalLimitMinor / 100) : '',
      canViewFinancials: c.canViewFinancials,
    });
    setShowForm(true);
  }

  async function handleSubmit() {
    if (!form.name.trim() || !fleetId) return;
    try {
      setSaving(true);
      const payload = {
        fleetAccountId: fleetId,
        name: form.name.trim(),
        jobTitle: form.jobTitle.trim() || null,
        email: form.email.trim() || null,
        phone: form.phone.trim() || null,
        contactType: form.contactType,
        isPrimary: form.isPrimary,
        canApproveWork: form.canApproveWork,
        approvalLimitMinor: form.approvalLimitPounds ? Math.round(Number(form.approvalLimitPounds) * 100) : 0,
        canViewFinancials: form.canViewFinancials,
      };
      if (editingId) await updateFleetContact(editingId, payload);
      else await createFleetContact(payload);
      setShowForm(false);
      setForm(EMPTY_FORM);
      setEditingId(null);
      await load();
    } catch (e: any) { setError(e.message); }
    finally { setSaving(false); }
  }

  async function handleDelete(contactId: string) {
    try { await deleteFleetContact(contactId); await load(); }
    catch (e: any) { setError(e.message); }
  }

  if (loading) return <PageLoading />;
  if (error) return <ErrorState message={error} onRetry={load} />;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <Link to={`/dashboard/fleets/${fleetId}`} className="text-sm text-foreground-500 hover:text-foreground-700 mb-1 inline-block">
            <i className="ri-arrow-left-line mr-1" aria-hidden="true"></i>Back
          </Link>
          <h1 className="text-2xl font-bold text-foreground-950 font-heading">Fleet Contacts & Authorisers</h1>
          <p className="text-sm text-foreground-600 mt-1">Manage who books, drives, approves work and handles payments for this account</p>
        </div>
        <button onClick={startAdd} className="whitespace-nowrap inline-flex items-center gap-2 px-4 py-2.5 rounded-md bg-primary-500 text-background-50 text-sm font-medium hover:bg-primary-600 transition-colors">
          <i className="ri-add-line" aria-hidden="true"></i> Add Contact
        </button>
      </div>

      {showForm && (
        <div className="p-5 rounded-lg bg-background-50 border border-background-200 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-foreground-900">{editingId ? 'Edit Contact' : 'Add Contact'}</h3>
            <button onClick={() => setShowForm(false)} className="text-sm text-foreground-500 hover:text-foreground-700">Cancel</button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-foreground-700 mb-1">Name</label>
              <input type="text" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} className="w-full px-3 py-2 rounded-md border border-background-200 bg-background-50 text-sm" placeholder="Jane Smith" />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground-700 mb-1">Job title</label>
              <input type="text" value={form.jobTitle} onChange={e => setForm({ ...form, jobTitle: e.target.value })} className="w-full px-3 py-2 rounded-md border border-background-200 bg-background-50 text-sm" placeholder="Fleet Manager" />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground-700 mb-1">Responsibility</label>
              <select value={form.contactType} onChange={e => setForm({ ...form, contactType: e.target.value })} className="w-full px-3 py-2 rounded-md border border-background-200 bg-background-50 text-sm">
                {Object.entries(FLEET_CONTACT_TYPE_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground-700 mb-1">Email</label>
              <input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} className="w-full px-3 py-2 rounded-md border border-background-200 bg-background-50 text-sm" placeholder="jane@company.co.uk" />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground-700 mb-1">Phone</label>
              <input type="text" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} className="w-full px-3 py-2 rounded-md border border-background-200 bg-background-50 text-sm" placeholder="0161 000 0000" />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground-700 mb-1">Approval limit (£)</label>
              <input type="number" min="0" step="0.01" value={form.approvalLimitPounds} onChange={e => setForm({ ...form, approvalLimitPounds: e.target.value })} className="w-full px-3 py-2 rounded-md border border-background-200 bg-background-50 text-sm" placeholder="e.g. 2500" />
            </div>
          </div>

          <div className="flex items-center gap-5 flex-wrap pt-1">
            <label className="flex items-center gap-2 text-sm text-foreground-700">
              <input type="checkbox" checked={form.isPrimary} onChange={e => setForm({ ...form, isPrimary: e.target.checked })} /> Primary contact
            </label>
            <label className="flex items-center gap-2 text-sm text-foreground-700">
              <input type="checkbox" checked={form.canApproveWork} onChange={e => setForm({ ...form, canApproveWork: e.target.checked })} /> Can approve work
            </label>
            <label className="flex items-center gap-2 text-sm text-foreground-700">
              <input type="checkbox" checked={form.canViewFinancials} onChange={e => setForm({ ...form, canViewFinancials: e.target.checked })} /> Can view financials
            </label>
          </div>

          <div className="flex gap-3">
            <button onClick={handleSubmit} disabled={saving || !form.name.trim()} className="whitespace-nowrap px-4 py-2 rounded-md bg-primary-500 text-background-50 text-sm font-medium hover:bg-primary-600 disabled:opacity-50 transition-colors">
              {saving ? 'Saving…' : editingId ? 'Save Changes' : 'Add Contact'}
            </button>
            <button onClick={() => setShowForm(false)} className="whitespace-nowrap px-4 py-2 rounded-md text-sm font-medium text-foreground-600 hover:bg-background-100 transition-colors">Cancel</button>
          </div>
        </div>
      )}

      {!contacts.length ? (
        <EmptyState title="No contacts" description="Add your first fleet contact to manage bookings and approvals" primaryAction={{ label: 'Add Contact', onClick: startAdd }} />
      ) : (
        <div className="overflow-x-auto bg-background-50 border border-background-200 rounded-lg">
          <table className="w-full text-sm">
            <thead className="border-b border-background-200">
              <tr>
                <th className="text-left px-4 py-3 font-medium text-foreground-600 whitespace-nowrap">Contact</th>
                <th className="text-left px-4 py-3 font-medium text-foreground-600 whitespace-nowrap">Responsibility</th>
                <th className="text-left px-4 py-3 font-medium text-foreground-600 whitespace-nowrap">Approves Work</th>
                <th className="text-left px-4 py-3 font-medium text-foreground-600 whitespace-nowrap">Approval Limit</th>
                <th className="text-left px-4 py-3 font-medium text-foreground-600 whitespace-nowrap">Financials</th>
                <th className="text-right px-4 py-3 font-medium text-foreground-600 whitespace-nowrap">Actions</th>
              </tr>
            </thead>
            <tbody>
              {contacts.map((c) => (
                <tr key={c.id} className="border-b border-background-100 hover:bg-background-100/50">
                  <td className="px-4 py-3">
                    <p className="font-medium text-foreground-900">{c.name}{c.isPrimary && <span className="ml-1.5 text-xs text-primary-600 font-medium">Primary</span>}</p>
                    <p className="text-foreground-500">{c.jobTitle || '—'}</p>
                    <p className="text-foreground-500 text-xs">{c.email}{c.phone ? ` · ${c.phone}` : ''}</p>
                  </td>
                  <td className="px-4 py-3 text-foreground-700">{FLEET_CONTACT_TYPE_LABELS[c.contactType] || c.contactType}</td>
                  <td className="px-4 py-3">
                    {c.canApproveWork ? <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">Yes</span> : <span className="text-foreground-500">—</span>}
                  </td>
                  <td className="px-4 py-3 text-foreground-700">{c.canApproveWork && c.approvalLimitMinor > 0 ? formatFleetMinorCurrency(c.approvalLimitMinor) : '—'}</td>
                  <td className="px-4 py-3">
                    {c.canViewFinancials ? <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-amber-100 text-amber-800">Yes</span> : <span className="text-foreground-500">—</span>}
                  </td>
                  <td className="px-4 py-3 text-right whitespace-nowrap">
                    <button onClick={() => startEdit(c)} className="text-sm text-primary-600 hover:text-primary-700 mr-3">Edit</button>
                    <button onClick={() => handleDelete(c.id)} className="text-sm text-red-600 hover:text-red-700">Remove</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}