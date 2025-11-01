import React, { useState } from 'react';
import { useUserData } from '../hooks/useUserData';

interface ProfileFieldState {
  telefono: string;
  email: string;
  direccion: string;
}

const ProfilePage: React.FC = () => {
  const { user, person, loading, error, refreshUserData } = useUserData();
  const [fields, setFields] = useState<ProfileFieldState>({ 
    telefono: '', 
    email: '', 
    direccion: '' 
  });
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<{type:'success'|'error'|'info', text:string}|null>(null);

  // Actualizar campos cuando cambie la persona
  React.useEffect(() => {
    if (person) {
      setFields({
        telefono: person.telefono || person.phone || '',
        email: person.email || '',
        direccion: person.direccion || person.address || ''
      });
    }
  }, [person]);

  const handleSave = async () => {
    if (!person?._id) {
      setMsg({type:'error', text:'No se encontró la persona asociada.'});
      return;
    }
    
    try {
      setSaving(true);
      
      const response = await fetch(`http://localhost:5000/api/persons/${person._id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          telefono: fields.telefono,
          email: fields.email,
          direccion: fields.direccion
        })
      });
      
      const data = await response.json();
      
      if (data.success) {
        // Actualizar los datos del usuario
        await refreshUserData();
        setMsg({type:'success', text:'Perfil actualizado correctamente.'});
      } else {
        setMsg({type:'error', text: data.message || 'No se pudo actualizar el perfil.'});
      }
    } catch (error) {
      console.error('Error al guardar el perfil:', error);
      setMsg({type:'error', text:'Error de conexión al guardar. Por favor, inténtalo de nuevo.'});
    } finally {
      setSaving(false);
    }
  };

  if (loading) return (
    
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
        <p className="mt-4 text-gray-600">Cargando perfil...</p>
      </div>
    
    </div>
    
  );

  if (error) {
    return (
    
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-500 text-xl mb-4">❌</div>
          <p className="text-red-600 mb-4">{error}</p>
          <button
            onClick={refreshUserData}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md"
          >
            Reintentar
          </button>
        </div>
    
      </div>
    
    );
  }

  return (
    
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Mi Perfil</h1>

        {msg && (
          <div className={`mb-4 p-3 rounded border-l-4 ${msg.type==='success'?'bg-green-50 border-green-500 text-green-700':msg.type==='error'?'bg-red-50 border-red-500 text-red-700':'bg-blue-50 border-blue-500 text-blue-700'}`}>
            {msg.text}
          </div>
    
        )}

        <div className="bg-white rounded-lg shadow p-6 space-y-6">
          {/* Información del Usuario */}
          <div className="border-b pb-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">🔐 Información de Usuario</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nombre de Usuario</label>
                <input disabled value={user?.username || ''} className="w-full px-3 py-2 border rounded bg-gray-100" />
              </div>
    
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Rol</label>
                <input disabled value={user?.role || ''} className="w-full px-3 py-2 border rounded bg-gray-100 capitalize" />
              </div>
    
            </div>
    
          </div>

          {/* Información Personal */}
          <div className="border-b pb-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">👤 Información Personal</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nombre Completo</label>
                <input disabled value={person ? (person.nombreCompleto || `${person.nombre1 || ''} ${person.apellido1 || ''}`.trim()) : ''} className="w-full px-3 py-2 border rounded bg-gray-100" />
              </div>
    
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Tipo de Documento</label>
                <input disabled value={person?.tipoDoc || ''} className="w-full px-3 py-2 border rounded bg-gray-100" />
              </div>
    
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Número de Documento</label>
                <input disabled value={person?.doc || ''} className="w-full px-3 py-2 border rounded bg-gray-100" />
              </div>
    
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Grado/Curso</label>
                <input disabled value={person?.grado || ''} className="w-full px-3 py-2 border rounded bg-gray-100" />
              </div>
    
            </div>
    
          </div>

          {/* Información de Contacto (Editable) */}
          <div>
            <h2 className="text-lg font-semibold text-gray-900 mb-4">📞 Información de Contacto</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Teléfono</label>
                <input 
                  value={fields.telefono} 
                  onChange={e=>setFields({...fields, telefono:e.target.value})} 
                  className="w-full px-3 py-2 border rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500" 
                  placeholder="Ingrese su teléfono"
                />
              </div>
    
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Correo Electrónico</label>
                <input 
                  type="email"
                  value={fields.email} 
                  onChange={e=>setFields({...fields, email:e.target.value})} 
                  className="w-full px-3 py-2 border rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500" 
                  placeholder="correo@ejemplo.com"
                />
              </div>
    
            </div>

            <div className="mt-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">Dirección</label>
              <input 
                value={fields.direccion} 
                onChange={e=>setFields({...fields, direccion:e.target.value})} 
                className="w-full px-3 py-2 border rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500" 
                placeholder="Ingrese su dirección"
              />
            </div>
    
          </div>

          <div className="pt-4 flex justify-end space-x-3">
            <button 
              onClick={refreshUserData} 
              disabled={saving}
              className="px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700 disabled:bg-gray-400"
            >
              🔄 Actualizar Datos
            </button>
            <button 
              onClick={handleSave} 
              disabled={saving} 
              className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:bg-gray-400"
            >
              {saving ? '💾 Guardando...' : '💾 Guardar Cambios'}
            </button>
          </div>
    
        </div>
    
      </div>
    
    </div>
    
  );
};

export default ProfilePage;
