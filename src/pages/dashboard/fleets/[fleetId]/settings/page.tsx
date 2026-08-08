import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { createFleetContact, listFleetContacts, deleteFleetContact, inviteFleetPortalUser, listFleetPortalInvitations, revokeFleetPortalInvitation } from '@/lib/dataClient';
import { PageLoading } from '@/components/feature/LoadingState';
import ErrorState from '@/components/feature/ErrorState';
import type { FleetContact, FleetPortalInvitation } from '@/types/fleet';
import { FLEET_CONTACT_TYPE_LABELS, FLEET_PORTAL_ROLE_LABELS } from '@/types/fleet';

export default function FleetSettingsPage() {
  const { fleetId } = useParams<{ fleetId: string }>();
  const [contacts, setContacts] = useState<FleetContact[]>([]);
  const [invitations, setInvitations] = useState<FleetPortalInvitation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showContactForm, setShowContactForm] = useState(false);
  const [showInviteForm, setShowInviteForm] = useState(false);
  const [contactForm, setContactForm] = useState({ name: '', email: '', jobTitle: '', contactType: 'manager', isPrimary: false, canApproveWork: false, canViewFinancials: false });
  const [inviteForm, setInviteForm] = useState({ email: '', role: 'driver' });
  const [saving, setSaving] = useState(false);

  useEffect(() => { if (fleetId) load(); }, [fleetId]);

  async function load() {
    try { setLoading(true); setError('');
      const [c, i] = await Promise.all([listFleetContacts(fleetId!), listFleetPortalInvitations(fleetId!)]);
      setContacts(c); setInvitations(i);
    } catch (e: any) { setError(e.message); }
    finally { setLoading(false); }
  }

  async function handleAddContact() {
    if (!contactForm.name.trim() || !fleetId) return;
    try { setSaving(true); await createFleetContact({ ...contactForm, fleetAccountId: fleetId }); setShowContactForm(false); setContactForm({ name: '', email: '', jobTitle: '', contactType: 'manager', isPrimary: false, canApproveWork: false, canViewFinancials: false }); await load(); }
    catch (e: any) { setError(e.message); }
    finally { setSaving(false); }
  }

  async function handleInvite() {
    if (!inviteForm.email.trim() || !fleetId) return;
    try { setSaving(true); await inviteFleetPortalUser({ fleetAccountId: fleetId, email: inviteForm.email, role: inviteForm.role }); setShowInviteForm(false); setInviteForm({ email: '', role: 'driver' }); await load(); }
    catch (e: any) { setError(e.message); }
    finally { setSaving(false); }
  }

  async function handleRevoke(invitationId: string) {
    try { await revokeFleetPortalInvitation(invitationId); await load(); }
    catch (e: any) { setError(e.message); }
  }

  if (loading) return <PageLoading />;
  if (error) return <ErrorState message={error} onRetry={load} />;

  return (
    <div className="space-y-6">
      <div>
        <Link to={`/dashboard/fleets/${fleetId}`} className="text-sm text-foreground-500 hover:text-foreground-700 mb-1 inline-block"><i className="ri-arrow-left-line mr-1" aria-hidden="true"></i>Back</Link>
        <h1 className="text-2xl font-bold text-foreground-950 font-heading">Fleet Settings</h1>
      </div>

      {/* Contacts */}
      <div className="bg-background-50 border border-background-200 rounded-lg p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-foreground-900">Contacts</h3>
          <button onClick={() => setShowContactForm(!showContactForm)} className="whitespace-nowrap inline-flex items-center gap-1 px-3 py-1.5 rounded-md text-sm font-medium text-primary-600 hover:bg-primary-50 transition-colors"><i className="ri-add-line" aria-hidden="true"></i> Add</button>
        </div>
        {showContactForm && (
          <div className="mb-4 p-4 bg-background-100 rounded-md space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input type="text" placeholder="Name" value={contactForm.name} onChange={e => setContactForm({...contactForm, name: e.target.value})} className="w-full px-3 py-2 rounded-md border border-background-200 bg-background-50 text-sm" />
              <input type="email" placeholder="Email" value={contactForm.email} onChange={e => setContactForm({...contactForm, email: e.target.value})} className="w-full px-3 py-2 rounded-md border border-background-200 bg-background-50 text-sm" />
              <input type="text" placeholder="Job Title" value={contactForm.jobTitle} onChange={e => setContactForm({...contactForm, jobTitle: e.target.value})} className="w-full px-3 py-2 rounded-md border border-background-200 bg-background-50 text-sm" />
            </div>
            <div className="flex items-center gap-4 flex-wrap">
              <label className="flex items-center gap-1.5 text-sm"><input type="checkbox" checked={contactForm.isPrimary} onChange={e => setContactForm({...contactForm, isPrimary: e.target.checked})} /> Primary</label>
              <label className="flex items-center gap-1.5 text-sm"><input type="checkbox" checked={contactForm.canApproveWork} onChange={e => setContactForm({...contactForm, canApproveWork: e.target.checked})} /> Can Approve</label>
              <label className="flex items-center gap-1.5 text-sm"><input type="checkbox" checked={contactForm.canViewFinancials} onChange={e => setContactForm({...contactForm, canViewFinancials: e.target.checked})} /> View Financials</label>
            </div>
            <div className="flex gap-2">
              <button onClick={handleAddContact} disabled={saving} className="whitespace-nowrap px-3 py-1.5 rounded-md bg-primary-500 text-background-50 text-xs font-medium">{saving ? 'Saving...' : 'Save'}</button>
              <button onClick={() => setShowContactForm(false)} className="whitespace-nowrap px-3 py-1.5 rounded-md text-xs font-medium text-foreground-600 hover:bg-background-50">Cancel</button>
            </div>
          </div>
        )}
        <div className="space-y-2">
          {contacts.map(c => (
            <div key={c.id} className="flex items-center justify-between py-2 border-b border-background-100 last:border-0">
              <div className="text-sm">
                <span className="font-medium text-foreground-800">{c.name}</span>
                <span className="text-foreground-500 ml-2">{FLEET_CONTACT_TYPE_LABELS[c.contactType]}</span>
                {c.isPrimary && <span className="text-xs text-primary-600 ml-2">(Primary)</span>}
                {c.email && <span className="text-foreground-500 ml-2">· {c.email}</span>}
              </div>
              <button onClick={() => deleteFleetContact(c.id).then(load)} className="text-xs text-red-600 hover:text-red-800">Remove</button>
            </div>
          ))}
          {!contacts.length && <p className="text-sm text-foreground-500">No contacts yet</p>}
        </div>
      </div>

      {/* Portal Invitations */}
      <div className="bg-background-50 border border-background-200 rounded-lg p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-foreground-900">Portal Invitations</h3>
          <button onClick={() => setShowInviteForm(!showInviteForm)} className="whitespace-nowrap inline-flex items-center gap-1 px-3 py-1.5 rounded-md text-sm font-medium text-primary-600 hover:bg-primary-50 transition-colors"><i className="ri-mail-line" aria-hidden="true"></i> Invite</button>
        </div>
        {showInviteForm && (
          <div className="mb-4 p-4 bg-background-100 rounded-md space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input type="email" placeholder="Email" value={inviteForm.email} onChange={e => setInviteForm({...inviteForm, email: e.target.value})} className="w-full px-3 py-2 rounded-md border border-background-200 bg-background-50 text-sm" />
              <select value={inviteForm.role} onChange={e => setInviteForm({...inviteForm, role: e.target.value})} className="w-full px-3 py-2 rounded-md border border-background-200 bg-background-50 text-sm">
                {Object.entries(FLEET_PORTAL_ROLE_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </div>
            <div className="flex gap-2">
              <button onClick={handleInvite} disabled={saving} className="whitespace-nowrap px-3 py-1.5 rounded-md bg-primary-500 text-background-50 text-xs font-medium">{saving ? 'Sending...' : 'Send Invitation'}</button>
              <button onClick={() => setShowInviteForm(false)} className="whitespace-nowrap px-3 py-1.5 rounded-md text-xs font-medium text-foreground-600 hover:bg-background-50">Cancel</button>
            </div>
          </div>
        )}
        <div className="space-y-2">
          {invitations.map(inv => (
            <div key={inv.id} className="flex items-center justify-between py-2 border-b border-background-100 last:border-0">
              <div className="text-sm">
                <span className="font-medium text-foreground-800">{inv.emailSnapshot}</span>
                <span className="text-foreground-500 ml-2">{FLEET_PORTAL_ROLE_LABELS[inv.role] || inv.role}</span>
                <span className={`ml-2 text-xs ${inv.status === 'pending' ? 'text-amber-600' : inv.status === 'accepted' ? 'text-green-600' : 'text-foreground-500'}`}>{inv.status}</span>
              </div>
              {inv.status === 'pending' && <button onClick={() => handleRevoke(inv.id)} className="text-xs text-red-600 hover:text-red-800">Revoke</button>}
            </div>
          ))}
          {!invitations.length && <p className="text-sm text-foreground-500">No portal invitations yet</p>}
        </div>
      </div>
    </div>
  );
}