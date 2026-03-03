'use client';

import React, { createContext, useContext, ReactNode, useMemo, useState, useEffect } from 'react';
import { FirebaseApp } from 'firebase/app';
import { Firestore, doc, getDoc, onSnapshot } from 'firebase/firestore';
import { Auth, User, onAuthStateChanged, signInWithEmailAndPassword, signOut as firebaseSignOut } from 'firebase/auth';
import { FirebaseStorage } from 'firebase/storage';
import { FirebaseErrorListener } from '@/components/FirebaseErrorListener';
import { AdminUser } from '@/types/auth';

interface FirebaseProviderProps {
  children: ReactNode;
  firebaseApp: FirebaseApp;
  firestore: Firestore;
  auth: Auth;
  storage: FirebaseStorage;
}

export interface FirebaseContextState {
  firebaseApp: FirebaseApp | null;
  firestore: Firestore | null;
  auth: Auth | null;
  storage: FirebaseStorage | null;
  user: User | null;
  admin: AdminUser | null;
  isUserLoading: boolean;
  userError: Error | null;
}

export const FirebaseContext = createContext<FirebaseContextState | undefined>(undefined);

/**
 * Global Firebase Provider.
 * Handles authentication state and administrative clearance checks.
 */
export const FirebaseProvider: React.FC<FirebaseProviderProps> = ({
  children,
  firebaseApp,
  firestore,
  auth,
  storage,
}) => {
  const [user, setUser] = useState<User | null>(null);
  const [admin, setAdmin] = useState<AdminUser | null>(null);
  const [isUserLoading, setIsUserLoading] = useState(true);
  const [userError, setUserError] = useState<Error | null>(null);

  useEffect(() => {
    // Listen for Auth state changes
    const unsubscribeAuth = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      
      if (firebaseUser) {
        setIsUserLoading(true);
        // Set up a real-time listener for the Admin document to handle role changes instantly
        const adminRef = doc(firestore, 'Admins', firebaseUser.uid);
        const unsubscribeAdmin = onSnapshot(adminRef, (docSnap) => {
          if (docSnap.exists()) {
            setAdmin({ ...docSnap.data(), uid: firebaseUser.uid } as AdminUser);
          } else {
            setAdmin(null);
          }
          setIsUserLoading(false);
        }, (err) => {
          console.error("[FirebaseProvider] Error watching admin status:", err);
          setAdmin(null);
          setIsUserLoading(false);
        });

        return () => unsubscribeAdmin();
      } else {
        setAdmin(null);
        setIsUserLoading(false);
      }
    }, (error) => {
      console.error("[FirebaseProvider] Auth error:", error);
      setUserError(error);
      setIsUserLoading(false);
    });

    return () => unsubscribeAuth();
  }, [auth, firestore]);

  const contextValue = useMemo(() => ({
    firebaseApp,
    firestore,
    auth,
    storage,
    user,
    admin,
    isUserLoading,
    userError,
  }), [firebaseApp, firestore, auth, storage, user, admin, isUserLoading, userError]);

  return (
    <FirebaseContext.Provider value={contextValue}>
      <FirebaseErrorListener />
      {children}
    </FirebaseContext.Provider>
  );
};

export const useFirebase = () => {
  const context = useContext(FirebaseContext);
  if (context === undefined) {
    throw new Error('useFirebase must be used within a FirebaseProvider.');
  }
  return context;
};

export const useFirebaseApp = () => useFirebase().firebaseApp;
export const useFirestore = () => useFirebase().firestore;
export const useStorage = () => useFirebase().storage;

export const useUser = () => {
  const { user, isUserLoading, userError } = useFirebase();
  return { user, loading: isUserLoading, error: userError };
};

export const useAuth = () => {
  const { auth, user, admin, isUserLoading, firestore } = useFirebase();
  
  const signIn = async (email: string, password: string) => {
    if (!auth) throw new Error("Auth not initialized");
    const result = await signInWithEmailAndPassword(auth, email, password);
    
    // Immediate validation for dashboard access
    if (firestore) {
      const adminDoc = await getDoc(doc(firestore, 'Admins', result.user.uid));
      if (!adminDoc.exists()) {
        await firebaseSignOut(auth);
        throw new Error(`Access Denied: UID ${result.user.uid} is not present in the Admins registry.`);
      }
    }
  };

  const signOut = async () => {
    if (!auth) return;
    await firebaseSignOut(auth);
  };

  return { user, admin, loading: isUserLoading, signIn, signOut, auth };
};

export function useMemoFirebase<T>(factory: () => T, deps: React.DependencyList): T & {__memo?: boolean} {
  const memoized = React.useMemo(factory, deps);
  if(typeof memoized === 'object' && memoized !== null) {
    (memoized as any).__memo = true;
  }
  return memoized as any;
}