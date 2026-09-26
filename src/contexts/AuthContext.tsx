import { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { supabase } from '@/lib/supabase';
import type { User, Session } from '@supabase/supabase-js';
import type { User as GFUser, GarageRole } from '@/types';

interface AuthContextType {
  session: Session | null;
  supabaseUser: User | null;
  gfUser: GFUser | null;
  /** Backwards-compatible alias used throughout the existing UI. */
  user: GFUser | null;
  loading: boolean;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}

async function loadProfile(authUserId: string): Promise<GFUser | null> {
  try {
    // Try via garage_members first (trusted membership record)
    const { data: member } = await supabase
      .from('garage_members')
      .select('garage_id, role, display_name, status')
      .eq('user_id', authUserId)
      .eq('status', 'active')
      .maybeSingle();

    if (member) {
      return {
        id: authUserId,
        email: '',
        name: member.display_name || '',
        role: mapMemberRole(member.role),
        garageId: member.garage_id,
        garageRole: member.role as GarageRole,
      };
    }

    // Try customer_portal_users
    const { data: portal } = await supabase
      .from('customer_portal_users')
      .select('garage_id, customer_id, status')
      .eq('auth_user_id', authUserId)
      .eq('status', 'active')
      .maybeSingle();

    if (portal) {
      const { data: customer } = await supabase
        .from('customers')
        .select('name')
        .eq('id', portal.customer_id)
        .maybeSingle();

      return {
        id: authUserId,
        email: '',
        name: customer?.name || 'Customer',
        role: 'customer',
        garageId: portal.garage_id,
      };
    }

    // Try fleet_portal_memberships
    const { data: fleetMember } = await supabase
      .from('fleet_portal_memberships')
      .select('fleet_account_id, status')
      .eq('auth_user_id', authUserId)
      .eq('status', 'active')
      .maybeSingle();

    if (fleetMember) {
      return {
        id: authUserId,
        email: '',
        name: 'Fleet User',
        role: 'customer',
        garageId: fleetMember.fleet_account_id,
      };
    }

    // Try profiles table (fallback)
    const { data: profile } = await supabase
      .from('profiles')
      .select('garage_id, role, name')
      .eq('id', authUserId)
      .maybeSingle();

    if (profile) {
      return {
        id: authUserId,
        email: '',
        name: profile.name || '',
        role: profile.role as GFUser['role'] || 'staff',
        garageId: profile.garage_id || null,
      };
    }

  } catch {
    // Profile fetch failed
  }

  return null;
}

function mapMemberRole(memberRole: string): GFUser['role'] {
  switch (memberRole) {
    case 'owner': return 'owner';
    case 'manager': return 'manager';
    case 'service_advisor':
    case 'technician':
    case 'accountant': return 'accountant';
    case 'service_advisor':
    case 'technician':
      return 'staff';
    default: return 'staff';
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [supabaseUser, setSupabaseUser] = useState<User | null>(null);
  const [gfUser, setGfUser] = useState<GFUser | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshProfileAndSet = useCallback(async (authUser: User | null) => {
    if (!authUser) {
      setGfUser(null);
      return;
    }
    const profile = await loadProfile(authUser.id);
    if (profile) {
      profile.email = authUser.email || '';
      setGfUser(profile);
    } else {
      // User authenticated but no profile yet — still valid auth, just no garage role
      setGfUser(null);
    }
  }, []);

  useEffect(() => {
    let mounted = true;

    // Initial session
    supabase.auth.getSession().then(({ data: { session: s } }) => {
      if (!mounted) return;
      setSession(s);
      setSupabaseUser(s?.user ?? null);
      if (s?.user) {
        refreshProfileAndSet(s.user);
      }
      setLoading(false);
    });

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, s) => {
      if (!mounted) return;
      setSession(s);
      setSupabaseUser(s?.user ?? null);
      if (s?.user) {
        refreshProfileAndSet(s.user);
      } else {
        setGfUser(null);
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [refreshProfileAndSet]);

  const signOut = useCallback(async () => {
    // Clear all caches
    if ('caches' in window) {
      try {
        const keys = await caches.keys();
        keys.forEach(k => caches.delete(k));
      } catch { /* ignore */ }
    }

    // Remove old localStorage session key
    localStorage.removeItem('garageflow_session_v1');

    setGfUser(null);
    await supabase.auth.signOut();
  }, []);

  const refreshProfile = useCallback(async () => {
    if (supabaseUser) {
      await refreshProfileAndSet(supabaseUser);
    }
  }, [supabaseUser, refreshProfileAndSet]);

  return (
    <AuthContext.Provider value={{ session, supabaseUser, gfUser, user: gfUser, loading, signOut, refreshProfile }}>
      {children}
    </AuthContext.Provider>
  );
}