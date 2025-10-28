import type { Person, ApiResponse } from '../types';

const API_BASE_URL = 'http://localhost:5000/api';

// Función helper para hacer peticiones autenticadas
const apiRequest = async <T>(endpoint: string, options: RequestInit = {}): Promise<T> => {
  const token = localStorage.getItem('token');
  
  const config: RequestInit = {
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options.headers,
    },
    ...options,
  };

  const response = await fetch(`${API_BASE_URL}${endpoint}`, config);
  
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ message: 'Error de red' }));
    throw new Error(errorData.message || `HTTP ${response.status}`);
  }

  return response.json();
};

// Obtener personas sin cuenta de usuario
export const getPersonsWithoutAccount = async (search?: string): Promise<ApiResponse<Person[]>> => {
  const params = new URLSearchParams();
  if (search && search.trim()) {
    params.append('search', search.trim());
  }
  
  const queryString = params.toString();
  const endpoint = queryString ? `/persons/without-account?${queryString}` : '/persons/without-account';
  // Debug: mostrar en consola la URL que se va a llamar
  try { console.log('[api/persons] GET', endpoint); } catch { /* ignore logging errors */ }
  
  return apiRequest<ApiResponse<Person[]>>(endpoint);
};

// Obtener todas las personas (sin límite para carga inicial, limit=500 para búsquedas)
export const getPersons = async (search?: string): Promise<ApiResponse<Person[]>> => {
  const params = new URLSearchParams();
  
  if (search && search.trim()) {
    // Solo limitar cuando hay búsqueda para evitar sobrecargar el backend
    params.append('limit', '500');
  }
  // Si no hay search, no añadir limit para cargar todas las personas
  
  if (search && search.trim()) {
    params.append('search', search.trim());
  }
  
  const queryString = params.toString();
  const endpoint = `/persons?${queryString}`;
  // Debug: mostrar en consola la URL que se va a llamar
  try { console.log('[api/persons] GET', endpoint); } catch { /* ignore logging errors */ }
  return apiRequest<ApiResponse<Person[]>>(endpoint);
};

// Obtener una persona específica
export const getPerson = async (personId: string): Promise<ApiResponse<Person>> => {
  return apiRequest<ApiResponse<Person>>(`/persons/${personId}`);
};

// Crear una nueva persona
export const createPerson = async (personData: {
  doc: string;
  tipoDoc?: 'CC' | 'NES' | 'PPT' | 'RC' | 'TI';
  nombre1: string;
  nombre2?: string;
  apellido1: string;
  apellido2?: string;
  genero?: 'Masculino' | 'Femenino';
  fechaNacimiento?: string;
  direccion?: string;
  celular?: string;
  email?: string;
  tipoPersona?: 'Estudiante' | 'Profesor' | 'Colaborador' | 'Publico';
  grado?: string;
  grupo?: string;
  nivelEducativo?: 'Transición' | 'Primaria' | 'Secundaria' | 'General';
  materias?: string[];
  observaciones?: string;
}): Promise<ApiResponse<Person>> => {
  return apiRequest<ApiResponse<Person>>('/persons', {
    method: 'POST',
    body: JSON.stringify(personData),
  });
};

// Actualizar persona
export const updatePerson = async (personId: string, personData: Partial<Person>): Promise<ApiResponse<Person>> => {
  return apiRequest<ApiResponse<Person>>(`/persons/${personId}`, {
    method: 'PUT',
    body: JSON.stringify(personData),
  });
};

// Cambiar estado de persona
export const changePersonStatus = async (
  personId: string, 
  estado: 'Activo' | 'Suspendido' | 'Vetado',
  motivoEstado?: string
): Promise<ApiResponse<Person>> => {
  return apiRequest<ApiResponse<Person>>(`/persons/${personId}/status`, {
    method: 'PUT',
    body: JSON.stringify({ estado, motivoEstado }),
  });
};

// Carga masiva: subir un CSV con varias personas
export const uploadPersonsBulk = async (file: File, tipoPersona?: string): Promise<ApiResponse<Record<string, unknown>>> => {
  const token = localStorage.getItem('token');
  const form = new FormData();
  form.append('file', file);
  if (tipoPersona) form.append('tipoPersona', tipoPersona);

  const response = await fetch(`${API_BASE_URL}/persons/bulk`, {
    method: 'POST',
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: form,
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ message: 'Error de red' }));
    throw new Error(errorData.message || `HTTP ${response.status}`);
  }

  return response.json();
};
