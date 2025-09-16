import React, { useEffect, useState } from 'react';
import { updatePerson } from '../api/persons';
import type { Person } from '../types';

interface Props {
  isOpen: boolean;
  person: Person | null;
  onClose: () => void;
  onSaved: (updated: Person) => void;
}

const EditPersonModal: React.FC<Props> = ({ isOpen, person, onClose, onSaved }) => {
  const [form, setForm] = useState<Partial<Person>>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen && person) {
      setForm({ ...person });
      setError(null);
    }
  }, [isOpen, person]);

  if (!isOpen || !person) return null;

  const handleChange = <K extends keyof Person>(key: K, value: Person[K]) => {
    setForm(prev => ({ ...prev, [key]: value }));
  };

  const handleSave = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await updatePerson(person._id as string, form);
      // response shape: { success: boolean, data: Person }
      const typed = res as { success: boolean; data?: Person };
      if (typed && typed.data) {
        onSaved(typed.data);
        onClose();
      } else {
        setError('No se pudo actualizar la persona');
      }
    } catch (err) {
      console.error(err);
      const e = err as Error;
      setError(e.message || 'Error al actualizar');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-4 w-full max-w-3xl max-h-screen overflow-y-auto">
        <div className="flex justify-between items-center mb-2">
          <h3 className="text-lg font-semibold text-gray-900">Editar persona</h3>
          <button onClick={onClose} className="text-gray-500">✕</button>
        </div>

        <form onSubmit={handleSave} className="space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-normal text-gray-600 mb-1">Primer Nombre</label>
              <input value={form.nombre1 || ''} onChange={e => handleChange('nombre1', e.target.value)} className="w-full px-2 py-1 border rounded text-sm" />
            </div>
            <div>
              <label className="block text-xs font-normal text-gray-600 mb-1">Segundo Nombre</label>
              <input value={form.nombre2 || ''} onChange={e => handleChange('nombre2', e.target.value)} className="w-full px-2 py-1 border rounded text-sm" />
            </div>
            <div>
              <label className="block text-xs font-normal text-gray-600 mb-1">Primer Apellido</label>
              <input value={form.apellido1 || ''} onChange={e => handleChange('apellido1', e.target.value)} className="w-full px-2 py-1 border rounded text-sm" />
            </div>
            <div>
              <label className="block text-xs font-normal text-gray-600 mb-1">Segundo Apellido</label>
              <input value={form.apellido2 || ''} onChange={e => handleChange('apellido2', e.target.value)} className="w-full px-2 py-1 border rounded text-sm" />
            </div>
            <div>
              <label className="block text-xs font-normal text-gray-600 mb-1">Documento</label>
              <input value={form.doc || ''} onChange={e => handleChange('doc', e.target.value)} className="w-full px-2 py-1 border rounded text-sm" />
            </div>
            <div>
              <label className="block text-xs font-normal text-gray-600 mb-1">Tipo Documento</label>
              <select value={form.tipoDoc || 'CC'} onChange={e => handleChange('tipoDoc', e.target.value as Person['tipoDoc'])} className="w-full px-2 py-1 border rounded text-sm">
                <option value="CC">CC</option>
                <option value="TI">TI</option>
                <option value="PPT">PPT</option>
                <option value="RC">RC</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
            <div>
              <label className="block text-xs font-normal text-gray-600 mb-1">Género</label>
              <select value={form.genero || ''} onChange={e => handleChange('genero', e.target.value as Person['genero'])} className="w-full px-2 py-1 border rounded text-sm">
                <option value="">-</option>
                <option value="Masculino">Masculino</option>
                <option value="Femenino">Femenino</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-normal text-gray-600 mb-1">Fecha Nacimiento</label>
              <input type="date" value={form.fechaNacimiento ? form.fechaNacimiento.split('T')[0] : ''} onChange={e => handleChange('fechaNacimiento', e.target.value)} className="w-full px-2 py-1 border rounded text-sm" />
            </div>
            <div>
              <label className="block text-xs font-normal text-gray-600 mb-1">Celular</label>
              <input value={form.celular || ''} onChange={e => handleChange('celular', e.target.value)} className="w-full px-2 py-1 border rounded text-sm" />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            <div>
              <label className="block text-xs font-normal text-gray-600 mb-1">Email</label>
              <input type="email" value={form.email || ''} onChange={e => handleChange('email', e.target.value)} className="w-full px-2 py-1 border rounded text-sm" />
            </div>
            <div>
              <label className="block text-xs font-normal text-gray-600 mb-1">Dirección</label>
              <input value={form.direccion || ''} onChange={e => handleChange('direccion', e.target.value)} className="w-full px-2 py-1 border rounded text-sm" />
            </div>
          </div>

          {/* Tipo persona y campos condicionales */}
          <div>
            <label className="block text-xs font-normal text-gray-600 mb-1">Tipo de Persona</label>
            <select value={form.tipoPersona || 'Publico'} onChange={e => handleChange('tipoPersona', e.target.value as Person['tipoPersona'])} className="w-full px-2 py-1 border rounded text-sm">
              <option value="Estudiante">Estudiante</option>
              <option value="Profesor">Profesor</option>
              <option value="Colaborador">Colaborador</option>
              <option value="Publico">Público</option>
            </select>
          </div>

          {form.tipoPersona === 'Estudiante' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              <div>
                <label className="block text-xs font-normal text-gray-600 mb-1">Grado</label>
                  <input value={form.grado || ''} onChange={e => handleChange('grado', e.target.value)} className="w-full px-2 py-1 border rounded text-sm" />
              </div>
              <div>
                <label className="block text-xs font-normal text-gray-600 mb-1">Grupo</label>
                <input value={form.grupo || ''} onChange={e => handleChange('grupo', e.target.value)} className="w-full px-2 py-1 border rounded text-sm" />
              </div>
            </div>
          )}

          {form.tipoPersona === 'Profesor' && (
            <div>
              <label className="block text-xs font-normal text-gray-600">Nivel Educativo</label>
              <input value={form.nivelEducativo || ''} onChange={e => handleChange('nivelEducativo', e.target.value as Person['nivelEducativo'])} className="w-full px-2 py-1 border rounded text-sm" />
              <label className="block text-xs font-normal text-gray-600 mt-2">Materias (coma separadas)</label>
              <input value={(form.materias || []).join(', ')} onChange={e => handleChange('materias', e.target.value.split(',').map(s => s.trim()))} className="w-full px-2 py-1 border rounded text-sm" />
            </div>
          )}

          <div className="flex justify-end space-x-2">
            <button type="button" onClick={onClose} className="px-3 py-1 rounded border text-sm">Cancelar</button>
            <button type="submit" disabled={loading} className="px-3 py-1 rounded bg-blue-600 text-white text-sm">{loading ? 'Guardando...' : 'Guardar'}</button>
          </div>

          {error && <div className="text-red-600">{error}</div>}
        </form>
      </div>
    </div>
  );
};

export default EditPersonModal;
