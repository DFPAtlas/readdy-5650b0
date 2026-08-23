import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '@/lib/supabase';
import type { GarageEntitlement } from '@/types';
import { PageLoading } from '@/components/feature/LoadingState';
import ErrorState from '@/components/feature/ErrorState';

export default function AdminGarageEntitlements() {
  const [entitlements, setEntitlements] = useState<GarageEntitlement[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      try {
        setLoading(true);
        const { data, error: err } = await supabase.from('garage_entitlements').select('*').order('created_at', { ascending: false });
        if (err) throw new Error(err.message);
        setEntitlements((data || []).map((r: any) => ({
          id: r.id, garageId: r.garage_id, featureKey: r.feature_key,
          status: r.status, startsAt: r.starts_at, trialEndsAt: r.trial_ends_at,
          endsAt: r.ends_at, grantedBy: r.granted_by, reason: r.reason,
          createdAt: r.created_at, updatedAt: r.updated_at,
        })));
        setError(null);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  async function updateEntitlementStatus(id: string, status: string) {
    try {
      const { error: err } = await supabase.from('garage_entitlements').update({ status, updated_at: new Date().toISOString() }).eq('id', id);
      if (err) throw new Error(err.message);
      const { data } = await supabase.from('garage_entitlements').select('*').order('created_at', { ascending: false });
      setEntitlements((data || []).map((r: any) => ({
        id: r.id, garageId: r.garage_id, featureKey: r.feature_key,
        status: r.status, startsAt: r.starts_at, trialEndsAt: r.trial_ends_at,
        endsAt: r.ends_at, grantedBy: r.granted_by, reason: r.reason,
        createdAt: r.created_at, updatedAt: r.updated_at,
      })));
    } catch (err: any) {
      setError(err.message);
    }
  }

  if (loading) return <PageLoading />;
  if (error) return <ErrorState message={error} onRetry={() => window.location.reload()} />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground-950 font-heading">Garage Entitlements</h1>
          <p className="text-sm text-foreground-600 mt-1">Manage AI Receptionist add-on entitlements</p>
        </div>
      </div>

      <div className="bg-background-50 border border-background-200 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-background-50">
              <tr className="border-b border-background-200">
                <th className="text-left px-5 py-3 text-xs font-medium text-foreground-500 uppercase">Garage ID</th>
                <th className="text-left px-5 py-3 text-xs font-medium text-foreground-500 uppercase">Feature</th>
                <th className="text-left px-5 py-3 text-xs font-medium text-foreground-500 uppercase">Status</th>
                <th className="text-left px-5 py-3 text-xs font-medium text-foreground-500 uppercase">Trial Ends</th>
                <th className="text-left px-5 py-3 text-xs font-medium text-foreground-500 uppercase">Reason</th>
                <th className="text-left px-5 py-3 text-xs font-medium text-foreground-500 uppercase">Created</th>
                <th className="text-right px-5 py-3 text-xs font-medium text-foreground-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody>
              {entitlements.length === 0 ? (
                <tr><td colSpan={7} className="px-5 py-12 text-center text-foreground-500">No entitlements found</td></tr>
              ) : (
                entitlements.map((ent) => (
                  <tr key={ent.id} className="border-b border-background-100 hover:bg-background-50">
                    <td className="px-5 py-3 font-mono text-xs text-foreground-600">{ent.garageId.substring(0, 8)}...</td>
                    <td className="px-5 py-3 text-foreground-900 font-medium">{ent.featureKey}</td>
                    <td className="px-5 py-3">
                      <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${ent.status === 'active' ? 'bg-primary-50 text-primary-700' : ent.status === 'trial' ? 'bg-accent-50 text-accent-700' : 'bg-accent-50 text-accent-700'}`}>
                        {ent.status}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-foreground-600 whitespace-nowrap">{ent.trialEndsAt ? new Date(ent.trialEndsAt).toLocaleDateString('en-GB') : '—'}</td>
                    <td className="px-5 py-3 text-foreground-600 max-w-[150px] truncate">{ent.reason || '—'}</td>
                    <td className="px-5 py-3 text-foreground-600 whitespace-nowrap">{new Date(ent.createdAt).toLocaleDateString('en-GB')}</td>
                    <td className="px-5 py-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        {ent.status !== 'active' && <button onClick={() => updateEntitlementStatus(ent.id, 'active')} className="px-2 py-1 text-xs font-medium rounded bg-primary-50 text-primary-700 hover:bg-primary-100 whitespace-nowrap">Activate</button>}
                        {ent.status !== 'suspended' && <button onClick={() => updateEntitlementStatus(ent.id, 'suspended')} className="px-2 py-1 text-xs font-medium rounded bg-secondary-50 text-secondary-700 hover:bg-secondary-100 whitespace-nowrap">Suspend</button>}
                        {ent.status !== 'revoked' && <button onClick={() => updateEntitlementStatus(ent.id, 'revoked')} className="px-2 py-1 text-xs font-medium rounded bg-accent-50 text-accent-700 hover:bg-accent-100 whitespace-nowrap">Revoke</button>}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}