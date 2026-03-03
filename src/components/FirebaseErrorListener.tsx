'use client';

import { useState, useEffect } from 'react';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { usePathname } from 'next/navigation';

/**
 * An invisible component that listens for globally emitted 'permission-error' events.
 * Surfaces errors contextually in the dashboard or throws them on public pages for debugging.
 */
export function FirebaseErrorListener() {
  const [error, setError] = useState<FirestorePermissionError | null>(null);
  const pathname = usePathname();

  useEffect(() => {
    const handleError = (error: FirestorePermissionError) => {
      // In development, we use warn to avoid the invasive Next.js red screen.
      // This allows the Admin Dashboard's built-in alerts to handle the UI.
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

  // Only throw (red screen) on public routes if a major security issue occurs.
  // The Admin Dashboard handles its own error states gracefully.
  if (error && !pathname?.startsWith('/dashboard')) {
    throw error;
  }

  return null;
}