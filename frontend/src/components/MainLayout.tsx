import React, { useState, useEffect } from 'react';
import SidebarWrapper from './SidebarWrapper';
import ChangePasswordModal from './ChangePasswordModal';
import GoogleMap from './GoogleMap';
import Avatar from './Avatar';
import { useAuth } from '../hooks/useAuth';
import { useUserContext } from '../contexts/UserContext';
import { useConfig } from '../hooks/useConfig';

interface MainLayoutProps {
  children: React.ReactNode;
  showSidebar?: boolean;
  title?: string;
  onLoginClick?: () => void;
}

const MainLayout: React.FC<MainLayoutProps> = ({ 
  children, 
  showSidebar = true, 
  title = "BiblioTech",
  onLoginClick
}) => {
  const { user, setUser, setPerson } = useUserContext();
  const { logout } = useAuth({ setUser, setPerson });
  const { config } = useConfig();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isChangePasswordModalOpen, setIsChangePasswordModalOpen] = useState(false);

  // Función para renderizar el footer dinámico
  const renderFooter = () => {
    // Si hay usuario autenticado, mostrar footer simple
    if (user) {
      return (
        <footer className="bg-gray-800 text-white py-4">
          <div className="text-center text-sm">
            BiblioTech v1. | Desarrollado por 1102 PROM 2025 | © 2025 I.E. San Pedro Claver
          </div>
        </footer>
      );
    }

    // Si no hay usuario, mostrar footer completo
    const footerConfig = config?.footer;
    const desarrolladoPor = footerConfig?.desarrolladoPor || '1102 PROM 2025';
    const anio = footerConfig?.anio || '2025';
    const institucion = footerConfig?.institucion || 'I.E. San Pedro Claver';

    return (
      <footer className="bg-gray-800 text-white py-8">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Contacto */}
            <div>
              <h3 className="text-lg font-semibold mb-4">Contacto</h3>
              <div className="space-y-3">
                <div className="flex items-center space-x-2">
                  <span className="text-blue-400">📧</span>
                  <a href="mailto:sanpedroclaver@spc.edu.co" className="text-gray-300 hover:text-white text-sm">
                    sanpedroclaver@spc.edu.co
                  </a>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="text-blue-400">📧</span>
                  <a href="mailto:secretariasanpedroclaver@gmail.com" className="text-gray-300 hover:text-white text-sm">
                    secretariasanpedroclaver@gmail.com
                  </a>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="text-blue-400">📧</span>
                  <a href="mailto:rectoria@spc.edu.co" className="text-gray-300 hover:text-white text-sm">
                    rectoria@spc.edu.co
                  </a>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="text-blue-400">📧</span>
                  <a href="mailto:tesoreria@spc.edu.co" className="text-gray-300 hover:text-white text-sm">
                    tesoreria@spc.edu.co
                  </a>
                </div>
              </div>
            </div>
            
            {/* Redes Sociales */}
            <div>
              <h3 className="text-lg font-semibold mb-4">Redes Sociales</h3>
              <div className="flex space-x-4">
                <a href="https://www.facebook.com/iespedroclaver/?locale=es_LA" target="_blank" rel="noopener" className="text-gray-300 hover:text-white transition-colors">
                  <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                  </svg>
                </a>
                <a href="https://www.instagram.com/explore/locations/537173443110171/institucion-educativa-san-pedro-claver-puerto-boyaca/" target="_blank" rel="noopener" className="text-gray-300 hover:text-white transition-colors">
                  <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zM5.838 12a6.162 6.162 0 1 1 12.324 0 6.162 6.162 0 0 1-12.324 0zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm4.965-10.405a1.44 1.44 0 1 1 2.881.001 1.44 1.44 0 0 1-2.881-.001z"/>
                  </svg>
                </a>
                <a href="https://vozclaveriana.com/" target="_blank" rel="noopener" className="text-gray-300 hover:text-white transition-colors">
                  <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M3.933 13.769h1.735V7.438c0-4.508 6.331-4.531 6.331 0v6.331h1.735V7.438c0-3.005-2.433-5.438-5.438-5.438S2.623 4.433 2.623 7.438v6.331zm7.067-6.331c0-1.436 2.861-1.436 2.861 0v6.331h-2.861V7.438zm7.067 8.066v6.331h-1.735v-6.331h1.735zm-8.802 0v6.331H7.528v-6.331h1.735zm7.067-1.735c.959 0 1.735.776 1.735 1.735s-.776 1.735-1.735 1.735-1.735-.776-1.735-1.735.776-1.735 1.735-1.735zm-8.802 0c.959 0 1.735.776 1.735 1.735s-.776 1.735-1.735 1.735-1.735-.776-1.735-1.735.776-1.735 1.735-1.735z"/>
                  </svg>
                </a>
                <a href="https://www.youtube.com/channel/UCbM_cHaxP0NqyFU609buaFg" target="_blank" rel="noopener" className="text-gray-300 hover:text-white transition-colors">
                  <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
                  </svg>
                </a>
              </div>
            </div>
            
            {/* Ubicación */}
            <div>
              <h3 className="text-lg font-semibold mb-4">Ubicación</h3>
              <GoogleMap 
                address="Institución Educativa San Pedro Claver, Puerto Boyacá, Boyacá, Colombia"
              />
            </div>
          </div>
          
          {/* Copyright */}
          <div className="border-t border-gray-700 mt-8 pt-8 text-center text-sm text-gray-400">
            BiblioTech v1. | Desarrollado por {desarrolladoPor} | {anio} {institucion}
          </div>
        </div>
      </footer>
    );
  };

  // Si no hay usuario o no se muestra sidebar, mostrar contenido simple
  if (!user || !showSidebar) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col">
        {/* Header simple - EL ÚNICO HEADER */}
        <header className="bg-white border-b border-gray-200 shadow-sm">
          <div className="px-4 py-3 flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">BT</span>
              </div>
              <div className="flex items-center">
                <span className="text-xl font-bold text-gray-900">BiblioTech</span>
                <span className="text-sm text-gray-600 ml-2">por </span>
                <a 
                  href="https://spc.edu.co/" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-sm text-blue-600 hover:text-blue-800 ml-1 underline"
                >
                  Institución Educativa San Pedro Claver
                </a>
              </div>
            </div>
            
            {/* Botón de iniciar sesión - FUNCIONAL */}
            {!user ? (
              <button
                onClick={onLoginClick}
                className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 transition-colors font-medium"
              >
                Iniciar Sesión
              </button>
            ) : (
              /* Account Menu para usuarios sin sidebar */
              <div className="relative group">
                <button className="flex items-center space-x-2 text-sm text-gray-700 hover:text-gray-900 px-3 py-2 rounded-lg hover:bg-gray-100 transition-colors">
                  <Avatar 
                    user={user}
                    size="sm"
                    className="flex-shrink-0"
                  />
                  <span>{user.username}</span>
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>
                
                {/* Account Menu Dropdown */}
                <div className="absolute right-0 mt-2 w-56 bg-white rounded-lg shadow-lg border border-gray-200 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50">
                  <div className="py-1">
                    <a
                      href="/profile"
                      className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 hover:text-gray-900"
                    >
                      <span className="mr-3">👤</span>
                      Mi Perfil
                    </a>
                    <button
                      onClick={() => setIsChangePasswordModalOpen(true)}
                      className="flex items-center w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 hover:text-gray-900"
                    >
                      <span className="mr-3">🔑</span>
                      Cambiar Contraseña
                    </button>
                    <hr className="my-1" />
                    <button
                      onClick={logout}
                      className="flex items-center w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-gray-100 hover:text-red-700"
                    >
                      <span className="mr-3">🚪</span>
                      Cerrar Sesión
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1">
          {children}
        </main>

        {/* Footer */}
        <div className="mt-auto">
          {renderFooter()}
        </div>
      </div>
    );
  }

  // Solo ejecutar este return si hay usuario y showSidebar es true
  if (user && showSidebar) {
    return (
      <div className="h-screen bg-gray-50 flex flex-col overflow-hidden">
        {/* Header sin menú hamburguesa */}
        <header className="bg-white border-b border-gray-200 shadow-sm flex-shrink-0 z-40">
        <div className="px-4 py-3 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            {/* Logo y nombre */}
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">BT</span>
            </div>
            <div className="flex items-center">
              <span className="text-xl font-bold text-gray-900">BiblioTech</span>
              <span className="text-sm text-gray-600 ml-2">por </span>
              <a 
                href="https://spc.edu.co/" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-sm text-blue-600 hover:text-blue-800 ml-1 underline"
              >
                Institución Educativa San Pedro Claver
              </a>
            </div>
          </div>

          {/* Espacio para elementos del lado derecho - Account Menu */}
          <div className="flex items-center space-x-3">
            {user ? (
              <div className="relative group">
                <button className="flex items-center space-x-2 text-sm text-gray-700 hover:text-gray-900 px-3 py-2 rounded-lg hover:bg-gray-100 transition-colors">
                  <Avatar 
                    user={user}
                    size="sm"
                    className="flex-shrink-0"
                  />
                  <span>{user.username}</span>
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>
                
                {/* Account Menu Dropdown Completo */}
                <div className="absolute right-0 mt-2 w-56 bg-white rounded-lg shadow-lg border border-gray-200 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50">
                  <div className="py-1">
                    <a
                      href="/profile"
                      className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 hover:text-gray-900"
                    >
                      <span className="mr-3">👤</span>
                      Mi Perfil
                    </a>
                    <button
                      onClick={() => setIsChangePasswordModalOpen(true)}
                      className="flex items-center w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 hover:text-gray-900"
                    >
                      <span className="mr-3">🔑</span>
                      Cambiar Contraseña
                    </button>
                    <div className="border-t border-gray-100"></div>
                    <button
                      onClick={() => {
                        localStorage.removeItem('token');
                        localStorage.removeItem('user');
                        localStorage.removeItem('person');
                        window.location.href = '/';
                      }}
                      className="flex items-center w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 hover:text-gray-900"
                    >
                      <span className="mr-3">🚪</span>
                      Cerrar Sesión
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <button
                onClick={onLoginClick}
                className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 transition-colors font-medium"
              >
                Iniciar Sesión
              </button>
            )}
          </div>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar - comienza debajo del header */}
        <div className={`${isSidebarCollapsed ? 'w-16' : 'w-64'} bg-white shadow-lg flex-shrink-0 transition-all duration-300 overflow-hidden flex flex-col`}>
          <SidebarWrapper onCollapseChange={setIsSidebarCollapsed} />
        </div>

        {/* Main Content */}
        <div className="flex-1 flex flex-col overflow-hidden">
          <main className="flex-1 overflow-y-auto">
            <div className="p-6">
              {children}
            </div>
          </main>

          {/* Footer fijo al final */}
          <div className="flex-shrink-0">
            {renderFooter()}
          </div>
        </div>
      </div>
    
    {/* Modal de Cambiar Contraseña */}
    {isChangePasswordModalOpen && user && (
      <ChangePasswordModal
        isOpen={isChangePasswordModalOpen}
        onClose={() => setIsChangePasswordModalOpen(false)}
        username={user.username}
      />
    )}
    </div>
    );
  }

  // Si no hay condiciones anteriores, no renderizar nada
  return null;
};

export default MainLayout;
