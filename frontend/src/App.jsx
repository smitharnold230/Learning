import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import Navbar from './components/Navbar';
import NotificationManager from './components/NotificationManager';
import LoadingScreen from './components/LoadingScreen';
import AIChatBot from './components/AIChatBot';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Medications from './pages/Medications';
import HealthLog from './pages/HealthLog';
import HealthTrends from './pages/HealthTrends';
import Appointments from './pages/Appointments';
import Doctors from './pages/Doctors';
import Profile from './pages/Profile';
import './index.css';

// Protected Route wrapper
const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return <LoadingScreen />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

// Public Route wrapper (redirect if already logged in)
const PublicRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return <LoadingScreen />;
  }

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={
        <PublicRoute>
          <Login />
        </PublicRoute>
      } />
      <Route path="/register" element={
        <PublicRoute>
          <Register />
        </PublicRoute>
      } />
      <Route path="/dashboard" element={
        <ProtectedRoute>
          <Navbar />
          <Dashboard />
        </ProtectedRoute>
      } />
      <Route path="/medications" element={
        <ProtectedRoute>
          <Navbar />
          <Medications />
        </ProtectedRoute>
      } />
      <Route path="/health-log" element={
        <ProtectedRoute>
          <Navbar />
          <HealthLog />
        </ProtectedRoute>
      } />
      <Route path="/health-trends" element={
        <ProtectedRoute>
          <Navbar />
          <HealthTrends />
        </ProtectedRoute>
      } />
      <Route path="/appointments" element={
        <ProtectedRoute>
          <Navbar />
          <Appointments />
        </ProtectedRoute>
      } />
      <Route path="/doctors" element={
        <ProtectedRoute>
          <Navbar />
          <Doctors />
        </ProtectedRoute>
      } />
      <Route path="/profile" element={
        <ProtectedRoute>
          <Navbar />
          <Profile />
        </ProtectedRoute>
      } />
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}

function App() {
  return (
    <Router>
      <ThemeProvider>
        <AuthProvider>
          {/* NotificationManager runs in background checking for medicine reminders */}
          <NotificationManager />
          <AIChatBot />
          <div className="min-h-screen">
            <AppRoutes />
          </div>
        </AuthProvider>
      </ThemeProvider>
    </Router>
  );
}

export default App;
