import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import HomePage from './pages/HomePage';
import AdminDashboard from './pages/AdminDashboard';
import SuperAdminDashboard from './pages/SuperAdminDashboard';
import SuperAdminUsersPage from './pages/SuperAdminUsersPage';
import AdminUsersPage from './pages/AdminUsersPage';
import PersonManagementPage from './pages/PersonManagementPage';
import PermissionManagementPage from './pages/PermissionManagementPage';
import BooksAdminPage from './pages/BooksAdminPage';
import LoansPage from './pages/LoansPage';
import AttendancePage from './pages/AttendancePage';
import SystemLogsPage from './pages/SystemLogsPage';
import SystemConfigPage from './pages/SystemConfigPage';
import ProfilePage from './pages/ProfilePage';
import AttendanceHistoryPage from './pages/AttendanceHistoryPage';
import { NotificationProvider } from './components/NotificationSystem';
import { NotificationProvider as ToastNotificationProvider } from './components/NotificationContainer';
import type { User, Person } from './api/auth';
import './utils/debugAuth'; // Cargar debug utilities

// Componente interno que tiene acceso a las rutas
const AppRoutes = () => {
  const [user, setUser] = useState<User | null>(null);
  const [person, setPerson] = useState<Person | null>(null);
  const [loading, setLoading] = useState(true);

  // Verificar si hay una sesión activa al cargar la app
  useEffect(() => {
    const checkAuthStatus = async () => {
      console.log('🔍 [App] Verificando estado de autenticación...');
      
      const token = localStorage.getItem('token');
      const savedUser = localStorage.getItem('user');
      const savedPerson = localStorage.getItem('person');
      
      console.log('🔍 [App] Token existe:', !!token);
      console.log('🔍 [App] User existe:', !!savedUser);
      console.log('🔍 [App] Person existe:', !!savedPerson);
      
      if (token && savedUser) {
        try {
          const userData = JSON.parse(savedUser);
          const personData = savedPerson ? JSON.parse(savedPerson) : null;
          
          console.log('✅ [App] Usuario cargado desde localStorage:', {
            id: userData.id,
            username: userData.username,
            role: userData.role,
            roleType: typeof userData.role
          });
          
          setUser(userData);
          setPerson(personData);
        } catch (error) {
          console.error('❌ [App] Error parsing user data:', error);
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          localStorage.removeItem('person');
        }
      } else {
        console.log('⚠️ [App] No hay sesión guardada');
      }
      setLoading(false);
    };

    checkAuthStatus();
  }, []);

  // Componente de ruta protegida
  const ProtectedRoute = ({ children, allowedRoles }: { children: React.ReactNode; allowedRoles: string[] }) => {
    let currentUser = user;
    
    if (!currentUser) {
      const savedUser = localStorage.getItem('user');
      if (savedUser) {
        try {
          currentUser = JSON.parse(savedUser);
          setUser(currentUser);
        } catch (error) {
          console.error('Error parsing user data:', error);
        }
      }
    }
    
    if (!currentUser) {
      return <Navigate to="/" replace />;
    }
    
    if (!allowedRoles.includes(currentUser.role)) {
      return <Navigate to="/unauthorized" replace />;
    }
    
    return <>{children}</>;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900 flex items-center justify-center">
        <div className="text-center space-y-6">
          <div className="relative">
            <div className="w-20 h-20 border-4 border-white/30 rounded-full animate-spin border-t-white mx-auto"></div>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-2xl">📚</span>
            </div>
          </div>
          <div className="space-y-2">
            <h2 className="text-2xl font-bold text-white">Sistema Biblioteca</h2>
            <p className="text-white/70">Iniciando aplicación...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="App">
      <Routes>
        <Route path="/" element={<HomePage />} />
        
        <Route path="/login" element={
          user ? <Navigate to={`/dashboard/${user.role}`} replace /> : <Navigate to="/" replace />
        } />
        
        <Route path="/dashboard/superadmin" element={
          <ProtectedRoute allowedRoles={['superadmin']}>
            <SuperAdminDashboard />
          </ProtectedRoute>
        } />
        
        <Route path="/dashboard/admin" element={
          <ProtectedRoute allowedRoles={['superadmin', 'admin']}>
            <AdminDashboard />
          </ProtectedRoute>
        } />

        <Route path="/superadmin/usuarios" element={
          <ProtectedRoute allowedRoles={['superadmin']}>
            <SuperAdminUsersPage />
          </ProtectedRoute>
        } />

        <Route path="/admin/usuarios" element={
          <ProtectedRoute allowedRoles={['superadmin', 'admin']}>
            <AdminUsersPage />
          </ProtectedRoute>
        } />

        <Route path="/admin/personas" element={
          <ProtectedRoute allowedRoles={['superadmin', 'admin']}>
            <PersonManagementPage />
          </ProtectedRoute>
        } />
        
        <Route path="/superadmin/personas" element={
          <ProtectedRoute allowedRoles={['superadmin']}>
            <PersonManagementPage />
          </ProtectedRoute>
        } />

        <Route path="/superadmin/permisos" element={
          <ProtectedRoute allowedRoles={['superadmin']}>
            <PermissionManagementPage />
          </ProtectedRoute>
        } />

        <Route path="/superadmin/logs" element={
          <ProtectedRoute allowedRoles={['superadmin']}>
            <SystemLogsPage />
          </ProtectedRoute>
        } />

        <Route path="/superadmin/config" element={
          <ProtectedRoute allowedRoles={['superadmin']}>
            <SystemConfigPage />
          </ProtectedRoute>
        } />

        <Route path="/dashboard/user" element={
          <Navigate to="/" replace />
        } />
      
        <Route path="/adminbooks" element={
          <ProtectedRoute allowedRoles={['superadmin', 'admin']}>
            <BooksAdminPage user={user} person={person} setUser={setUser} setPerson={setPerson} />
          </ProtectedRoute>
        } />
      
        <Route path="/loans" element={
          <ProtectedRoute allowedRoles={['superadmin', 'admin']}>
            <LoansPage user={user} person={person} setUser={setUser} setPerson={setPerson} />
          </ProtectedRoute>
        } />
        
        <Route path="/attendance" element={
          <ProtectedRoute allowedRoles={['superadmin', 'admin']}>
            <AttendancePage user={user} person={person} setUser={setUser} setPerson={setPerson} />
          </ProtectedRoute>
        } />
        <Route path="/attendance/history" element={
          <ProtectedRoute allowedRoles={['superadmin', 'admin']}>
            <AttendanceHistoryPage />
          </ProtectedRoute>
        } />

        <Route path="/perfil" element={
          <ProtectedRoute allowedRoles={['superadmin', 'admin', 'user']}>
            <ProfilePage />
          </ProtectedRoute>
        } />
      
        <Route path="/unauthorized" element={
          <div className="min-h-screen bg-gray-100 flex items-center justify-center">
            <div className="text-center">
              <h1 className="text-4xl font-bold text-red-600 mb-4">No Autorizado</h1>
              <p className="text-gray-600 mb-8">No tienes permisos para acceder a esta página.</p>
              <button
                onClick={() => window.history.back()}
                className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700"
              >
                Volver
              </button>
            </div>
          </div>
        } />
      
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  );
};

function App() {
  return (
    <NotificationProvider>
      <ToastNotificationProvider>
        <Router>
          <AppRoutes />
        </Router>
      </ToastNotificationProvider>
    </NotificationProvider>
  );
}

export default App;
