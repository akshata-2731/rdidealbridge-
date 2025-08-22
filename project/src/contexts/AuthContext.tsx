import React, { createContext, useContext, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

interface AuthContextType {
  user: { id: string; email: string; name: string; role: string } | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  register: (name: string, email: string, password: string, role: string) => Promise<boolean>;
  logout: () => Promise<boolean>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthContextType['user']>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const navigate = useNavigate();

  const login = async (email: string, password: string) => {
    try {
      const response = await axios.post('http://localhost:5000/api/login', { email, password }, { withCredentials: true });
      if (response.data.user) {
        setUser(response.data.user);
        setIsAuthenticated(true);
        return true;
      }
      console.error('Login failed: No user data in response', response.data);
      return false;
    } catch (err: any) {
      console.error('Login error:', err.response?.data || err.message);
      throw new Error(err.response?.data?.message || 'Login failed. Please try again.');
    }
  };

  const register = async (name: string, email: string, password: string, role: string) => {
    try {
      const response = await axios.post('http://localhost:5000/api/signup', { name, email, password, role }, { withCredentials: true });
      if (response.data.user) {
        setUser(response.data.user);
        setIsAuthenticated(true);
        return true;
      }
      console.error('Register failed: No user data in response', response.data);
      return false;
    } catch (err: any) {
      console.error('Register error:', err.response?.data || err.message);
      throw new Error(err.response?.data?.message || 'Registration failed. Please try again.');
    }
  };

  const logout = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/logout', { withCredentials: true });
      if (response.status === 200) {
        setUser(null);
        setIsAuthenticated(false);
        navigate('/login');
        return true;
      }
      console.error('Logout failed: Unexpected response', response);
      return false;
    } catch (err: any) {
      console.error('Logout error:', err.response?.data || err.message);
      throw new Error(err.response?.data?.message || 'Logout failed. Please try again.');
    }
  };

  return (
    <AuthContext.Provider value={{ user, isAuthenticated, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};