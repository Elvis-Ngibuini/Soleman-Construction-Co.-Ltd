'use client';

import { useState, useEffect } from 'react';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { usePathname } from 'next/navigation';

/**
 * An invisible component that listens for globally emitted 'permission-error' events.
 * It throws any received error to be caught by Next.js's global-error.tsx,
 * but only on non-dashboard pages to allow for graceful handling in the admin area.
 */
export function FirebaseErrorListener() {
  const [error, setError] = useState<FirestorePermissionError | null>(null);
  const pathname = usePathname();

  useEffect(() => {
    const handleError = (error: FirestorePermissionError) => {
      // In development, we always log the error for visibility
      if (process.env.NODE_ENV === 'development') {
        console.error("[FirebaseErrorListener] Intercepted permission error:", error.message);
      }
      
      // Set error in state to potentially trigger a throw
      setError(error);
    };

    errorEmitter.on('permission-error', handleError);

    return () => {
      errorEmitter.off('permission-error', handleError);
    };
  }, []);

  // On non-dashboard routes, we throw to surface security rule issues for fixes.
  // In the dashboard, we let the UI handle the error state gracefully.
  if (error && !pathname?.startsWith('/dashboard')) {
    throw error;
  }

  return null;
}