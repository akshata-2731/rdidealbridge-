import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const API_BASE =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

interface User {
  id: string;
  name: string;
  email: string;
  role: 'entrepreneur' | 'investor' | 'admin' | 'employee' | 'brand_ambassador';
  phone?: string;
  profilePic?: string;
  customId?: string;
  collegeName?: string;
  subscriptionActive?: boolean;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  staffLogin: (
    email: string,
    password: string,
    role: 'employee' | 'brand_ambassador',
  ) => Promise<void>;
  register: (
    name: string,
    email: string,
    password: string,
    role: 'entrepreneur' | 'investor' | 'admin',
    referralId?: string,
    phone?: string,
    profilePic?: File | null,
  ) => Promise<void>;
  logout: () => Promise<boolean>;
  updateProfile: (data: any, profilePic?: File | null) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(
    localStorage.getItem('token'),
  );
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchUser = async () => {
      const storedToken = localStorage.getItem('token');
      if (storedToken) {
        try {
          const response = await axios.get(`${API_BASE}/user`, {
            headers: { Authorization: `Bearer ${storedToken}` },
            withCredentials: true,
          });
          setUser(response.data.user);
          setIsAuthenticated(true);
          localStorage.setItem('userRole', response.data.user.role);
          localStorage.setItem('userId', response.data.user.id);
        } catch (err: any) {
          console.error('Failed to fetch user:', err);
          setUser(null);
          setIsAuthenticated(false);
          localStorage.removeItem('token');
          localStorage.removeItem('userRole');
          localStorage.removeItem('userId');
          navigate('/login');
        }
      }
    };
    fetchUser();
  }, [navigate]);

  const login = async (email: string, password: string) => {
    try {
      const response = await axios.post(
        `${API_BASE}/login`,
        { email, password },
        { withCredentials: true },
      );
      const { user, token } = response.data;

      setUser(user);
      setToken(token);
      setIsAuthenticated(true);
      localStorage.setItem('token', token);
      localStorage.setItem('userRole', user.role);
      localStorage.setItem('userId', user.id);

      if (
        (user.role === 'entrepreneur' || user.role === 'investor') &&
        !user.subscriptionActive
      ) {
        navigate('/payment');
      } else {
        const dashboardPath =
          user.role === 'entrepreneur'
            ? '/entrepreneur-dashboard'
            : user.role === 'investor'
            ? '/investor-dashboard'
            : user.role === 'admin'
            ? '/admin-dashboard'
            : user.role === 'employee'
            ? '/employee-dashboard'
            : user.role === 'brand_ambassador'
            ? '/brand-ambassador-dashboard'
            : '/';
        navigate(dashboardPath);
      }
    } catch (err: any) {
      console.error('Login error:', err);
      throw new Error(err.response?.data?.message || 'Login failed');
    }
  };

  const staffLogin = async (
    email: string,
    password: string,
    role: 'employee' | 'brand_ambassador',
  ) => {
    try {
      const response = await axios.post(
        `${API_BASE}/staff-login`,
        { email, password, role },
        { withCredentials: true },
      );
      const { user, token } = response.data;
      setUser(user);
      setToken(token);
      setIsAuthenticated(true);
      localStorage.setItem('token', token);
      localStorage.setItem('userRole', user.role);
      localStorage.setItem('userId', user.id);
    } catch (err: any) {
      console.error('Staff login error:', err);
      throw new Error(err.response?.data?.message || 'Staff login failed');
    }
  };

  const register = async (
    name: string,
    email: string,
    password: string,
    role: 'entrepreneur' | 'investor' | 'admin',
    referralId?: string,
    phone?: string,
    profilePic?: File | null,
  ) => {
    try {
      const formData = new FormData();
      formData.append('name', name);
      formData.append('email', email);
      formData.append('password', password);
      formData.append('role', role);
      if (referralId && referralId.trim() !== '') {
        formData.append('referralId', referralId.trim());
      }
      if (phone && phone.trim() !== '') {
        formData.append('phone', phone.trim());
      }
      if (profilePic) {
        formData.append('profilePic', profilePic);
      }

      const response = await axios.post(`${API_BASE}/signup`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        withCredentials: true,
      });

      const { user, token } = response.data;
      setUser(user);
      setToken(token);
      setIsAuthenticated(true);
      localStorage.setItem('token', token);
      localStorage.setItem('userRole', user.role);
      localStorage.setItem('userId', user.id);
    } catch (err: any) {
      console.error('Register error:', err);
      if (err.response?.data?.message) {
        throw new Error(err.response.data.message);
      } else if (err.response?.data?.missingFields) {
        throw new Error(
          `Missing required fields: ${err.response.data.missingFields.join(
            ', ',
          )}`,
        );
      } else {
        throw new Error('Registration failed. Please try again.');
      }
    }
  };

  const updateProfile = async (data: any, profilePic?: File | null) => {
    try {
      const formData = new FormData();

      Object.keys(data).forEach((key) => {
        if (data[key] !== undefined && data[key] !== null) {
          formData.append(key, data[key]);
        }
      });

      if (profilePic) {
        formData.append('profilePic', profilePic);
      }

      const response = await axios.put(`${API_BASE}/user`, formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'multipart/form-data',
        },
        withCredentials: true,
      });

      setUser(response.data.user);
      return response.data.user;
    } catch (err: any) {
      console.error('Update profile error:', err);
      throw new Error(err.response?.data?.message || 'Failed to update profile');
    }
  };

  const logout = async () => {
    try {
      await axios.post(
        `${API_BASE}/logout`,
        {},
        {
          headers: { Authorization: `Bearer ${token}` },
          withCredentials: true,
        },
      );
      setUser(null);
      setToken(null);
      setIsAuthenticated(false);
      localStorage.removeItem('token');
      localStorage.removeItem('userRole');
      localStorage.removeItem('userId');
      navigate('/login');
      return true;
    } catch (err) {
      console.error('Logout error:', err);
      return false;
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated,
        login,
        staffLogin,
        register,
        logout,
        updateProfile,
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
