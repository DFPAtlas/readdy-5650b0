import { useState } from 'react';
import { supabase } from '@/lib/supabase';
import { GARAGE_ROLE_LABELS, GARAGE_ROLE_SUMMARIES } from '@/types';
import type { GarageRole } from '@/types';

const INVITE_ROLES: { value: GarageRole; ownerOnly: boolean; managerCan: boolean }[] = [
  { value: 'manager', ownerOnly: true, managerCan: false },
  { value: 'service_advisor', ownerOnly: false, managerCan: true },
  { value: 'technician', ownerOnly: false, managerCan: true },
  { value: 'reception', ownerOnly: false, managerCan: true },
  { value: 'accountant', ownerOnly: true, managerCan: false },
  { value: 'read_only', ownerOnly: false, managerCan: true },
];

interface Props {
  open: boolean;
  onClose: () => void;
  onDone: () => void;
  isOwner: boolean;
  isManager: boolean;
}

export default function InviteMemberModal({ open, onClose, onDone, isOwner, isManager }: Props) {
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [jobTitle, setJobTitle] = useState('');
  const [role, setRole] = useState<GarageRole>('technician');
  const [tempAccessDays, setTempAccessDays] = useState<number>(0);
  const [confirmed, setConfirmed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  if (!open) return null;

  const availableRoles = INVITE_ROLES.filter((r) => {
    if (r.ownerOnly && !isOwner) return false;
    if (r.ownerOnly && isOwner) return true;
    return isOwner || (isManager && r.managerCan);
  });

  const handleSubmit = async () => {
    setError(null);
    if (!displayName.trim() || !email.trim()) {
      setError('Full name and email are required.');
      return;
    }
    if (!confirmed) {
      setError('Please confirm this person should have access.');
      return;
    }

    setLoading(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw new Error('Not authenticated');

      const functionUrl = `${import.meta.env.VITE_PUBLIC_SUPABASE_URL}/functions/v1/invite-garage-member-v2`;
      const payload: Record<string, any> = {
        display_name: displayName.trim(),
        email: email.trim().toLowerCase(),
        job_title: jobTitle.trim() || undefined,
        role,
      };
      if (tempAccessDays > 0) payload.temporary_access_days = tempAccessDays;

      const res = await fetch(functionUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session.access_token}` },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to send invitation');
      }

      setSuccess(true);
      setTimeout(() => {
        onClose();
        onDone();
        resetForm();
      }, 1500);
    } catch (err: any) {
      setError(err.message || 'Failed to send invitation');
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setDisplayName('');
    setEmail('');
    setJobTitle('');
    setRole('technician');
    setTempAccessDays(0);
    setConfirmed(false);
    setError(null);
    setSuccess(false);
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label="Invite team member">
      <div className="absolute inset-0 bg-black/40" onClick={handleClose} aria-hidden="true"></div>
      <div className="relative bg-background-50 rounded-xl border border-background-200 shadow-lg w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-lg font-semibold text-foreground-950 font-heading">Invite Team Member</h2>
            <button onClick={handleClose} className="w-8 h-8 flex items-center justify-center rounded-md hover:bg-background-100 transition-colors" aria-label="Close">
              <i className="ri-close-line text-lg text-foreground-500"></i>
            </button>
          </div>

          {success ? (
            <div className="py-8 text-center">
              <div className="w-12 h-12 flex items-center justify-center rounded-full bg-green-50 mx-auto mb-3">
                <i className="ri-check-line text-green-600 text-xl"></i>
              </div>
              <p className="text-sm font-medium text-foreground-900">Invitation sent!</p>
              <p className="text-xs text-foreground-500 mt-1">{email} will receive an email shortly.</p>
            </div>
          ) : (
            <>
              {error && (
                <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700 flex items-start gap-2">
                  <i className="ri-error-warning-line shrink-0 mt-0.5" aria-hidden="true"></i>
                  {error}
                </div>
              )}

              <div className="space-y-4">
                <div>
                  <label htmlFor="invite-name" className="block text-sm font-medium text-foreground-700 mb-1">Full name</label>
                  <input
                    id="invite-name"
                    type="text"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-background-200 rounded-md bg-background-50 focus:outline-none focus:ring-2 focus:ring-primary-200 focus:border-primary-300"
                    placeholder="John Smith"
                  />
                </div>
                <div>
                  <label htmlFor="invite-email" className="block text-sm font-medium text-foreground-700 mb-1">Email address</label>
                  <input
                    id="invite-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-background-200 rounded-md bg-background-50 focus:outline-none focus:ring-2 focus:ring-primary-200 focus:border-primary-300"
                    placeholder="john@garage.co.uk"
                  />
                </div>
                <div>
                  <label htmlFor="invite-job" className="block text-sm font-medium text-foreground-700 mb-1">Job title <span className="text-foreground-400">(optional)</span></label>
                  <input
                    id="invite-job"
                    type="text"
                    value={jobTitle}
                    onChange={(e) => setJobTitle(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-background-200 rounded-md bg-background-50 focus:outline-none focus:ring-2 focus:ring-primary-200 focus:border-primary-300"
                    placeholder="Senior Technician"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground-700 mb-2">Role</label>
                  <div className="grid grid-cols-2 gap-2">
                    {availableRoles.map((r) => (
                      <button
                        key={r.value}
                        type="button"
                        onClick={() => setRole(r.value)}
                        className={`text-left p-3 rounded-lg border transition-colors ${
                          role === r.value
                            ? 'border-primary-300 bg-primary-50'
                            : 'border-background-200 hover:border-background-300 bg-background-50'
                        }`}
                      >
                        <span className="text-sm font-medium text-foreground-900 block">{GARAGE_ROLE_LABELS[r.value]}</span>
                        <span className="text-xs text-foreground-500 mt-0.5 block leading-relaxed">
                          {GARAGE_ROLE_SUMMARIES[r.value]}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
                {isOwner && (
                  <div>
                    <label className="block text-sm font-medium text-foreground-700 mb-1">Temporary access <span className="text-foreground-400">(optional)</span></label>
                    <select
                      value={tempAccessDays}
                      onChange={(e) => setTempAccessDays(Number(e.target.value))}
                      className="w-full px-3 py-2 text-sm border border-background-200 rounded-md bg-background-50 focus:outline-none focus:ring-2 focus:ring-primary-200"
                    >
                      <option value={0}>Permanent access</option>
                      <option value={7}>7 days</option>
                      <option value={14}>14 days</option>
                      <option value={30}>30 days</option>
                      <option value={90}>90 days</option>
                      <option value={180}>6 months</option>
                    </select>
                    <p className="text-xs text-foreground-500 mt-1">Use for temporary staff, contractors or seasonal workers.</p>
                  </div>
                )}
                <label className="flex items-start gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={confirmed}
                    onChange={(e) => setConfirmed(e.target.checked)}
                    className="mt-0.5 w-4 h-4 rounded border-background-300 text-primary-500 focus:ring-primary-400"
                  />
                  <span className="text-sm text-foreground-600">
                    I confirm this person should have access to this garage&apos;s GarageFlow account.
                  </span>
                </label>
              </div>

              <div className="mt-6 flex gap-3 justify-end">
                <button
                  type="button"
                  onClick={handleClose}
                  className="px-4 py-2 text-sm font-medium text-foreground-600 hover:text-foreground-800 hover:bg-background-100 rounded-md transition-colors whitespace-nowrap"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSubmit}
                  disabled={loading || !confirmed}
                  className="px-5 py-2 text-sm font-semibold text-background-50 bg-primary-500 hover:bg-primary-600 disabled:bg-foreground-300 disabled:cursor-not-allowed rounded-md transition-colors whitespace-nowrap"
                >
                  {loading ? 'Sending...' : 'Send Team Invitation'}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}