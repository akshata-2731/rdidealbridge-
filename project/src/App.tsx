import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import Layout from './components/Layout/Layout';
import Home from './components/Home/Home';
import Login from './components/Auth/Login';
import Register from './components/Auth/Register';
import EntrepreneurDashboard from './components/Dashboard/EntrepreneurDashboard';
import InvestorDashboard from './components/Dashboard/InvestorDashboard';
import ProjectList from './components/Projects/ProjectList';
import ProjectDetail from './components/Projects/ProjectDetail';
import CreateProject from './components/Projects/CreateProject';
import Payment from './components/Payment/Payment';
import AdminDashboard from './components/Admin/AdminDashboard';
import Footer from './components/Home/Footer';
import Profile from './components/Home/Profile';
// Protected Route component
const ProtectedRoute: React.FC<{ 
  children: React.ReactNode; 
  role?: 'entrepreneur' | 'investor' | 'admin';
}> = ({ children, role }) => {
  const { isAuthenticated, user } = useAuth();
  
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  
  if (role && user?.role !== role) {
    return <Navigate to="/" replace />;
  }
  
  return <>{children}</>;
};

// App Routes component
const AppRoutes: React.FC = () => {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/payment" element={<Payment />} />
        <Route path="/projects" element={<ProjectList />} />
        <Route path="/project/:id" element={<ProjectDetail />} />
        <Route path="/profile" element={<Profile />} />
        <Route 
          path="/admin-dashboard" 
          element={
            <ProtectedRoute role="admin">
              <AdminDashboard />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/entrepreneur-dashboard" 
          element={
            <ProtectedRoute role="entrepreneur">
              <EntrepreneurDashboard />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/investor-dashboard" 
          element={
            <ProtectedRoute role="investor">
              <InvestorDashboard />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/create-project" 
          element={
            <ProtectedRoute role="entrepreneur">
              <CreateProject />
            </ProtectedRoute>
          } 
        />
      </Routes>
    </Layout>
  );
};

const App: React.FC = () => {
  return (
    <Router>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </Router>
  );
};

export default App;