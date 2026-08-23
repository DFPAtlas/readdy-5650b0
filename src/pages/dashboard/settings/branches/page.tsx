import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useBranch } from '@/contexts/BranchContext';
import ErrorState from '@/components/feature/ErrorState';
import { supabase } from '@/lib/supabase';
import type { Branch, BranchGroup } from '@/types/branch';

export default function BranchSettingsPage() {
  const { currentGroup, availableBranches, currentBranchId, loading, error } = useBranch();
  const [showCreate, setShowCreate] = useState(false);
  const [editingBranch, setEditingBranch] = useState<Branch | null>(null);
  const [actionError, setActionError] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  // Create form
  const [newBranch, setNewBranch] = useState({ name: '', address: '', phone: '', timezone: 'Europe/London', branchCode: '' });

  // Edit form
  const [editForm, setEditForm] = useState({ displayName: '', address: '', phone: '', timezone: '' });

  async function handleCreate() {
    if (!newBranch.name.trim() || !currentGroup) return;
    setActionLoading(true);
    setActionError('');
    try {
      const res = await supabase.functions.invoke('manage-branches', {
        body: {
          action: 'create_branch',
          organisationId: currentGroup.id,
          name: newBranch.name.trim(),
          address: newBranch.address.trim() || undefined,
          phone: newBranch.phone.trim() || undefined,
          timezone: newBranch.timezone,
          branchCode: newBranch.branchCode.trim() || undefined,
        },
      });
      if (res.error) throw new Error(res.error.message || 'Failed');
      const data = res.data;
      if (data.error) throw new Error(data.error);

      setShowCreate(false);
      setNewBranch({ name: '', address: '', phone: '', timezone: 'Europe/London', branchCode: '' });
      window.location.reload();
    } catch (e: any) {
      setActionError(e.message);
    } finally {
      setActionLoading(false);
    }
  }

  function openEdit(branch: Branch) {
    setEditingBranch(branch);
    setEditForm({ displayName: branch.displayName || '', address: '', phone: '', timezone: branch.timezone || 'Europe/London' });
    setActionError('');
  }

  async function handleUpdate() {
    if (!editingBranch || !currentGroup) return;
    setActionLoading(true);
    setActionError('');
    try {
      const res = await supabase.functions.invoke('manage-branches', {
        body: {
          action: 'update_branch',
          organisationId: currentGroup.id,
          garageId: editingBranch.garageId,
          updates: {
            displayName: editForm.displayName,
            address: editForm.address || undefined,
            phone: editForm.phone || undefined,
            timezone: editForm.timezone,
          },
        },
      });
      if (res.error) throw new Error(res.error.message || 'Failed');
      const data = res.data;
      if (data.error) throw new Error(data.error);
      setEditingBranch(null);
      window.location.reload();
    } catch (e: any) {
      setActionError(e.message);
    } finally {
      setActionLoading(false);
    }
  }

  async function handleArchive(branch: Branch) {
    if (!currentGroup || !window.confirm(`Archive ${branch.displayName}? This will make the branch inactive.`)) return;
    setActionLoading(true);
    setActionError('');
    try {
      const res = await supabase.functions.invoke('manage-branches', {
        body: { action: 'archive_branch', organisationId: currentGroup.id, garageId: branch.garageId },
      });
      if (res.error) throw new Error(res.error.message || 'Failed');
      const data = res.data;
      if (data.error) throw new Error(data.error);
      window.location.reload();
    } catch (e: any) {
      setActionError(e.message);
    } finally {
      setActionLoading(false);
    }
  }

  async function handleReactivate(branch: Branch) {
    if (!currentGroup) return;
    setActionLoading(true);
    setActionError('');
    try {
      const res = await supabase.functions.invoke('manage-branches', {
        body: { action: 'reactivate_branch', organisationId: currentGroup.id, garageId: branch.garageId },
      });
      if (res.error) throw new Error(res.error.message || 'Failed');
      const data = res.data;
      if (data.error) throw new Error(data.error);
      window.location.reload();
    } catch (e: any) {
      setActionError(e.message);
    } finally {
      setActionLoading(false);
    }
  }

  async function handleSetDefault(branch: Branch) {
    if (!currentGroup || !window.confirm(`Set ${branch.displayName} as the default head office branch?`)) return;
    setActionLoading(true);
    setActionError('');
    try {
      const res = await supabase.functions.invoke('manage-branches', {
        body: { action: 'set_default_branch', organisationId: currentGroup.id, garageId: branch.garageId },
      });
      if (res.error) throw new Error(res.error.message || 'Failed');
      const data = res.data;
      if (data.error) throw new Error(data.error);
      window.location.reload();
    } catch (e: any) {
      setActionError(e.message);
    } finally {
      setActionLoading(false);
    }
  }

  if (loading) return <div className="flex items-center justify-center h-64"><p className="text-foreground-500">Loading branches...</p></div>;
  if (error) return <ErrorState message={error} onRetry={() => window.location.reload()} />;

  const allBranches = currentGroup?.branches || availableBranches;
  const activeBranches = allBranches.filter((b) => b.status === 'active');
  const inactiveBranches = allBranches.filter((b) => b.status !== 'active');

  return (
    <div className="max-w-5xl mx-auto">
      {/* Sub-nav */}
      <div className="flex items-center gap-4 mb-6 border-b border-background-200 pb-3">
        <Link to="/dashboard/settings" className="text-sm text-foreground-500 hover:text-foreground-700 pb-1 border-b-2 border-transparent">General</Link>
        <Link to="/dashboard/settings/team" className="text-sm text-foreground-500 hover:text-foreground-700 pb-1 border-b-2 border-transparent">Team</Link>
        <Link to="/dashboard/settings/billing" className="text-sm text-foreground-500 hover:text-foreground-700 pb-1 border-b-2 border-transparent">Billing</Link>
        <span className="text-sm font-medium text-foreground-900 pb-1 border-b-2 border-primary-500">Branches</span>
        <Link to="/dashboard/settings/security" className="text-sm text-foreground-500 hover:text-foreground-700 pb-1 border-b-2 border-transparent">Security</Link>
      </div>

      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground-950 font-heading">Branches</h1>
          {currentGroup && <p className="text-sm text-foreground-500 mt-1">{currentGroup.name} — {activeBranches.length} active branch{activeBranches.length !== 1 ? 'es' : ''}</p>}
        </div>
        <button
          onClick={() => setShowCreate(true)}
          className="px-4 py-2 bg-primary-500 text-background-50 rounded-md text-sm font-medium hover:bg-primary-600 transition-colors whitespace-nowrap cursor-pointer"
        >
          <i className="ri-add-line mr-1"></i> Add Branch
        </button>
      </div>

      {actionError && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md text-sm text-red-700 flex items-center justify-between">
          <span>{actionError}</span>
          <button onClick={() => setActionError('')} className="text-red-500 hover:text-red-700 cursor-pointer"><i className="ri-close-line"></i></button>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
        <div className="bg-background-50 border border-background-200 rounded-lg p-3 text-center"><p className="text-xs text-foreground-500 mb-1">Active</p><p className="text-xl font-bold text-foreground-950 font-heading">{activeBranches.length}</p></div>
        <div className="bg-background-50 border border-background-200 rounded-lg p-3 text-center"><p className="text-xs text-foreground-500 mb-1">Inactive</p><p className="text-xl font-bold text-foreground-950 font-heading">{inactiveBranches.length}</p></div>
        <div className="bg-background-50 border border-background-200 rounded-lg p-3 text-center"><p className="text-xs text-foreground-500 mb-1">Default</p><p className="text-xl font-bold text-foreground-950 font-heading">{allBranches.filter((b) => b.isHeadOffice).length}</p></div>
        <div className="bg-background-50 border border-background-200 rounded-lg p-3 text-center"><p className="text-xs text-foreground-500 mb-1">Total</p><p className="text-xl font-bold text-foreground-950 font-heading">{allBranches.length}</p></div>
      </div>

      {allBranches.length === 0 ? (
        <div className="bg-background-50 border border-background-200 rounded-lg p-12 text-center">
          <i className="ri-store-2-line text-4xl text-foreground-400 mb-3 block"></i>
          <p className="text-foreground-500 mb-4">No branches configured yet.</p>
          <button onClick={() => setShowCreate(true)} className="px-4 py-2 bg-primary-500 text-background-50 rounded-md text-sm font-medium hover:bg-primary-600 transition-colors whitespace-nowrap cursor-pointer">Create First Branch</button>
        </div>
      ) : (
        <div className="space-y-3">
          {allBranches.map((branch) => (
            <div key={branch.garageId} className={`bg-background-50 border rounded-lg p-4 ${branch.garageId === currentBranchId ? 'border-primary-300' : 'border-background-200'}`}>
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-semibold text-foreground-900">{branch.displayName}</span>
                    {branch.isHeadOffice && <span className="px-1.5 py-0.5 bg-primary-100 text-primary-700 rounded text-[10px] font-medium">Head Office</span>}
                    {branch.garageId === currentBranchId && <span className="px-1.5 py-0.5 bg-green-100 text-green-700 rounded text-[10px] font-medium">Current</span>}
                    <span className={`px-1.5 py-0.5 rounded text-[10px] font-medium ${branch.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-background-200 text-foreground-600'}`}>{branch.status}</span>
                  </div>
                  {branch.branchCode && <p className="text-xs text-foreground-500 mb-1">Code: {branch.branchCode}</p>}
                  {branch.garageName && branch.garageName !== branch.displayName && <p className="text-xs text-foreground-500">{branch.garageName}</p>}
                </div>
                <div className="flex items-center gap-1 flex-shrink-0">
                  {branch.status === 'active' && (
                    <>
                      <button onClick={() => openEdit(branch)} className="p-1.5 text-foreground-500 hover:text-foreground-700 hover:bg-background-100 rounded cursor-pointer" title="Edit"><i className="ri-edit-line text-sm"></i></button>
                      {!branch.isHeadOffice && (
                        <>
                          <button onClick={() => handleSetDefault(branch)} className="p-1.5 text-foreground-500 hover:text-primary-600 hover:bg-primary-50 rounded cursor-pointer" title="Set as default"><i className="ri-star-line text-sm"></i></button>
                          <button onClick={() => handleArchive(branch)} className="p-1.5 text-foreground-500 hover:text-red-600 hover:bg-red-50 rounded cursor-pointer" title="Archive"><i className="ri-archive-line text-sm"></i></button>
                        </>
                      )}
                    </>
                  )}
                  {branch.status !== 'active' && (
                    <button onClick={() => handleReactivate(branch)} className="px-3 py-1 text-xs font-medium text-green-700 bg-green-100 rounded hover:bg-green-200 transition-colors whitespace-nowrap cursor-pointer">Reactivate</button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create modal */}
      {showCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-background-50 rounded-lg p-6 w-full max-w-md mx-4">
            <h2 className="text-lg font-semibold text-foreground-900 mb-4">Add Branch</h2>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-foreground-600 mb-1">Branch Name *</label>
                <input value={newBranch.name} onChange={(e) => setNewBranch({ ...newBranch, name: e.target.value })} className="w-full px-3 py-2 border border-background-200 rounded-md text-sm bg-background-50 text-foreground-800" placeholder="e.g. Cheltenham Garage" />
              </div>
              <div>
                <label className="block text-xs font-medium text-foreground-600 mb-1">Branch Code</label>
                <input value={newBranch.branchCode} onChange={(e) => setNewBranch({ ...newBranch, branchCode: e.target.value })} className="w-full px-3 py-2 border border-background-200 rounded-md text-sm bg-background-50 text-foreground-800" placeholder="Auto-generated if empty" />
              </div>
              <div>
                <label className="block text-xs font-medium text-foreground-600 mb-1">Address</label>
                <input value={newBranch.address} onChange={(e) => setNewBranch({ ...newBranch, address: e.target.value })} className="w-full px-3 py-2 border border-background-200 rounded-md text-sm bg-background-50 text-foreground-800" placeholder="Full address" />
              </div>
              <div>
                <label className="block text-xs font-medium text-foreground-600 mb-1">Phone</label>
                <input value={newBranch.phone} onChange={(e) => setNewBranch({ ...newBranch, phone: e.target.value })} className="w-full px-3 py-2 border border-background-200 rounded-md text-sm bg-background-50 text-foreground-800" placeholder="Phone number" />
              </div>
              <div>
                <label className="block text-xs font-medium text-foreground-600 mb-1">Timezone</label>
                <select value={newBranch.timezone} onChange={(e) => setNewBranch({ ...newBranch, timezone: e.target.value })} className="w-full px-3 py-2 border border-background-200 rounded-md text-sm bg-background-50 text-foreground-800">
                  <option value="Europe/London">Europe/London (GMT/BST)</option>
                  <option value="Europe/Dublin">Europe/Dublin</option>
                  <option value="Europe/Paris">Europe/Paris</option>
                </select>
              </div>
            </div>
            <div className="flex items-center justify-end gap-3 mt-4">
              <button onClick={() => setShowCreate(false)} className="px-4 py-2 text-sm text-foreground-600 hover:text-foreground-800 whitespace-nowrap cursor-pointer">Cancel</button>
              <button onClick={handleCreate} disabled={actionLoading || !newBranch.name.trim()} className="px-4 py-2 bg-primary-500 text-background-50 rounded-md text-sm font-medium hover:bg-primary-600 disabled:opacity-50 whitespace-nowrap cursor-pointer">
                {actionLoading ? 'Creating...' : 'Create Branch'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit modal */}
      {editingBranch && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-background-50 rounded-lg p-6 w-full max-w-md mx-4">
            <h2 className="text-lg font-semibold text-foreground-900 mb-4">Edit: {editingBranch.displayName}</h2>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-foreground-600 mb-1">Display Name</label>
                <input value={editForm.displayName} onChange={(e) => setEditForm({ ...editForm, displayName: e.target.value })} className="w-full px-3 py-2 border border-background-200 rounded-md text-sm bg-background-50 text-foreground-800" />
              </div>
              <div>
                <label className="block text-xs font-medium text-foreground-600 mb-1">Address</label>
                <input value={editForm.address} onChange={(e) => setEditForm({ ...editForm, address: e.target.value })} className="w-full px-3 py-2 border border-background-200 rounded-md text-sm bg-background-50 text-foreground-800" />
              </div>
              <div>
                <label className="block text-xs font-medium text-foreground-600 mb-1">Phone</label>
                <input value={editForm.phone} onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })} className="w-full px-3 py-2 border border-background-200 rounded-md text-sm bg-background-50 text-foreground-800" />
              </div>
              <div>
                <label className="block text-xs font-medium text-foreground-600 mb-1">Timezone</label>
                <select value={editForm.timezone} onChange={(e) => setEditForm({ ...editForm, timezone: e.target.value })} className="w-full px-3 py-2 border border-background-200 rounded-md text-sm bg-background-50 text-foreground-800">
                  <option value="Europe/London">Europe/London</option>
                  <option value="Europe/Dublin">Europe/Dublin</option>
                  <option value="Europe/Paris">Europe/Paris</option>
                </select>
              </div>
            </div>
            <div className="flex items-center justify-end gap-3 mt-4">
              <button onClick={() => setEditingBranch(null)} className="px-4 py-2 text-sm text-foreground-600 hover:text-foreground-800 whitespace-nowrap cursor-pointer">Cancel</button>
              <button onClick={handleUpdate} disabled={actionLoading} className="px-4 py-2 bg-primary-500 text-background-50 rounded-md text-sm font-medium hover:bg-primary-600 disabled:opacity-50 whitespace-nowrap cursor-pointer">
                {actionLoading ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}