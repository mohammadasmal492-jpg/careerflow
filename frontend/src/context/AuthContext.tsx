import { type ReactNode, createContext, useCallback, useContext, useEffect, useState } from 'react';

export interface SessionUser {
  id: string;
  name: string | null;
  email: string;
}

export interface SessionData {
  user: SessionUser;
  csrfToken: string;
  absoluteExpiresAt: string;
}

interface AuthContextValue {
  session: SessionData | null;
  loading: boolean;
  setSession: (session: SessionData | null) => void;
  refreshSession: () => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<SessionData | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshSession = useCallback(async () => {
    try {
      const response = await fetch('/api/v1/auth/session', {
        credentials: 'same-origin',
      });
      if (!response.ok) {
        setSession(null);
        return;
      }
      const body = (await response.json()) as { data?: SessionData };
      setSession(body.data ?? null);
    } catch {
      setSession(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshSession();
  }, [refreshSession]);

  const logout = useCallback(async () => {
    if (session?.csrfToken) {
      try {
        await fetch('/api/v1/auth/logout', {
          method: 'POST',
          credentials: 'same-origin',
          headers: { 'X-CSRF-Token': session.csrfToken },
        });
      } catch {
        // Clear local state even if network fails so private UI is not retained.
      }
    }
    setSession(null);
  }, [session]);

  return (
    <AuthContext.Provider value={{ session, loading, setSession, refreshSession, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider.');
  }
  return context;
}
