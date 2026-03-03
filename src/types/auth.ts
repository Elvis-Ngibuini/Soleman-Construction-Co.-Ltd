
import { Timestamp } from 'firebase/firestore';

export interface AdminUser {
  uid: string;
  email: string;
  role: 'superadmin' | 'admin';
  createdAt: Timestamp;
}

export interface AuthContextType {
  admin: AdminUser | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
}
