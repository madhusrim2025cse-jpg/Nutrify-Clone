import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import AdminRoute from './components/AdminRoute';
import AppLayout from './components/AppLayout';
import Notification from './components/Notification';
import ProtectedRoute from './components/ProtectedRoute';
import { AuthProvider } from './context/AuthContext';
import { NotificationProvider } from './context/NotificationContext';
import AddFood from './pages/AddFood';
import AdminDashboard from './pages/AdminDashboard';
import Dashboard from './pages/Dashboard';
import FoodDetails from './pages/FoodDetails';
import Foods from './pages/Foods';
import Home from './pages/Home';
import Login from './pages/Login';
import MyTracking from './pages/MyTracking';
import Register from './pages/Register';
import './App.css';

export default function App() {
  return (
    <AuthProvider>
      <NotificationProvider>
        <BrowserRouter>
          <Notification />
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/register" element={<Register />} />
            <Route path="/login" element={<Login />} />

            <Route
              element={
                <ProtectedRoute>
                  <AppLayout />
                </ProtectedRoute>
              }
            >
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/foods" element={<Foods />} />
              <Route path="/foods/:id" element={<FoodDetails />} />
              <Route path="/tracking" element={<MyTracking />} />
              <Route path="/add-food" element={<AddFood />} />
              <Route
                path="/admin"
                element={
                  <AdminRoute>
                    <AdminDashboard />
                  </AdminRoute>
                }
              />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </NotificationProvider>
    </AuthProvider>
  );
}

