import { ReactNode, useEffect, useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';
import type { Role } from '@/types';
import { PageLoading } from '@/components/feature/LoadingState';

interface ProtectedRouteProps {
  children: ReactNode;
  allowedRoles?: Role[];
  redirectTo: string;
  requirePlatformAdmin?: boolean;
}

type PlatformAdminState = 'not_required' | 'checking' | 'allowed' | 'denied';

export default function ProtectedRoute({
  children,
  allowedRoles,
  redirectTo,
  requirePlatformAdmin = false,
}: ProtectedRouteProps) {
  const { session, gfUser, loading } = useAuth();
  useLocation();
  const requiresPlatformAdmin = requirePlatformAdmin;
  const [platformAdminState, setPlatformAdminState] = useState<PlatformAdminState>(
    requiresPlatformAdmin ? 'checking' : 'not_required',
  );

  useEffect(() => {
    let cancelled = false;

    if (!requiresPlatformAdmin) {
      setPlatformAdminState('not_required');
      return () => { cancelled = true; };
    }

    if (!session?.user?.id) {
      setPlatformAdminState('checking');
      return () => { cancelled = true; };
    }

    setPlatformAdminState('checking');

    void (async () => {
      try {
        const { data, error } = await supabase
          .from('internal_user_roles')
          .select('role')
          .eq('user_id', session.user.id)
          .maybeSingle();

        if (cancelled) return;
        if (error) {
          setPlatformAdminState('denied');
          return;
        }

        const role = data?.role;
        setPlatformAdminState(
          role === 'platform_admin' || role === 'platform_owner' ? 'allowed' : 'denied',
        );
      } catch {
        if (!cancelled) setPlatformAdminState('denied');
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [requiresPlatformAdmin, session?.user?.id]);

  if (loading) {
    return <PageLoading />;
  }

  // No Supabase session — not authenticated at all
  if (!session) {
    return <Navigate to={redirectTo} replace />;
  }

  // Platform administration is deliberately separate from garage ownership.
  // Fail closed: /admin/* is only available to internal_user_roles entries
  // explicitly marked platform_admin or platform_owner.
  if (requiresPlatformAdmin) {
    if (platformAdminState === 'checking') {
      return <PageLoading />;
    }
    if (platformAdminState !== 'allowed') {
      return <Navigate to="/dashboard" replace />;
    }
  }

  // Authenticated but no garage profile — they may need onboarding.
  // Platform admins are handled above and do not need a garage membership.
  if (!gfUser) {
    if (allowedRoles.includes('customer')) {
      return <Navigate to="/customer-login" replace />;
    }
  }

  // Garage role checks apply to normal protected routes. For /admin/* the
  // platform-admin check above is authoritative, so a platform admin does not
  // also need to masquerade as a garage owner.
  if (!requiresPlatformAdmin && gfUser && (!allowedRoles || !allowedRoles.includes(gfUser.role))) {
    return <Navigate to={redirectTo} replace />;
  }

  return <>{children}</>;
}
