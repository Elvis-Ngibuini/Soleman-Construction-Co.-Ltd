
'use client';

import React, { createContext, useContext, ReactNode, useMemo, useState, useEffect } from 'react';
import { FirebaseApp } from 'firebase/app';
import { Firestore, doc, getDoc } from 'firebase/firestore';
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
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      
      if (firebaseUser) {
        try {
          // Explicitly log the path we are checking to help the developer in the console
          console.log(`[FirebaseProvider] Checking admin status at: admins/${firebaseUser.uid}`);
          const adminDoc = await getDoc(doc(firestore, 'admins', firebaseUser.uid));
          if (adminDoc.exists()) {
            console.log(`[FirebaseProvider] Admin document found! Role: ${adminDoc.data().role}`);
            setAdmin({ ...adminDoc.data(), uid: firebaseUser.uid } as AdminUser);
          } else {
            console.warn(`[FirebaseProvider] No document found at 'admins/${firebaseUser.uid}'. Access denied.`);
            setAdmin(null);
          }
        } catch (err) {
          console.error("[FirebaseProvider] Error fetching admin status:", err);
          setAdmin(null);
        }
      } else {
        setAdmin(null);
      }
      
      setIsUserLoading(false);
    }, (error) => {
      setUserError(error);
      setIsUserLoading(false);
    });

    return () => unsubscribe();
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
    const uid = result.user.uid;
    
    if (firestore) {
      console.log(`[useAuth] Validating administrative record for: ${uid}`);
      const adminDoc = await getDoc(doc(firestore, 'admins', uid));
      if (!adminDoc.exists()) {
        console.warn(`[useAuth] Validation failed. Doc 'admins/${uid}' is missing.`);
        await firebaseSignOut(auth);
        throw new Error(`Access denied. Your account (${uid}) is not registered as an administrator in Firestore.`);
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
