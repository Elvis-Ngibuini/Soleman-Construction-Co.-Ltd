
'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/firebase';
import { Skeleton } from '@/components/ui/skeleton';

/**
 * A wrapper component that guards routes, allowing only authenticated admins.
 */
export default function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { admin, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !admin) {
      router.push('/login');
    }
  }, [admin, loading, router]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-8">
        <div className="w-full max-w-md space-y-4">
          <Skeleton className="h-12 w-3/4 mx-auto" />
          <Skeleton className="h-[200px] w-full" />
        </div>
      </div>
    );
  }

  if (!admin) {
    return null; // Will redirect via useEffect
  }

  return <>{children}</>;
}
