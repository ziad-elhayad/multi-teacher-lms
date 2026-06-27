'use client';

import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { authApi } from '@/lib/api/auth.api';
import type { User, UserRole } from '@/types';

// â”€â”€â”€ Types â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

interface AuthState {
  user:            User | null;
  isLoading:       boolean;
  isAuthenticated: boolean;
  teacherSlug:     string | null; // For student portal authentication
}

interface AuthContextValue extends AuthState {
  login:       (identifier: string, password: string, platformLogin?: boolean) => Promise<void>;
  logout:      () => Promise<void>;
  refreshUser: () => Promise<void>;
  setTeacherSlug: (slug: string | null) => void;
}

// â”€â”€â”€ Context â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

// â”€â”€â”€ Role-based redirect map â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
const DASHBOARD_ROUTES: Record<UserRole, string> = {
  student: '/student/dashboard',
  teacher: '/teacher/dashboard',
  admin:   '/admin',
};

const normalizeInvitationSlug = (slug: string | null) => {
  const value = String(slug || '').trim();
  return value && value !== 'undefined' && value !== 'null' ? value : null;
};

// â”€â”€â”€ Provider â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

export function AuthProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [state, setState] = useState<AuthState>({
    user:            null,
    isLoading:       true,
    isAuthenticated: false,
    teacherSlug:     null,
  });

  // Load teacher slug from localStorage on mount (for student portal)
  useEffect(() => {
    const savedSlug = normalizeInvitationSlug(localStorage.getItem('teacherSlug'));
    if (savedSlug) {
      setState(prev => ({ ...prev, teacherSlug: savedSlug }));
    } else {
      localStorage.removeItem('teacherSlug');
    }
  }, []);

  const refreshUser = useCallback(async () => {
    try {
      const res = await authApi.getMe();
      setState({ user: res.data.user, isLoading: false, isAuthenticated: true, teacherSlug: state.teacherSlug });
    } catch {
      setState({ user: null, isLoading: false, isAuthenticated: false, teacherSlug: state.teacherSlug });
    }
  }, [state.teacherSlug]);

  // Hydrate on mount â€” check if cookie-based session exists
  useEffect(() => { refreshUser(); }, [refreshUser]);

  const setTeacherSlug = useCallback((slug: string | null) => {
    const normalizedSlug = normalizeInvitationSlug(slug);
    if (normalizedSlug) {
      localStorage.setItem('teacherSlug', normalizedSlug);
    } else {
      localStorage.removeItem('teacherSlug');
    }
    setState(prev => ({ ...prev, teacherSlug: normalizedSlug }));
  }, []);

  const login = async (identifier: string, password: string, platformLogin: boolean = false) => {
    const res  = await authApi.login({ identifier, password, platformLogin });
    const user = res.data.user;
    setState({ user, isLoading: false, isAuthenticated: true, teacherSlug: state.teacherSlug });
    
    // Handle teacher slug after login (for student portal)
    if (state.teacherSlug && user.role === 'student') {
      // Connect student to teacher
      try {
        await fetch(`${process.env.NEXT_PUBLIC_API_URL}/join/${state.teacherSlug}/connect`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          credentials: 'include',
        });
        // Clear teacher slug after successful connection
        setTeacherSlug(null);
      } catch (error) {
        console.error('Failed to connect to teacher:', error);
      }
    }
    
    // Redirect based on role and auth flow
    if (platformLogin) {
      // Platform login - redirect to appropriate dashboard
      if (user.role === 'admin') {
        router.push('/admin');
      } else if (user.role === 'teacher') {
        router.push('/teacher/dashboard');
      }
    } else {
      // Student portal login
      if (user.role === 'student' && user.status === 'pending') {
        router.push('/student/dashboard?pending=1');
      } else if (user.role === 'student') {
        router.push('/student/dashboard');
      } else {
        // Fallback to role-based dashboard
        router.push(DASHBOARD_ROUTES[user.role]);
      }
    }
    router.refresh();
  };




  const logout = async () => {
    await authApi.logout();
    setState({ user: null, isLoading: false, isAuthenticated: false, teacherSlug: null });
    localStorage.removeItem('teacherSlug');
    router.push('/login');
    router.refresh();
  };

  return (
    <AuthContext.Provider value={{ ...state, login, logout, refreshUser, setTeacherSlug }}>
      {children}
    </AuthContext.Provider>
  );
}

// â”€â”€â”€ Hook â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
