import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import './App.css';
import Login from './Auth/Login.jsx';
import Register from './Auth/Register.jsx';
import Reset from './Auth/Reset.jsx';
import Dashboard from './Pages/Dashboard.jsx';
import Profile from './Pages/Profile.jsx';
import AdminLogin from './admin/AdminLogin.jsx';
import AdminRegister from './admin/AdminRegister.jsx'; 
import Management from './admin/Management.jsx';
import HomePage from './HomePage.jsx';
import ViewProfile from './Pages/ViewProfile.jsx';
import Account from './Pages/Account.jsx';
import EditProfile from './Pages/EditProfile.jsx';  // ← ADD THIS

const API_BASE_URL = 'http://localhost:8000/api';

// ============ PROTECTED ROUTE ============
const ProtectedRoute = ({ children }) => {
  const isAuthenticated = localStorage.getItem('isAuthenticated') === 'true';
  const currentUser = localStorage.getItem('currentUser');
  
  if (!isAuthenticated || !currentUser) {
    return <Navigate to="/login" replace />;
  }
  
  return children;
};

// ============ ADMIN PROTECTED ROUTE ============
const AdminProtectedRoute = ({ children }) => {
  const isAdminAuthenticated = localStorage.getItem('adminAuthenticated') === 'true';
  return isAdminAuthenticated ? children : <Navigate to="/admin-login" replace />;
};

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<Login apiBaseUrl={API_BASE_URL} />} />
        <Route path="/register" element={<Register apiBaseUrl={API_BASE_URL} />} />
        <Route path="/reset" element={<Reset />} />
        <Route path="/dashboard" element={<Dashboard apiBaseUrl={API_BASE_URL} />} />
        <Route path="/view-profile/:userId" element={<ViewProfile />} />
        
        {/* Admin Routes */}
        <Route path="/admin-login" element={<AdminLogin />} />
        <Route path="/admin-register" element={<AdminRegister />} />
        
        {/* PROTECTED ROUTES */}
        <Route 
          path="/account" 
          element={
            <ProtectedRoute>
              <Account />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/edit-profile" 
          element={
            <ProtectedRoute>
              <EditProfile />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/profile" 
          element={
            <ProtectedRoute>
              <Profile apiBaseUrl={API_BASE_URL} />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/admin" 
          element={
            <AdminProtectedRoute>
              <Management />
            </AdminProtectedRoute>
          } 
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;