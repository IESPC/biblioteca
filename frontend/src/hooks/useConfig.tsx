import { useState, useEffect } from 'react';
import { getConfig } from '../api/system';
import { useAuth } from './useAuth';

interface FooterConfig {
  logo?: string;
  desarrolladoPor?: string;
  anio?: string;
  institucion?: string;
  mostrarLogo?: boolean;
}

interface Config {
  footer?: FooterConfig;
}

export const useConfig = () => {
  const [config, setConfig] = useState<Config | null>(null);
  const [loading, setLoading] = useState(true);
  const { getToken, isAuthenticated } = useAuth();

  useEffect(() => {
    // Obtener usuario del localStorage
    const savedUser = localStorage.getItem('user');
    const user = savedUser ? JSON.parse(savedUser) : null;
    
    // Solo cargar configuración si es admin o superadmin
    if (isAuthenticated() && getToken() && user && (user.role === 'admin' || user.role === 'superadmin')) {
      loadConfig();
    } else {
      // Usar configuración por defecto si no es admin o no hay sesión
      setConfig({
        footer: {
          logo: '',
          desarrolladoPor: '1102 PROM 2025',
          anio: '2025',
          institucion: 'I.E. San Pedro Claver',
          mostrarLogo: true
        }
      });
      setLoading(false);
    }
  }, []);

  const loadConfig = async () => {
    try {
      setLoading(true);
      const response = await getConfig();
      setConfig(response.config);
    } catch (error) {
      console.error('Error al cargar configuración:', error);
      // Configuración por defecto
      setConfig({
        footer: {
          logo: '',
          desarrolladoPor: '1102 PROM 2025',
          anio: '2025',
          institucion: 'I.E. San Pedro Claver',
          mostrarLogo: true
        }
      });
    } finally {
      setLoading(false);
    }
  };

  return { config, loading, refreshConfig: loadConfig };
};
