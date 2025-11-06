import React from 'react';
import { API_BASE_URL } from '../config/api';

interface AvatarProps {
  user?: {
    profileImage?: string;
    person?: {
      nombre1?: string;
      apellido1?: string;
    };
    username?: string;
    role?: string;
  };
  name?: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const Avatar: React.FC<AvatarProps> = ({ 
  user, 
  name, 
  size = 'md', 
  className = '' 
}) => {
  // Determinar el tamaño
  const sizeClasses = {
    sm: 'h-6 w-6 text-xs',
    md: 'h-8 w-8 text-sm',
    lg: 'h-12 w-12 text-lg'
  };

  // Obtener iniciales
  const getInitials = () => {
    if (name) {
      return name.charAt(0).toUpperCase();
    }
    
    if (user?.person?.nombre1) {
      return user.person.nombre1.charAt(0).toUpperCase();
    }
    
    if (user?.username) {
      return user.username.charAt(0).toUpperCase();
    }
    
    return 'U';
  };

  // Obtener nombre completo para el alt
  const getFullName = () => {
    if (name) return name;
    
    if (user?.person?.nombre1 && user?.person?.apellido1) {
      return `${user.person.nombre1} ${user.person.apellido1}`.trim();
    }
    
    return user?.username || 'Usuario';
  };

  // URL de la imagen de perfil
  const profileImageUrl = user?.profileImage 
    ? `${API_BASE_URL}${user.profileImage}` 
    : null;

  // Debug para verificar si hay imagen
  if (process.env.NODE_ENV !== 'production') {
    console.log('🖼️ [Avatar Debug] User data:', user);
    console.log('🖼️ [Avatar Debug] Profile image URL:', profileImageUrl);
  }

  // Si hay imagen de perfil, mostrarla
  if (profileImageUrl) {
    return (
      <img
        src={profileImageUrl}
        alt={getFullName()}
        className={`${sizeClasses[size]} rounded-full object-cover ${className}`}
        onError={(e) => {
          // Si la imagen falla, mostrar avatar predefinido
          e.currentTarget.style.display = 'none';
          const fallback = e.currentTarget.nextElementSibling as HTMLElement;
          if (fallback) {
            fallback.style.display = 'flex';
          }
        }}
      />
    );
  }

  // Avatar predefinido con gradientes según rol
  const getAvatarGradient = () => {
    // Determinar el rol del usuario para diferentes colores
    const role = user?.role || 'user';
    
    switch (role) {
      case 'superadmin':
        return 'bg-gradient-to-br from-red-500 to-pink-600';
      case 'admin':
        return 'bg-gradient-to-br from-blue-500 to-indigo-600';
      default:
        return 'bg-gradient-to-br from-green-500 to-teal-600';
    }
  };

  return (
    <>
      {/* Imagen de perfil (se oculta si falla) */}
      {profileImageUrl && (
        <img
          src={profileImageUrl}
          alt={getFullName()}
          className={`${sizeClasses[size]} rounded-full object-cover ${className}`}
          onError={(e) => {
            e.currentTarget.style.display = 'none';
            const fallback = e.currentTarget.nextElementSibling as HTMLElement;
            if (fallback) {
              fallback.style.display = 'flex';
            }
          }}
        />
      )}
      
      {/* Avatar predefinido (se muestra si no hay imagen o si falla) */}
      <div 
        className={`
          ${sizeClasses[size]} 
          rounded-full 
          ${getAvatarGradient()} 
          flex items-center justify-center text-white font-medium
          ${profileImageUrl ? 'hidden' : 'flex'}
          ${className}
        `}
        style={{ display: profileImageUrl ? 'none' : 'flex' }}
      >
        {getInitials()}
      </div>
    </>
  );
};

export default Avatar;
