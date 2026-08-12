import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { User } from '../types';
import { loginRequest, registerRequest } from '../services/authService';

interface AuthContextValue {
  user: User | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // On app start, restore any previously saved session
  useEffect(() => {
    const restoreSession = async () => {
      try {
        const [storedToken, storedUser] = await AsyncStorage.multiGet(['authToken', 'authUser']);
        const token = storedToken[1];
        const userJson = storedUser[1];
        if (token && userJson) {
          setUser(JSON.parse(userJson));
        }
      } finally {
        setIsLoading(false);
      }
    };
    restoreSession();
  }, []);

  const persistSession = async (token: string, loggedInUser: User) => {
    await AsyncStorage.multiSet([
      ['authToken', token],
      ['authUser', JSON.stringify(loggedInUser)],
    ]);
    setUser(loggedInUser);
  };

  const login = async (email: string, password: string) => {
    const { token, user: loggedInUser } = await loginRequest(email, password);
    await persistSession(token, loggedInUser);
  };

  const register = async (name: string, email: string, password: string) => {
    const { token, user: newUser } = await registerRequest(name, email, password);
    await persistSession(token, newUser);
  };

  const logout = async () => {
    await AsyncStorage.multiRemove(['authToken', 'authUser']);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, isLoading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextValue => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
