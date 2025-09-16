import React, { useState, useEffect } from 'react';
import { getPersons } from '../api/persons';
import CreatePersonModal from '../components/CreatePersonModal';
import PersonsTable from '../components/PersonsTable';
import BulkUploadModal from '../components/BulkUploadModal';
import type { Person } from '../types';

const PersonManagementPage: React.FC = () => {
  const [persons, setPersons] = useState<Person[]>([]);
  const [loading, setLoading] = useState(true);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isBulkOpen, setIsBulkOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<string>('all');
  const [filterGrado, setFilterGrado] = useState<string>('all');
  const [filterGrupo, setFilterGrupo] = useState<string>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 15;

  useEffect(() => {
    loadPersons();
  }, []);

  // Reset página cuando cambien los filtros de búsqueda o tipo
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, filterType]);

  const loadPersons = async () => {
    try {
      setLoading(true);
      const response = await getPersons();
      if (response.success) {
        setPersons(response.data || []);
      }
    } catch (error) {
      console.error('Error al cargar personas:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreatePerson = async (message: string) => {
    // Recargar la lista después de crear una persona
    await loadPersons();
    setIsCreateModalOpen(false);
    // Opcionalmente mostrar mensaje de éxito
    console.log(message);
  };

  // Estadísticas dinámicas basadas en las personas cargadas
  const getStats = () => {
    const activePersons = persons.filter(p => !p.deletedAt);
    return {
      total: activePersons.length,
      estudiantes: activePersons.filter(p => p.tipoPersona === 'Estudiante').length,
      profesores: activePersons.filter(p => p.tipoPersona === 'Profesor').length,
      colaboradores: activePersons.filter(p => p.tipoPersona === 'Colaborador').length,
    };
  };

  const stats = getStats();

  // Funciones para obtener opciones únicas
  const getUniqueGrados = () => {
    const activePersons = persons.filter(p => !p.deletedAt);
    const grados = [...new Set(activePersons.map(p => p.grado).filter(g => g && g.trim() !== ''))];
    return grados.sort();
  };

  const getUniqueGrupos = () => {
    const activePersons = persons.filter(p => !p.deletedAt);
    const grupos = [...new Set(activePersons.map(p => p.grupo).filter(g => g && g.trim() !== ''))];
    return grupos.sort();
  };

  // Función para filtrar y paginar personas
  const getFilteredAndPaginatedPersons = () => {
    const activePersons = persons.filter(p => !p.deletedAt);
    
    const filtered = activePersons.filter(person => {
      const matchesSearch = !searchTerm || 
        `${person.nombre1} ${person.apellido1} ${person.doc} ${person.email || ''}`
          .toLowerCase()
          .includes(searchTerm.toLowerCase());
      
      const matchesType = filterType === 'all' || person.tipoPersona === filterType;
      const matchesGrado = filterGrado === 'all' || person.grado === filterGrado;
      const matchesGrupo = filterGrupo === 'all' || person.grupo === filterGrupo;
      
      return matchesSearch && matchesType && matchesGrado && matchesGrupo;
    });

    // Calcular paginación
    const totalPages = Math.ceil(filtered.length / itemsPerPage);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const currentPersons = filtered.slice(startIndex, endIndex);

    return {
      currentPersons,
      totalPages,
      totalFiltered: filtered.length
    };
  };

  const { currentPersons, totalPages, totalFiltered } = getFilteredAndPaginatedPersons();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Gestión de Personas
          </h1>
          <p className="text-gray-600">
            Administra el registro de personas en el sistema
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsBulkOpen(true)}
            className="px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50 flex items-center space-x-2 text-sm"
          >
            <span>📤</span>
            <span>Cargar masivo</span>
          </button>

          <button
            onClick={() => setIsCreateModalOpen(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md flex items-center space-x-2"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            <span>Registrar Persona</span>
          </button>
        </div>
      </div>

      {/* Filtros */}
      <div className="bg-white p-4 rounded-lg shadow-sm border space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Búsqueda */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Buscar
            </label>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Buscar por nombre, apellido, documento o email..."
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>

          {/* Filtro por tipo */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Tipo de Persona
            </label>
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="all">Todos los tipos</option>
              <option value="Estudiante">Estudiantes</option>
              <option value="Profesor">Profesores</option>
              <option value="Colaborador">Colaboradores</option>
              <option value="Publico">Público General</option>
            </select>
          </div>

          {/* Filtro por grupo */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Grupo
            </label>
            <select
              value={filterGrupo}
              onChange={(e) => {
                setFilterGrupo(e.target.value);
                setCurrentPage(1); // Reset a la primera página al cambiar filtros
              }}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="all">Todos los grupos</option>
              {getUniqueGrupos().map(grupo => (
                <option key={grupo} value={grupo}>{grupo}</option>
              ))}
            </select>
          </div>

          {/* Filtro por grado */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Grado
            </label>
            <select
              value={filterGrado}
              onChange={(e) => {
                setFilterGrado(e.target.value);
                setCurrentPage(1); // Reset a la primera página al cambiar filtros
              }}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="all">Todos los grados</option>
              {getUniqueGrados().map(grado => (
                <option key={grado} value={grado}>{grado}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Estadísticas */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-lg shadow-sm border">
          <div className="text-2xl font-bold text-blue-600">
            {stats.total}
          </div>
          <div className="text-sm text-gray-600">Total Personas</div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm border">
          <div className="text-2xl font-bold text-green-600">
            {stats.estudiantes}
          </div>
          <div className="text-sm text-gray-600">Estudiantes</div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm border">
          <div className="text-2xl font-bold text-purple-600">
            {stats.profesores}
          </div>
          <div className="text-sm text-gray-600">Profesores</div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm border">
          <div className="text-2xl font-bold text-orange-600">
            {stats.colaboradores}
          </div>
          <div className="text-sm text-gray-600">Colaboradores</div>
        </div>
      </div>

      {/* Info de resultados y paginación */}
      <div className="bg-white p-4 rounded-lg shadow-sm border">
        <div className="flex justify-between items-center">
          <div className="text-sm text-gray-600">
            Mostrando {currentPersons.length > 0 ? ((currentPage - 1) * itemsPerPage) + 1 : 0} - {Math.min(currentPage * itemsPerPage, totalFiltered)} de {totalFiltered} personas
          </div>
          
          {totalPages > 1 && (
            <div className="flex items-center gap-2">
              <button
                onClick={() => setCurrentPage(currentPage - 1)}
                disabled={currentPage === 1}
                className="px-3 py-1 text-sm border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Anterior
              </button>
              
              <span className="text-sm text-gray-600">
                Página {currentPage} de {totalPages}
              </span>
              
              <button
                onClick={() => setCurrentPage(currentPage + 1)}
                disabled={currentPage === totalPages}
                className="px-3 py-1 text-sm border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Siguiente
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Tabla de personas */}
      <PersonsTable
        persons={currentPersons}
        loading={loading}
        searchTerm=""
        filterType="all"
      />

      {/* Modal de crear persona */}
      <CreatePersonModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSuccess={handleCreatePerson}
      />
      <BulkUploadModal
        isOpen={isBulkOpen}
        onClose={() => setIsBulkOpen(false)}
        onUploaded={() => {
          setIsBulkOpen(false);
          loadPersons();
        }}
      />
    </div>
  );
};

export default PersonManagementPage;
