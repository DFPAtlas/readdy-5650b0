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
}

export default function ManageMemberModal({ member, open, onClose, onDone, actorRole }: Props) {
  const [action, setAction] = useState<'suspend' | 'restore' | 'remove' | 'change_role' | null>(
    member.status === 'suspended' ? 'restore' : null
  );
  const [newRole, setNewRole] = useState(member.role);
  const [reason, setReason] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  const isOwner = actorRole === 'owner';
  const isManager = actorRole === 'manager';

  const handleSubmit = async () => {
    setError(null);
    if (!action) return;
    setLoading(true);

    const actionBody: any = { action, member_id: member.id };
    if (action === 'change_role') actionBody.new_role = newRole;
    if (action === 'suspend' || action === 'remove') actionBody.reason = reason.trim() || undefined;

    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw new Error('Not authenticated');

      const functionUrl = `${import.meta.env.VITE_PUBLIC_SUPABASE_URL}/functions/v1/manage-garage-member`;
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

          <div className="mb-5 p-3 bg-background-100 rounded-lg">
            <p className="text-sm text-foreground-700"><strong>Role:</strong> {GARAGE_ROLE_LABELS[member.role]}</p>
            <p className="text-sm text-foreground-700 mt-0.5"><strong>Status:</strong> <span className="capitalize">{member.status}</span></p>
            {member.jobTitle && <p className="text-sm text-foreground-700 mt-0.5"><strong>Job:</strong> {member.jobTitle}</p>}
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
                {isOwner && (
                  <button
                    type="button"
                    onClick={() => setAction(action === 'change_role' ? null : 'change_role')}
                    className={`w-full text-left px-3 py-2.5 rounded-md text-sm font-medium transition-colors ${
                      action === 'change_role' ? 'bg-primary-50 text-primary-700' : 'hover:bg-background-100 text-foreground-700'
                    }`}
                  >
                    <i className="ri-shield-user-line mr-2" aria-hidden="true"></i>
                    Change role
                  </button>
                )}
                {(isOwner || (isManager && ['technician', 'service_advisor'].includes(member.role))) && member.role !== 'owner' && (
                  <button
                    type="button"
                    onClick={() => setAction(action === 'suspend' ? null : 'suspend')}
                    className={`w-full text-left px-3 py-2.5 rounded-md text-sm font-medium transition-colors ${
                      action === 'suspend' ? 'bg-amber-50 text-amber-700' : 'hover:bg-background-100 text-foreground-700'
                    }`}
                  >
                    <i className="ri-pause-circle-line mr-2" aria-hidden="true"></i>
                    Suspend
                  </button>
                )}
                {isOwner && (
                  <button
                    type="button"
                    onClick={() => setAction(action === 'remove' ? null : 'remove')}
                    className={`w-full text-left px-3 py-2.5 rounded-md text-sm font-medium transition-colors ${
                      action === 'remove' ? 'bg-red-50 text-red-700' : 'hover:bg-background-100 text-foreground-700'
                    }`}
                  >
                    <i className="ri-user-unfollow-line mr-2" aria-hidden="true"></i>
                    Remove from team
                  </button>
                )}
              </>
            )}
            {member.status === 'suspended' && (
              <button
                type="button"
                onClick={() => setAction(action === 'restore' ? null : 'restore')}
                className={`w-full text-left px-3 py-2.5 rounded-md text-sm font-medium transition-colors ${
                  action === 'restore' ? 'bg-green-50 text-green-700' : 'hover:bg-background-100 text-foreground-700'
                }`}
              >
                <i className="ri-play-circle-line mr-2" aria-hidden="true"></i>
                Restore access
              </button>
            )}
          </div>

          {action === 'change_role' && (
            <div className="mb-4">
              <label className="block text-sm font-medium text-foreground-700 mb-1">New role</label>
              <select
                value={newRole}
                onChange={(e) => setNewRole(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-background-200 rounded-md bg-background-50"
              >
                <option value="manager">Manager</option>
                <option value="service_advisor">Service Adviser</option>
                <option value="technician">Technician</option>
                <option value="accountant">Accountant</option>
              </select>
            </div>
          )}

          {(action === 'suspend' || action === 'remove') && (
            <div className="mb-4">
              <label className="block text-sm font-medium text-foreground-700 mb-1">Reason</label>
              <textarea
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-background-200 rounded-md bg-background-50 resize-none"
                rows={2}
                placeholder="Brief reason for this action..."
              />
            </div>
          )}

          {action && (
            <div className="flex gap-3 justify-end mt-4">
              <button
                onClick={onClose}
                className="px-4 py-2 text-sm font-medium text-foreground-600 hover:text-foreground-800 rounded-md transition-colors whitespace-nowrap"
              >
                Cancel
              </button>
              <button
                onClick={handleSubmit}
                disabled={loading}
                className={`px-5 py-2 text-sm font-semibold rounded-md transition-colors whitespace-nowrap ${
                  action === 'remove'
                    ? 'bg-red-500 hover:bg-red-600 text-white disabled:bg-red-300'
                    : action === 'suspend'
                      ? 'bg-amber-500 hover:bg-amber-600 text-white disabled:bg-amber-300'
                      : 'bg-primary-500 hover:bg-primary-600 text-white disabled:bg-primary-300'
                }`}
              >
                {loading ? 'Processing...' : action === 'remove' ? 'Remove Member' : action === 'suspend' ? 'Suspend Member' : action === 'restore' ? 'Restore Access' : 'Change Role'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}