import { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import type { Role } from '@/types';
import { PageLoading } from '@/components/feature/LoadingState';

interface ProtectedRouteProps {
  children: ReactNode;
  allowedRoles: Role[];
  redirectTo: string;
}

export default function ProtectedRoute({ children, allowedRoles, redirectTo }: ProtectedRouteProps) {
  const { session, gfUser, loading } = useAuth();

  if (loading) {
    return <PageLoading />;
  }

  // No Supabase session — not authenticated at all
  if (!session) {
    return <Navigate to={redirectTo} replace />;
  }

  // Authenticated but no garage profile — they may need onboarding
  // Allow them through as long as they have a valid session;
  // individual pages/edge functions enforce actual role permissions
  if (!gfUser) {
    // If the route is for customers and user has no profile, redirect to customer login
    if (allowedRoles.includes('customer')) {
      return <Navigate to="/customer-login" replace />;
    }
    // For staff/owner routes, still allow — onboarding may set up profile
  }

  // Check role — only block if we have a profile and role doesn't match
  if (gfUser && !allowedRoles.includes(gfUser.role)) {
    return <Navigate to={redirectTo} replace />;
  }

  return <>{children}</>;
}