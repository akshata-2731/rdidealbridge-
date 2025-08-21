import React, { createContext, useContext, useState, ReactNode } from 'react';
import { User, AuthState } from '../types';

const AuthContext = createContext<AuthState | null>(null);

// Mock users for demonstration
const mockUsers: User[] = [
  {
    id: '1',
    email: 'entrepreneur@example.com',
    name: 'John Entrepreneur',
    role: 'entrepreneur',
    subscriptionStatus: 'active',
    registrationDate: '2024-01-15'
  },
  {
    id: '2',
    email: 'investor@example.com',
    name: 'Sarah Investor',
    role: 'investor',
    subscriptionStatus: 'active',
    registrationDate: '2024-02-01'
  }
];

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  const login = async (email: string, password: string, role: 'entrepreneur' | 'investor'): Promise<boolean> => {
    // Mock authentication logic
    const foundUser = mockUsers.find(u => u.email === email && u.role === role);
    if (foundUser) {
      setUser(foundUser);
      setIsAuthenticated(true);
      localStorage.setItem('user', JSON.stringify(foundUser));
      return true;
    }
    return false;
  };

  const register = async (name: string, email: string, password: string, role: 'entrepreneur' | 'investor'): Promise<boolean> => {
    // Mock registration logic
    const newUser: User = {
      id: Date.now().toString(),
      email,
      name,
      role,
      subscriptionStatus: 'pending',
      registrationDate: new Date().toISOString().split('T')[0]
    };
    mockUsers.push(newUser);
    setUser(newUser);
    setIsAuthenticated(true);
    localStorage.setItem('user', JSON.stringify(newUser));
    return true;
  };

  const logout = () => {
    setUser(null);
    setIsAuthenticated(false);
    localStorage.removeItem('user');
  };

  // Check for existing session on mount
  React.useEffect(() => {
    const savedUser = localStorage.getItem('user');
    if (savedUser) {
      const userData = JSON.parse(savedUser);
      setUser(userData);
      setIsAuthenticated(true);
    }
  }, []);

  const value: AuthState = {
    user,
    isAuthenticated,
    login,
    register,
    logout
  };

  return (
    <AuthContext.Provider value={value}>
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