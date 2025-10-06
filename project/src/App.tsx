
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
import AdminCreateUser from './components/Admin/AdminCreateUser';
import BrandAmbassadorDashboard from './components/Dashboard/BrandAmbassadorDashboard';
import EmployeeDashboard from './components/Dashboard/EmployeeDashboard';
import StaffLogin from './components/Auth/StaffLogin';
import Profile from './components/Home/Profile';
import AboutUs from './components/Home/About';
import PrivacyPolicy from './components/Home/PrivacyPolicy';
import RefundPolicy from './components/Home/RefundPolicy';
import TermsAndConditions from './components/Home/TermsAndConditions';
import Contact from './components/Home/Contact';
import AdminCreateProject from './components/Admin/AdminCreateProject';
// Protected Route component
const ProtectedRoute: React.FC<{
  children: React.ReactNode;
  role?: 'entrepreneur' | 'investor' | 'admin' | 'employee' | 'brand_ambassador';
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
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />
        <Route path="/staff-login" element={<StaffLogin />} />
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
          path="/admin-dashboard"
          element={
            <ProtectedRoute role="admin">
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/employee-dashboard"
          element={
            <ProtectedRoute role="employee">
              <EmployeeDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/brand-ambassador-dashboard"
          element={
            <ProtectedRoute role="brand_ambassador">
              <BrandAmbassadorDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin-create-user"
          element={
            <ProtectedRoute role="admin">
              <AdminCreateUser />
            </ProtectedRoute>
          }
        />
        <Route path="/project/:id" element={<ProjectDetail />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/create-project" element={<CreateProject />} />
        <Route path="/projects" element={<ProjectList />} />
        <Route path="/about" element={<AboutUs />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/admin-create-project" element={<AdminCreateProject />} />
        <Route path="/privacy-policy" element={<PrivacyPolicy />} />
        <Route path="/refund-policy" element={<RefundPolicy />} />
        <Route path="/terms-and-conditions" element={<TermsAndConditions />} />
        <Route path="/payment" element={<Payment />} />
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
