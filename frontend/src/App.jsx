import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './pages/Login';
import Register from './pages/Register';
import CustomerDashboard from './pages/CustomerDashboard';
import ReturnsList from './pages/ReturnsList';
import AdminDashboard from './pages/AdminDashboard';
import WarehousePanel from './pages/WarehousePanel';
import TrackingPage from './pages/TrackingPage';

const PrivateRoute = ({ children, roles }) => {
  const { user, loading } = useAuth();
  if (loading) return <div style={{ padding: '2rem' }}>Loading...</div>;
  if (!user) return <Navigate to="/login" />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/unauthorized" />;
  return children;
};

const AppRoutes = () => {
  const { user } = useAuth();
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/dashboard" element={
        <PrivateRoute roles={['customer']}>
          <CustomerDashboard />
        </PrivateRoute>
      } />
      <Route path="/returns" element={
        <PrivateRoute roles={['customer']}>
          <ReturnsList />
        </PrivateRoute>
      } />
      <Route path="/admin" element={
        <PrivateRoute roles={['admin']}>
          <AdminDashboard />
        </PrivateRoute>
      } />
      <Route path="/warehouse" element={
        <PrivateRoute roles={['warehouse']}>
          <WarehousePanel />
        </PrivateRoute>
      } />
      <Route path="/tracking/:returnId" element={
        <PrivateRoute roles={['customer', 'admin', 'warehouse']}>
          <TrackingPage />
        </PrivateRoute>
      } />
      <Route path="/unauthorized" element={<div style={{ padding: '2rem' }}>Access Denied</div>} />
      <Route path="/" element={
        user ? <Navigate to={
          user.role === 'admin' ? '/admin' :
          user.role === 'warehouse' ? '/warehouse' : '/dashboard'
        } /> : <Navigate to="/login" />
      } />
    </Routes>
  );
};

const App = () => (
  <AuthProvider>
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  </AuthProvider>
);

export default App;