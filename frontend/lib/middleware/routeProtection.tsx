'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/contexts/AuthContext';

type UserRole = 'student' | 'teacher' | 'admin';

interface RouteProtectionProps {
  children: React.ReactNode;
  allowedRoles?: UserRole[];
  requireAuth?: boolean;
  redirectTo?: string;
}

export function RouteProtection({
  children,
  allowedRoles = [],
  requireAuth = true,
  redirectTo = '/login',
}: RouteProtectionProps) {
  const { user, isAuthenticated, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (isLoading) return;

    // Redirect if not authenticated and auth is required
    if (requireAuth && !isAuthenticated) {
      router.push(redirectTo);
      return;
    }

    // Redirect if user's role is not allowed
    if (isAuthenticated && allowedRoles.length > 0 && user && !allowedRoles.includes(user.role)) {
      // Redirect based on user's role
      if (user.role === 'student') {
        router.push('/student/dashboard');
      } else if (user.role === 'teacher') {
        router.push('/teacher/dashboard');
      } else if (user.role === 'admin') {
        router.push('/admin');
      }
      return;
    }
  }, [isLoading, isAuthenticated, user, allowedRoles, redirectTo, router]);

  // Show loading state
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  // Don't render children if redirecting
  if (requireAuth && !isAuthenticated) {
    return null;
  }

  if (isAuthenticated && allowedRoles.length > 0 && user && !allowedRoles.includes(user.role)) {
    return null;
  }

  return <>{children}</>;
}

// Specific protection components for common use cases
export function PlatformOnly({ children }: { children: React.ReactNode }) {
  return (
    <RouteProtection allowedRoles={['admin', 'teacher']} redirectTo="/login">
      {children}
    </RouteProtection>
  );
}

export function StudentOnly({ children }: { children: React.ReactNode }) {
  return (
    <RouteProtection allowedRoles={['student']} redirectTo="/login">
      {children}
    </RouteProtection>
  );
}

export function TeacherOnly({ children }: { children: React.ReactNode }) {
  return (
    <RouteProtection allowedRoles={['teacher']} redirectTo="/login">
      {children}
    </RouteProtection>
  );
}

export function AdminOnly({ children }: { children: React.ReactNode }) {
  return (
    <RouteProtection allowedRoles={['admin']} redirectTo="/login">
      {children}
    </RouteProtection>
  );
}
