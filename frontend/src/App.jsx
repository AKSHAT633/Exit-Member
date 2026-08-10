import { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import PrivateRoutes from './routes/PrivateRoutes';
import { useAuth } from './context/AuthContext';
import LoginPage from './pages/LoginPage';
const RegisterPage = lazy(() => import('./pages/RegisterPage'));
const ForgotPasswordPage = lazy(() => import('./pages/ForgotPasswordPage'));
const AssetManagement = lazy(() => import('./pages/AssetManagement'));
const ClearanceDashboard = lazy(() => import('./pages/ClearanceDashboard'));

// Lazy load dashboards based on roles
const EmployeeDashboard = lazy(() => import('./pages/EmployeeDashboard'));
const LeaderDashboard = lazy(() => import('./pages/LeaderDashboard'));
const HRDashboard = lazy(() => import('./pages/HRDashboard'));
const ExitRequestList = lazy(() => import('./pages/ExitRequestList'));
const ExitRequestDetail = lazy(() => import('./pages/ExitRequestDetail'));
const ResignationForm = lazy(() => import('./components/forms/ResignationForm'));

// Helper to route to the correct dashboard based on role
function RoleBasedDashboard() {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" />;
  
  switch(user.role) {
    case 'Employee': return <EmployeeDashboard />;
    case 'Leader': return <LeaderDashboard />;
    case 'HR': return <HRDashboard />;
    case 'IT': return <ClearanceDashboard />;
    default: return <Navigate to="/login" />;
  }
}

function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={<div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', color: 'white' }}>Loading...</div>}>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          
          <Route element={<PrivateRoutes />}>
            <Route path="/" element={<RoleBasedDashboard />} />
            <Route path="/dashboard" element={<RoleBasedDashboard />} />
            <Route path="/exits/new" element={<ResignationForm />} />
            <Route path="/exits" element={<ExitRequestList />} />
            <Route path="/exits/:id" element={<ExitRequestDetail />} />
            <Route path="/assets" element={<AssetManagement />} />
            <Route path="/clearances" element={<ClearanceDashboard />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}

export default App;
