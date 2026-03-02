import { ReactNode, useEffect, useState } from 'react';
import { Navigate, useLocation } from 'react-router';
import { useSession } from '../contexts/SessionContext';
import { Loader2 } from 'lucide-react';

interface ProtectedRouteProps {
  children: ReactNode;
  requiredRole?: 'admin' | 'delivery' | 'customer';
  redirectTo?: string;
}

export const ProtectedRoute = ({ 
  children, 
  requiredRole,
  redirectTo
}: ProtectedRouteProps) => {
  const { user, loading } = useSession();
  const location = useLocation();
  const [isAuthorized, setIsAuthorized] = useState<boolean | null>(null);

  useEffect(() => {
    if (!loading) {
      if (!user) {
        setIsAuthorized(false);
      } else if (requiredRole && user.role !== requiredRole) {
        setIsAuthorized(false);
      } else {
        setIsAuthorized(true);
      }
    }
  }, [user, loading, requiredRole]);

  if (loading || isAuthorized === null) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin mx-auto text-amber-600 mb-4" />
          <p className="text-gray-600">Verifying session...</p>
        </div>
      </div>
    );
  }

  if (!isAuthorized) {
    // Determine redirect path based on required role
    let defaultRedirect = '/customer-auth';
    
    if (requiredRole === 'admin') {
      defaultRedirect = '/admin/login';
    } else if (requiredRole === 'delivery') {
      defaultRedirect = '/delivery/login';
    }

    return <Navigate to={redirectTo || defaultRedirect} state={{ from: location }} replace />;
  }

  return <>{children}</>;
};
