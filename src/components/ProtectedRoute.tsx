// components/ProtectedRoute.tsx
import { type ReactNode } from 'react';
import { useAuth } from '@/hooks/useAuth';

interface Props {
  children: ReactNode;
  role?: string;
}

export function ProtectedRoute({ children, role }: Props) {
  const { user, loading } = useAuth();

  if (loading) return <div>Loading...</div>;
  if (!user) return <div>Please login</div>;
  if (role && user.role !== role) return <div>Access denied</div>;

  return <>{children}</>;
}