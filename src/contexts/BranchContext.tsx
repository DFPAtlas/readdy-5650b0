import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';
import type { Branch, BranchGroup, BranchContextState } from '@/types/branch';

const BranchContext = createContext<BranchContextState | null>(null);

const BRANCH_STORAGE_KEY = 'garageflow_selected_branch_v1';

export function useBranch(): BranchContextState {
  const ctx = useContext(BranchContext);
  if (!ctx) throw new Error('useBranch must be used within BranchProvider');
  return ctx;
}

export function BranchProvider({ children }: { children: ReactNode }) {
  const { gfUser, loading: authLoading } = useAuth();
  const [currentGroup, setCurrentGroup] = useState<BranchGroup | null>(null);
  const [availableBranches, setAvailableBranches] = useState<Branch[]>([]);
  const [currentBranchId, setCurrentBranchId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadBranches = useCallback(async () => {
    if (!gfUser?.garageId) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      // 1. Find organisation via organisation_locations
      const { data: orgLoc, error: orgLocErr } = await supabase
        .from('organisation_locations')
        .select('organisation_id, garage_id, location_code, display_name, status, is_head_office, joined_at')
        .eq('garage_id', gfUser.garageId)
        .eq('status', 'active')
        .maybeSingle();

      if (orgLocErr || !orgLoc) {
        // No organisation — single-site mode
        setAvailableBranches([]);
        setCurrentGroup(null);
        setCurrentBranchId(gfUser.garageId);
        setLoading(false);
        return;
      }

      // 2. Load group
      const { data: org, error: orgErr } = await supabase
        .from('garage_organisations')
        .select('*')
        .eq('id', orgLoc.organisation_id)
        .eq('status', 'active')
        .maybeSingle();

      if (orgErr || !org) {
        setAvailableBranches([]);
        setCurrentGroup(null);
        setCurrentBranchId(gfUser.garageId);
        setLoading(false);
        return;
      }

      // 3. Load all branches in this group
      const { data: allLocs, error: locsErr } = await supabase
        .from('organisation_locations')
        .select('*, garages:garage_id (name, slug)')
        .eq('organisation_id', org.id)
        .order('is_head_office', { ascending: false })
        .order('joined_at', { ascending: true });

      if (locsErr) throw new Error(locsErr.message);

      // 4. Check what branches this user can access
      const { data: membership, error: memErr } = await supabase
        .from('organisation_memberships')
        .select('id')
        .eq('organisation_id', org.id)
        .eq('auth_user_id', gfUser.id)
        .eq('status', 'active')
        .maybeSingle();

      let accessibleGarageIds: string[] = [];

      if (membership) {
        const { data: memberLocs, error: mlErr } = await supabase
          .from('organisation_member_locations')
          .select('garage_id, access_level')
          .eq('organisation_membership_id', membership.id);

        if (!mlErr && memberLocs) {
          // If the member has 'all branches' access (network_owner/network_admin role),
          // we check the membership role
          const { data: fullMembership } = await supabase
            .from('organisation_memberships')
            .select('role')
            .eq('id', membership.id)
            .single();

          const allAccessRoles = ['network_owner', 'network_admin'];
          if (fullMembership && allAccessRoles.includes(fullMembership.role)) {
            accessibleGarageIds = (allLocs || []).map((l: any) => l.garage_id);
          } else if (memberLocs.length > 0) {
            accessibleGarageIds = memberLocs.map((ml: any) => ml.garage_id);
          }
        }
      }

      // If no explicit access, fall back to the user's primary garage
      if (accessibleGarageIds.length === 0) {
        accessibleGarageIds = [gfUser.garageId];
      }

      // 5. Build branch list
      const branches: Branch[] = (allLocs || [])
        .filter((loc: any) => loc.status === 'active')
        .map((loc: any) => ({
          id: loc.id,
          groupId: org.id,
          garageId: loc.garage_id,
          branchCode: loc.location_code || '',
          displayName: loc.display_name || loc.garages?.name || 'Unnamed',
          status: loc.status,
          isHeadOffice: loc.is_head_office,
          joinedAt: loc.joined_at,
          createdAt: loc.created_at,
          garageName: loc.garages?.name,
          timezone: loc.timezone || 'Europe/London',
        }));

      const accessibleBranches = branches.filter((b) =>
        accessibleGarageIds.includes(b.garageId)
      );

      const groupData: BranchGroup = {
        id: org.id,
        name: org.name,
        legalName: org.legal_name,
        status: org.status,
        primaryContactName: org.primary_contact_name,
        primaryContactEmail: org.primary_contact_email,
        billingReference: org.billing_reference,
        locationCount: branches.length,
        memberCount: 0,
        createdAt: org.created_at,
        branches: branches,
      };

      setCurrentGroup(groupData);
      setAvailableBranches(accessibleBranches);

      // 6. Determine current branch
      const stored = localStorage.getItem(BRANCH_STORAGE_KEY);
      const storedBranch = accessibleBranches.find((b) => b.garageId === stored);
      const defaultBranch = accessibleBranches.find((b) => b.isHeadOffice) || accessibleBranches[0];

      if (storedBranch) {
        setCurrentBranchId(storedBranch.garageId);
      } else if (defaultBranch) {
        setCurrentBranchId(defaultBranch.garageId);
      } else {
        setCurrentBranchId(gfUser.garageId);
      }
    } catch (e: any) {
      setError(e.message || 'Failed to load branches');
      setCurrentBranchId(gfUser.garageId);
    } finally {
      setLoading(false);
    }
  }, [gfUser?.garageId, gfUser?.id]);

  useEffect(() => {
    if (!authLoading) {
      loadBranches();
    }
  }, [authLoading, loadBranches]);

  const switchBranch = useCallback((branchGarageId: string) => {
    const branch = availableBranches.find((b) => b.garageId === branchGarageId);
    if (branch) {
      localStorage.setItem(BRANCH_STORAGE_KEY, branchGarageId);
      setCurrentBranchId(branchGarageId);
      // Force reload branch-scoped data by triggering a state change
      window.dispatchEvent(new CustomEvent('branch-changed', { detail: { branchId: branchGarageId } }));
    }
  }, [availableBranches]);

  return (
    <BranchContext.Provider
      value={{
        currentBranchId,
        availableBranches,
        currentGroup,
        switchBranch,
        loading,
        error,
      }}
    >
      {children}
    </BranchContext.Provider>
  );
}