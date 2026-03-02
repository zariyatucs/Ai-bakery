import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { useNavigate, useLocation } from 'react-router';
import { authService } from '../services/auth';
import { toast } from 'sonner';

interface SessionContextType {
  user: any | null;
  loading: boolean;
  logout: () => void;
  refreshSession: () => void;
}

const SessionContext = createContext<SessionContextType | undefined>(undefined);

const SESSION_TIMEOUT = 10 * 60 * 1000;
let sessionTimeoutId: NodeJS.Timeout | null = null;

export const SessionProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const location = useLocation();

  const logout = async () => {
    try {
      await authService.signOut();
      setUser(null);
      localStorage.removeItem('lastActivity');
      if (sessionTimeoutId) clearTimeout(sessionTimeoutId);

      if (location.pathname.startsWith('/admin')) {
        navigate('/admin/login');
      } else if (location.pathname.startsWith('/delivery')) {
        navigate('/delivery/login');
      } else {
        navigate('/');
      }

      toast.info('You have been logged out');
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const checkSessionTimeout = () => {
    const lastActivity = localStorage.getItem('lastActivity');
    if (lastActivity) {
      const timeSinceLastActivity = Date.now() - parseInt(lastActivity);
      if (timeSinceLastActivity > SESSION_TIMEOUT) {
        toast.warning('Session expired due to inactivity');
        logout();
        return true;
      }
    }
    return false;
  };

  const resetSessionTimeout = () => {
    if (sessionTimeoutId) clearTimeout(sessionTimeoutId);
    localStorage.setItem('lastActivity', Date.now().toString());
    sessionTimeoutId = setTimeout(() => {
      toast.warning('Session expired due to inactivity');
      logout();
    }, SESSION_TIMEOUT);
  };

  const refreshSession = () => resetSessionTimeout();

  useEffect(() => {
    const loadUser = async () => {
      try {
        if (checkSessionTimeout()) {
          setLoading(false);
          return;
        }

        // checkGoogleSession handles BOTH returning Google OAuth users
        // AND existing sessions (it just calls supabase.auth.getSession)
        const result = await authService.checkGoogleSession();

        if (result?.session) {
          const userData = await authService.getCurrentUser();
          setUser(userData);
          resetSessionTimeout();

          // If this is a fresh OAuth return (hash has token or code in URL),
          // navigate away from auth page to order confirmation
          const isOAuthReturn =
            window.location.hash.includes('access_token') ||
            window.location.search.includes('code=');

          if (isOAuthReturn && location.pathname === '/customer-auth') {
            navigate('/order-confirmation', { replace: true });
          }

          setLoading(false);
          return;
        }

        // No session found
        setUser(null);
      } catch (error) {
        console.error('Session load error:', error);
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    loadUser();

    return () => {
      if (sessionTimeoutId) clearTimeout(sessionTimeoutId);
    };
  }, []);

  useEffect(() => {
    if (!user) return;

    const events = ['mousedown', 'keydown', 'scroll', 'touchstart', 'click'];
    const handleActivity = () => resetSessionTimeout();
    events.forEach(event => document.addEventListener(event, handleActivity));
    return () => events.forEach(event => document.removeEventListener(event, handleActivity));
  }, [user]);

  return (
    <SessionContext.Provider value={{ user, loading, logout, refreshSession }}>
      {children}
    </SessionContext.Provider>
  );
};

export const useSession = () => {
  const context = useContext(SessionContext);
  if (context === undefined) {
    throw new Error('useSession must be used within a SessionProvider');
  }
  return context;
};