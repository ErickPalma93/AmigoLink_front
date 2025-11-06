'use client';

import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';
import { auth } from '@/lib/firebase/config';
import { User } from '@/types';
import { api, setBackendToken, removeBackendToken, getBackendToken } from '@/lib/api';
import { usePathname, useRouter } from 'next/navigation';

interface AuthContextType {
  firebaseUser: FirebaseUser | null;
  user: User | null;
  loading: boolean;
  signOut: () => Promise<void>;
  exchangeToken: (fbUser: FirebaseUser) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      setFirebaseUser(fbUser);
      if (fbUser) {
        if (!getBackendToken()) {
          await exchangeToken(fbUser);
        } else {
           // If we have a backend token, fetch the user profile
           try {
            const backendUser = await api<User>('/auth/me');
            setUser(backendUser);
           } catch (error) {
            console.error("Failed to fetch user with existing token", error);
            await signOut();
           }
        }
      } else {
        setUser(null);
        removeBackendToken();
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const exchangeToken = async (fbUser: FirebaseUser) => {
    setLoading(true);
    try {
      const idToken = await fbUser.getIdToken();
      // This endpoint is assumed from the user prompt.
      // It exchanges a Firebase ID token for a backend JWT.
      const response = await api<{ token: string, user: User }>('/auth/firebase-signin', {
        method: 'POST',
        body: JSON.stringify({ idToken }),
      });
      setBackendToken(response.token);
      setUser(response.user);
    } catch (error) {
      console.error('Falha na troca de token:', error);
      await signOut();
    } finally {
      setLoading(false);
    }
  };


  const signOut = async () => {
    setLoading(true);
    await auth.signOut();
    removeBackendToken();
    setUser(null);
    setFirebaseUser(null);
    setLoading(false);
    if(pathname.startsWith('/dashboard')) {
        router.push('/login');
    }
  };

  return (
    <AuthContext.Provider value={{ firebaseUser, user, loading, signOut, exchangeToken }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth deve ser usado dentro de um AuthProvider');
  }
  return context;
};
