'use client';

import { useState, useEffect } from 'react';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { usePathname } from 'next/navigation';

/**
 * An invisible component that listens for globally emitted 'permission-error' events.
 * It surfaces errors through state to the dashboard UI, or throws them on public pages.
 */
export function FirebaseErrorListener() {
  const [error, setError] = useState<FirestorePermissionError | null>(null);
  const pathname = usePathname();

  useEffect(() => {
    const handleError = (error: FirestorePermissionError) => {
      // In development, we use warn instead of error to avoid triggering the Next.js dev overlay.
      // This allows the dashboard to handle and display the error contextually.
      if (process.env.NODE_ENV === 'development') {
        console.warn("[FirebaseErrorListener] Intercepted permission error:", error.message);
      }
      
      setError(error);
    };

    errorEmitter.on('permission-error', handleError);

    return () => {
      errorEmitter.off('permission-error', handleError);
    };
  }, []);

  // On public routes, we throw to surface security rule issues for fixes via global-error.
  // In the dashboard, we let the UI handle the error state gracefully with its alerts.
  if (error && !pathname?.startsWith('/dashboard')) {
    throw error;
  }

  return null;
}