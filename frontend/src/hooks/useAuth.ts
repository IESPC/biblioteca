import { useNavigate } from 'react-router-dom';
import { authAPI } from '../api/auth';
import type { User, Person } from '../api/auth';

interface UseAuthProps {
  setUser: React.Dispatch<React.SetStateAction<User | null>>;
  setPerson: React.Dispatch<React.SetStateAction<Person | null>>;
}

export const useAuth = ({ setUser, setPerson }: UseAuthProps) => {
  const navigate = useNavigate();

  const logout = () => {
    // 1. Limpiar localStorage PRIMERO
    authAPI.logout();
    
    // 2. Limpiar estados INMEDIATAMENTE
    setUser(null);
    setPerson(null);
    
    // 3. Redirigir directo al home SIN delay
    navigate('/', { replace: true });
  };

  const login = async (credentials: { username: string; password: string }) => {
    try {
      const response = await authAPI.login(credentials);
      
      if (response.success && response.data) {
        setUser(response.data.user);
        if (response.data.person) {
          setPerson(response.data.person);
        }
        
        // Redirigir según el rol
        switch (response.data.user.role) {
          case 'superadmin':
            navigate('/dashboard/superadmin', { replace: true });
            break;
          case 'admin':
            navigate('/dashboard/admin', { replace: true });
            break;
          case 'user':
            navigate('/dashboard/user', { replace: true });
            break;
          default:
            navigate('/dashboard/user', { replace: true });
            break;
        }
      }
      
      return response;
    } catch (error) {
      console.error('❌ Error durante login:', error);
      throw error;
    }
  };

  return {
    login,
    logout
  };
};