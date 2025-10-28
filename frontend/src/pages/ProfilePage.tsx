import React, { useEffect, useState } from 'react';
import Navbar from '../components/Navbar';

interface ProfileFieldState {
  telefono: string;
  email: string;
  direccion: string;
}

const ProfilePage: React.FC = () => {
  const [person, setPerson] = useState<any>(null);
  const [user, setUser] = useState<any>(null);
  const [fields, setFields] = useState<ProfileFieldState>({ telefono: '', email: '', direccion: '' });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<{type:'success'|'error'|'info', text:string}|null>(null);

  useEffect(() => {
    const savedUser = localStorage.getItem('user');
    const savedPerson = localStorage.getItem('person');
    if (savedUser) setUser(JSON.parse(savedUser));
    if (savedPerson) {
      const p = JSON.parse(savedPerson);
      setPerson(p);
      setFields({
        telefono: p.telefono || p.phone || '',
        email: p.email || '',
        direccion: p.direccion || p.address || ''
      });
    }
    setLoading(false);
  }, []);

  const handleSave = async () => {
    if (!person?._id) {
      setMsg({type:'error', text:'No se encontró la persona asociada.'});
      return;
    }
    try {
      setSaving(true);
      const token = localStorage.getItem('token');
      const resp = await fetch(`http://localhost:5000/api/persons/${person._id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': token ? `Bearer ${token}` : ''
        },
        body: JSON.stringify({
          telefono: fields.telefono,
          email: fields.email,
          direccion: fields.direccion
        })
      });
      const data = await resp.json();
      if (data.success) {
        const updated = data.data || data.person || {};
        setPerson(updated);
        localStorage.setItem('person', JSON.stringify(updated));
        setMsg({type:'success', text:'Perfil actualizado correctamente.'});
      } else {
        setMsg({type:'error', text: data.message || 'No se pudo actualizar el perfil.'});
      }
    } catch (e:any) {
      setMsg({type:'error', text:'Error de conexión al guardar.'});
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="min-h-screen bg-gray-50"/>;

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Mi Perfil</h1>

        {msg && (
          <div className={`mb-4 p-3 rounded border-l-4 ${msg.type==='success'?'bg-green-50 border-green-500 text-green-700':msg.type==='error'?'bg-red-50 border-red-500 text-red-700':'bg-blue-50 border-blue-500 text-blue-700'}`}>
            {msg.text}
          </div>
        )}

        <div className="bg-white rounded-lg shadow p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Nombre</label>
            <input disabled value={person ? (person.nombreCompleto || `${person.apellido1||''} ${person.nombre1||''}`) : ''} className="w-full px-3 py-2 border rounded bg-gray-100" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Documento</label>
              <input disabled value={person?.doc || ''} className="w-full px-3 py-2 border rounded bg-gray-100" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Grado</label>
              <input disabled value={person?.grado || ''} className="w-full px-3 py-2 border rounded bg-gray-100" />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Teléfono</label>
              <input value={fields.telefono} onChange={e=>setFields({...fields, telefono:e.target.value})} className="w-full px-3 py-2 border rounded" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Correo</label>
              <input value={fields.email} onChange={e=>setFields({...fields, email:e.target.value})} className="w-full px-3 py-2 border rounded" />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Dirección</label>
            <input value={fields.direccion} onChange={e=>setFields({...fields, direccion:e.target.value})} className="w-full px-3 py-2 border rounded" />
          </div>

          <div className="pt-2">
            <button onClick={handleSave} disabled={saving} className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:bg-gray-400">
              {saving ? 'Guardando...' : 'Guardar Cambios'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
