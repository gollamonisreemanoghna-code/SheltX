import React, { createContext, useContext, useState, useEffect } from 'react';
import { UserProfile, UserRole } from '../types';

interface AuthContextType {
  user: UserProfile | null;
  isAuthenticated: boolean;
  loginWithGoogle: (role?: UserRole) => Promise<void>;
  loginWithEmail: (email: string, pass: string, role?: UserRole) => Promise<boolean>;
  signUpWithEmail: (name: string, email: string, pass: string, role?: UserRole) => Promise<boolean>;
  logout: () => void;
  updateProfile: (updatedData: Partial<UserProfile>) => void;
  switchRole: (role: UserRole) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const STORAGE_KEY = 'sheltrx_authenticated_user';

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (err) {
      console.error('Error loading saved auth state', err);
    }
    return null;
  });

  const persistUser = (userData: UserProfile | null) => {
    setUser(userData);
    if (userData) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(userData));
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  };

  const loginWithGoogle = async (role?: UserRole) => {
    const googleUser: UserProfile = {
      uid: 'google_usr_9984210',
      name: 'Sreemanoghna Gollamoni',
      email: 'gollamonisreemanoghna@gmail.com',
      photoURL: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80',
      role: role || 'citizen',
      phone: '+91 98490 88210',
      address: 'Banjara Hills, Road No 12, Hyderabad, Telangana',
      preferredLanguage: 'en',
      subscriptionPlan: 'Premium',
      createdAt: new Date().toISOString(),
      verifiedBadge: true,
      medicalInfo: {
        bloodGroup: 'O+',
        allergies: 'Penicillin',
        chronicConditions: 'None',
        emergencyDoctorName: 'Dr. R. K. Sharma',
        emergencyDoctorPhone: '+91 98490 00112',
      },
      emergencyContacts: [],
      profileCompletion: 88,
      onlineStatus: 'Online',
    };
    persistUser(googleUser);
  };

  const loginWithEmail = async (email: string, _pass: string, role?: UserRole): Promise<boolean> => {
    const formattedName = email.split('@')[0].replace('.', ' ').replace(/\b\w/g, (l) => l.toUpperCase());
    const emailUser: UserProfile = {
      uid: `usr_${Date.now()}`,
      name: formattedName || 'Verified SheltrX Member',
      email,
      photoURL: `https://ui-avatars.com/api/?name=${encodeURIComponent(formattedName)}&background=0F172A&color=C5A059&bold=true`,
      role: role || 'citizen',
      phone: '+91 98765 43210',
      address: 'Hyderabad, India',
      preferredLanguage: 'en',
      subscriptionPlan: 'Free',
      createdAt: new Date().toISOString(),
      verifiedBadge: role !== 'citizen',
      profileCompletion: 85,
      onlineStatus: 'Online',
    };
    persistUser(emailUser);
    return true;
  };

  const signUpWithEmail = async (
    name: string,
    email: string,
    _pass: string,
    role: UserRole = 'citizen'
  ): Promise<boolean> => {
    const newUser: UserProfile = {
      uid: `usr_${Date.now()}`,
      name,
      email,
      photoURL: `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=1E293B&color=38BDF8&bold=true`,
      role,
      phone: '+91 90000 12345',
      address: 'India',
      preferredLanguage: 'en',
      subscriptionPlan: 'Free',
      createdAt: new Date().toISOString(),
      verifiedBadge: role !== 'citizen',
    };
    persistUser(newUser);
    return true;
  };

  const logout = () => {
    persistUser(null);
  };

  const updateProfile = (updatedData: Partial<UserProfile>) => {
    if (user) {
      const updated = { ...user, ...updatedData };
      persistUser(updated);
    }
  };

  const switchRole = (newRole: UserRole) => {
    if (user) {
      updateProfile({ role: newRole });
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        loginWithGoogle,
        loginWithEmail,
        signUpWithEmail,
        logout,
        updateProfile,
        switchRole,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
