import { useState } from 'react';
import { supabase } from '@/lib/supabase';
import type { GarageMember } from '@/types';
import { GARAGE_ROLE_LABELS } from '@/types';

interface Props {
  member: GarageMember;
  open: boolean;
  onClose: () => void;
  onDone: () => void;
  actorRole: string;
  actorMemberId: string;
}

export default function ManageMemberModal({ member, open, onClose, onDone, actorRole, actorMemberId }: Props) {
  const [action, setAction] = useState<'suspend' | 'restore' | 'remove' | 'change_role' | 'transfer_ownership' | 'set_temp_access' | 'end_temp_access' | null>(
    member.status === 'suspended' ? 'restore' : null
  );
  const [newRole, setNewRole] = useState(member.role);
  const [reason, setReason] = useState('');
  const [tempExpiry, setTempExpiry] = useState(member.temporaryAccessExpiry ? new Date(member.temporaryAccessExpiry).toISOString().slice(0, 10) : '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState('');

  if (!open) return null;

  const isOwner = actorRole === 'owner';
  const isManager = actorRole === 'manager';
  const isSelf = member.id === actorMemberId;
  const hasTempAccess = !!member.temporaryAccessExpiry;

  const needsConfirmation = action === 'transfer_ownership' || action === 'remove';

  const handleSubmit = async () => {
    setError(null);
    if (!action) return;

    if (needsConfirmation && confirmation !== 'CONFIRM') {
      setError('Please type CONFIRM to proceed.');
      return;
    }

    setLoading(true);

    const actionBody: Record<string, any> = { action, member_id: member.id };
    if (action === 'change_role') actionBody.new_role = newRole;
    if (action === 'suspend' || action === 'remove') actionBody.reason = reason.trim() || undefined;
    if (action === 'set_temp_access') actionBody.temporary_access_expiry = new Date(tempExpiry).toISOString();

    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw new Error('Not authenticated');

      const functionUrl = `${import.meta.env.VITE_PUBLIC_SUPABASE_URL}/functions/v1/manage-garage-member-v2`;
      const res = await fetch(functionUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session.access_token}` },
        body: JSON.stringify(actionBody),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to manage member');

      onDone();
      onClose();
    } catch (err: any) {
      setError(err.message || 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label={`Manage ${member.displayName}`}>
      <div className="absolute inset-0 bg-black/40" onClick={onClose} aria-hidden="true"></div>
      <div className="relative bg-background-50 rounded-xl border border-background-200 shadow-lg w-full max-w-md">
        <div className="p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-lg font-semibold text-foreground-950 font-heading">Manage {member.displayName}</h2>
            <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-md hover:bg-background-100 transition-colors" aria-label="Close">
              <i className="ri-close-line text-lg text-foreground-500"></i>
            </button>
          </div>

          <div className="mb-5 p-3 bg-background-100 rounded-lg space-y-1">
            <p className="text-sm text-foreground-700"><strong>Role:</strong> {GARAGE_ROLE_LABELS[member.role]}</p>
            <p className="text-sm text-foreground-700"><strong>Status:</strong> <span className="capitalize">{member.status}</span></p>
            {member.jobTitle && <p className="text-sm text-foreground-700"><strong>Job:</strong> {member.jobTitle}</p>}
            {hasTempAccess && (
              <p className="text-sm text-foreground-700">
                <strong>Temp access:</strong>{' '}
                <span className="inline-block px-1.5 py-0.5 text-xs font-medium rounded bg-amber-50 text-amber-700">
                  Expires {new Date(member.temporaryAccessExpiry!).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                </span>
              </p>
            )}
            {member.suspendedAt && member.suspensionReason && (
              <p className="text-sm text-foreground-600"><strong>Reason:</strong> {member.suspensionReason}</p>
            )}
          </div>

          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700 flex items-start gap-2">
              <i className="ri-error-warning-line shrink-0 mt-0.5" aria-hidden="true"></i>
              {error}
            </div>
          )}

          <div className="space-y-2 mb-4">
            {member.status === 'active' && (
              <>
                {isOwner && !isSelf && (
                  <button type="button" onClick={() => setAction(action === 'change_role' ? null : 'change_role')}
                    className={`w-full text-left px-3 py-2.5 rounded-md text-sm font-medium transition-colors ${action === 'change_role' ? 'bg-primary-50 text-primary-700' : 'hover:bg-background-100 text-foreground-700'}`}>
                    <i className="ri-shield-user-line mr-2" aria-hidden="true"></i>Change role
                  </button>
                )}
                {isOwner && !isSelf && member.status === 'active' && (
                  <button type="button" onClick={() => setAction(action === 'transfer_ownership' ? null : 'transfer_ownership')}
                    className={`w-full text-left px-3 py-2.5 rounded-md text-sm font-medium transition-colors ${action === 'transfer_ownership' ? 'bg-accent-50 text-accent-700' : 'hover:bg-background-100 text-foreground-700'}`}>
                    <i className="ri-exchange-line mr-2" aria-hidden="true"></i>Transfer ownership
                  </button>
                )}
                {(isOwner || isManager) && member.role !== 'owner' && (
                  <>
                    <button type="button" onClick={() => setAction(action === 'suspend' ? null : 'suspend')}
                      className={`w-full text-left px-3 py-2.5 rounded-md text-sm font-medium transition-colors ${action === 'suspend' ? 'bg-amber-50 text-amber-700' : 'hover:bg-background-100 text-foreground-700'}`}>
                      <i className="ri-pause-circle-line mr-2" aria-hidden="true"></i>Suspend
                    </button>
                    <button type="button" onClick={() => setAction(action === 'set_temp_access' ? null : 'set_temp_access')}
                      className={`w-full text-left px-3 py-2.5 rounded-md text-sm font-medium transition-colors ${action === 'set_temp_access' ? 'bg-secondary-50 text-secondary-700' : 'hover:bg-background-100 text-foreground-700'}`}>
                      <i className="ri-time-line mr-2" aria-hidden="true"></i>{hasTempAccess ? 'Change temp access' : 'Set temporary access'}
                    </button>
                  </>
                )}
                {isOwner && (
                  <button type="button" onClick={() => setAction(action === 'remove' ? null : 'remove')}
                    className={`w-full text-left px-3 py-2.5 rounded-md text-sm font-medium transition-colors ${action === 'remove' ? 'bg-red-50 text-red-700' : 'hover:bg-background-100 text-foreground-700'}`}>
                    <i className="ri-user-unfollow-line mr-2" aria-hidden="true"></i>Remove from team
                  </button>
                )}
              </>
            )}
            {member.status === 'suspended' && (
              <button type="button" onClick={() => setAction(action === 'restore' ? null : 'restore')}
                className={`w-full text-left px-3 py-2.5 rounded-md text-sm font-medium transition-colors ${action === 'restore' ? 'bg-green-50 text-green-700' : 'hover:bg-background-100 text-foreground-700'}`}>
                <i className="ri-play-circle-line mr-2" aria-hidden="true"></i>Restore access
              </button>
            )}
          </div>

          {action === 'change_role' && (
            <div className="mb-4">
              <label className="block text-sm font-medium text-foreground-700 mb-1">New role</label>
              <select value={newRole} onChange={(e) => setNewRole(e.target.value as typeof newRole)}
                className="w-full px-3 py-2 text-sm border border-background-200 rounded-md bg-background-50 focus:outline-none focus:ring-2 focus:ring-primary-200">
                <option value="manager">Manager</option>
                <option value="service_advisor">Service Adviser</option>
                <option value="technician">Technician</option>
                <option value="reception">Reception</option>
                <option value="accountant">Accountant</option>
                <option value="read_only">Read-only</option>
              </select>
            </div>
          )}

          {(action === 'suspend' || action === 'remove') && (
            <div className="mb-4">
              <label className="block text-sm font-medium text-foreground-700 mb-1">Reason</label>
              <textarea value={reason} onChange={(e) => setReason(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-background-200 rounded-md bg-background-50 resize-none focus:outline-none focus:ring-2 focus:ring-primary-200"
                rows={2} placeholder="Brief reason for this action..." />
            </div>
          )}

          {action === 'set_temp_access' && (
            <div className="mb-4">
              <label className="block text-sm font-medium text-foreground-700 mb-1">Expiry date</label>
              <input type="date" value={tempExpiry} onChange={(e) => setTempExpiry(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-background-200 rounded-md bg-background-50 focus:outline-none focus:ring-2 focus:ring-primary-200" />
              <p className="text-xs text-foreground-500 mt-1">Access will automatically expire after this date.</p>
            </div>
          )}

          {action === 'transfer_ownership' && (
            <div className="mb-4 p-3 bg-accent-50 border border-accent-200 rounded-lg">
              <p className="text-sm text-accent-800 mb-2">
                <strong>Warning:</strong> You are about to transfer garage ownership to <strong>{member.displayName}</strong>.
                Your role will change to Manager. This cannot be undone by you alone.
              </p>
              <label className="block text-sm font-medium text-foreground-700 mb-1">Type <strong>CONFIRM</strong> to proceed</label>
              <input type="text" value={confirmation} onChange={(e) => setConfirmation(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-background-200 rounded-md bg-background-50 focus:outline-none focus:ring-2 focus:ring-primary-200"
                placeholder="CONFIRM" />
            </div>
          )}

          {action === 'remove' && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-sm text-red-800 mb-2">
                <strong>Warning:</strong> This will remove <strong>{member.displayName}</strong> from the team.
                They will lose all garage access. Historical work records will be preserved.
              </p>
              <label className="block text-sm font-medium text-foreground-700 mb-1">Type <strong>CONFIRM</strong> to proceed</label>
              <input type="text" value={confirmation} onChange={(e) => setConfirmation(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-background-200 rounded-md bg-background-50 focus:outline-none focus:ring-2 focus:ring-primary-200"
                placeholder="CONFIRM" />
            </div>
          )}

          {action && (
            <div className="flex gap-3 justify-end mt-4">
              <button onClick={onClose}
                className="px-4 py-2 text-sm font-medium text-foreground-600 hover:text-foreground-800 rounded-md transition-colors whitespace-nowrap">
                Cancel
              </button>
              <button onClick={handleSubmit} disabled={loading || (needsConfirmation && confirmation !== 'CONFIRM')}
                className={`px-5 py-2 text-sm font-semibold rounded-md transition-colors whitespace-nowrap disabled:opacity-50 ${
                  action === 'remove' ? 'bg-red-500 hover:bg-red-600 text-white' :
                  action === 'suspend' ? 'bg-amber-500 hover:bg-amber-600 text-white' :
                  action === 'transfer_ownership' ? 'bg-accent-500 hover:bg-accent-600 text-white' :
                  'bg-primary-500 hover:bg-primary-600 text-white'
                }`}>
                {loading ? 'Processing...' :
                  action === 'remove' ? 'Remove Member' :
                  action === 'suspend' ? 'Suspend Member' :
                  action === 'restore' ? 'Restore Access' :
                  action === 'transfer_ownership' ? 'Transfer Ownership' :
                  action === 'set_temp_access' ? 'Set Temporary Access' :
                  'Change Role'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}