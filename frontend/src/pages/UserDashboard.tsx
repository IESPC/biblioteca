import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { booksApi, type Book } from '../api/books';
import loansApi from '../api/loans';
import type { Loan } from '../api/loans';
import { type User } from '../api/auth';
import BookGrid from '../components/BookGrid';
import LoansSection from '../components/LoansSection';

interface UserDashboardProps {
  user: User;
  onLogout: () => void;
}

const UserDashboard = ({ user, onLogout }: UserDashboardProps) => {
  const location = useLocation();
  const [books, setBooks] = useState<Book[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedGenre, setSelectedGenre] = useState<string>('');
  const [activeTab, setActiveTab] = useState<'catalog' | 'loans'>('catalog');
  const [userLoans, setUserLoans] = useState<Loan[]>([]);
  const [showAccountMenu, setShowAccountMenu] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);

  useEffect(() => {
    console.log('👤 UserDashboard - Path actual:', location.pathname);
    console.log('👤 UserDashboard - Información completa de location:', location);
  }, [location]);

  // Cargar libros disponibles
  const loadBooks = async () => {
    try {
      setLoading(true);
      
      // Timeout de 8 segundos (suficiente para localhost)
      const timeoutPromise = new Promise((_, reject) => 
        setTimeout(() => reject(new Error('Timeout')), 8000)
      );
      
      const response = await Promise.race([
        booksApi.getAll({ isActive: true }),
        timeoutPromise
      ]);
      
      if (response && typeof response === 'object' && 'success' in response && response.success) {
        setBooks(response.data || []);
      } else {
        throw new Error('Error al cargar libros');
      }
    } catch (err) {
      console.error('Error loading books:', err);
      // Usar datos de ejemplo si falla
      setBooks([
        {
          _id: '1',
          title: 'Cien Años de Soledad',
          author: 'Gabriel García Márquez',
          isbn: '9780307474728',
          genre: ['Ficción', 'Realismo Mágico'],
          publishedYear: 1967,
          description: 'Una obra maestra de la literatura latinoamericana',
          isActive: true,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          estadoLibro: 'Bueno' as const,
          availability: {
            totalCopies: 3,
            availableCopies: 2,
            borrowedCopies: 1,
            isAvailable: true
          }
        },
        {
          _id: '2',
          title: 'El Principito',
          author: 'Antoine de Saint-Exupéry',
          isbn: '9780156012195',
          genre: ['Ficción', 'Infantil'],
          publishedYear: 1943,
          description: 'Un clásico de la literatura infantil',
          isActive: true,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          estadoLibro: 'Bueno' as const,
          availability: {
            totalCopies: 5,
            availableCopies: 4,
            borrowedCopies: 1,
            isAvailable: true
          }
        }
      ]);
      setError('Usando datos de ejemplo (backend no disponible)');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBooks();
    loadUserLoans();
  }, []);

  // Cargar préstamos del usuario
  const loadUserLoans = async () => {
    try {
      console.log('📚 Cargando préstamos del usuario...');
      const response = await loansApi.getMyLoans();
      console.log('✅ Préstamos cargados:', response);
      setUserLoans(response.loans || []);
    } catch (err) {
      console.error('❌ Error loading user loans:', err);
    }
  };

  // Función para solicitar préstamo
  const handleRequestLoan = async (bookId: string) => {
    try {
      const userId = user._id || user.id;
      
      // Buscar el libro para verificar disponibilidad
      const book = books.find(b => b._id === bookId);
      if (!book) {
        alert('❌ Error: Libro no encontrado');
        return;
      }
      
      // Verificar que hay copias disponibles
      if (!book.availability || book.availability.availableCopies <= 0) {
        alert('❌ Lo sentimos, no hay copias disponibles de este libro en este momento.');
        return;
      }
      
      console.log('📚 Solicitando préstamo - bookId:', bookId);
      console.log('📚 Solicitando préstamo - user._id:', user._id);
      console.log('📚 Solicitando préstamo - userId:', userId);
      console.log('📚 Solicitando préstamo - user completo:', user);
      console.log('📚 Datos que se enviarán:', { bookId, userId });
      
      // VERIFICACIÓN FORZADA
      if (!userId) {
        console.error('❌ userId es undefined o null!');
        console.error('❌ user object:', JSON.stringify(user, null, 2));
        alert('Error: No se pudo identificar al usuario. Por favor inicie sesión nuevamente.');
        return;
      }
      
      const response = await loansApi.createLoan({
        bookId: bookId,
        userId: userId,
        loanType: 'standard'
      });
      
      console.log('✅ Respuesta de SOLICITUD de préstamo:', response);
      
      if (response.success) {
        alert('✅ Solicitud de préstamo enviada exitosamente. Un bibliotecario revisará tu solicitud.');
        loadUserLoans(); // Recargar solicitudes
        loadBooks(); // Recargar disponibilidad de libros
      } else {
        alert(response.message || 'Error al enviar solicitud de préstamo');
      }
    } catch (err: any) {
      console.error('❌ Error requesting loan:', err);
      alert(err.message || 'Error al solicitar préstamo');
    }
  };

  // Filtrar libros
  const filteredBooks = books.filter(book => {
    const matchesSearch = book.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         book.author.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesGenre = !selectedGenre || (Array.isArray(book.genre) ? book.genre.includes(selectedGenre) : book.genre === selectedGenre);
    return matchesSearch && matchesGenre;
  });

  // Obtener géneros únicos
  const allGenres = books.flatMap(book => 
    Array.isArray(book.genre) ? book.genre : [book.genre]
  ).filter((genre, index, self) => self.indexOf(genre) === index);

  // Función para cambiar imagen de libro
  const handleImageChange = async (bookId: string, file: File) => {
    try {
      setUploadingImage(true);
      
      // Crear FormData para subir la imagen
      const formData = new FormData();
      formData.append('coverImage', file);
      
      // Llamar a la API para actualizar la imagen
      await booksApi.updateBookCover(bookId, formData);
      
      // Recargar libros para mostrar la nueva imagen
      await loadBooks();
      
      // Mostrar mensaje de éxito
      alert('Imagen actualizada exitosamente');
    } catch (error) {
      console.error('Error al actualizar imagen:', error);
      alert('Error al actualizar la imagen');
    } finally {
      setUploadingImage(false);
    }
  };

  // Verificar si el usuario puede cambiar imágenes
  const canChangeImages = user?.role === 'admin' || 
                          user?.role === 'superadmin' || 
                          (user?.role === 'user' && user?.specialPermissions?.canChangeBookImages);
  
  // Debug para UserDashboard
  console.log('👤 UserDashboard - User info COMPLETO:', {
    userCompleto: user,
    role: user?.role,
    specialPermissions: user?.specialPermissions,
    canChangeImages,
    tieneSpecialPermissions: !!user?.specialPermissions,
    tieneCanChangeBookImages: user?.specialPermissions?.canChangeBookImages
  });

  if (loading) {
    return (
      <div>
        <div className="text-center space-y-6">
          <div className="relative">
            <div className="w-24 h-24 border-4 border-emerald-200 rounded-full animate-spin border-t-emerald-600 mx-auto"></div>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-2xl">📚</span>
            </div>
          </div>
          <div className="space-y-2">
            <h2 className="text-2xl font-bold text-gray-800">Cargando Catálogo</h2>
            <p className="text-gray-600">Preparando tu biblioteca...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Header del estudiante */}
      <div className="bg-white/80 backdrop-blur-lg border-b border-gray-200/50 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="bg-gradient-to-r from-emerald-500 to-teal-600 p-3 rounded-2xl">
                <span className="text-2xl">🎓</span>
              </div>
              <div>
                <h1 className="text-2xl font-black text-gray-900">
                  ¡Hola, {user?.username || 'Usuario'}! 👋
                </h1>
                <p className="text-gray-600 font-medium">Explora nuestro catálogo de libros</p>
              </div>
            </div>
            
            {/* Account Menu */}
            <div className="relative">
              <button
                onClick={() => setShowAccountMenu(!showAccountMenu)}
                className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-6 py-3 rounded-xl font-semibold transition-colors flex items-center space-x-2"
              >
                <span>👤</span>
                <span>Mi Cuenta</span>
                <span className="text-xs">▼</span>
              </button>
              
              {showAccountMenu && (
                <div className="absolute right-0 mt-2 w-48 rounded-md shadow-lg py-1 bg-white ring-1 ring-black ring-opacity-5 z-50">
                  <button
                    onClick={() => {
                      window.location.href = '/perfil';
                    }}
                    className="w-full text-left block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                  >
                    👤 Mi Perfil
                  </button>
                  <button
                    onClick={() => {
                      window.location.href = '/cambiar-contrasena';
                    }}
                    className="w-full text-left block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                  >
                    🔑 Cambiar Contraseña
                  </button>
                  <hr className="my-1" />
                  <button
                    onClick={onLogout}
                    className="w-full text-left block px-4 py-2 text-sm text-red-600 hover:bg-gray-100"
                  >
                    🚪 Cerrar Sesión
                  </button>
                </div>
              )}
            </div>
          </div>
          
          {/* Pestañas de navegación */}
          <div className="mt-6 border-t border-gray-200">
            <nav className="flex space-x-8" aria-label="Tabs">
              <button
                onClick={() => setActiveTab('catalog')}
                className={`py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'catalog'
                    ? 'border-emerald-500 text-emerald-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                📚 Catálogo de Libros
              </button>
              <button
                onClick={() => setActiveTab('loans')}
                className={`py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'loans'
                    ? 'border-emerald-500 text-emerald-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                📖 Préstamos ({userLoans.length})
              </button>
            </nav>
          </div>
        </div>
      </div>

      {/* Contenido principal */}
      <div className="flex-1 max-w-7xl mx-auto px-6 py-8">
        {activeTab === 'catalog' ? (
          <>
            {/* Barra de búsqueda y filtros */}
            <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-8 mb-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center space-x-3">
                <span className="text-3xl">🔍</span>
                <span>Buscar Libros</span>
              </h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Búsqueda por título/autor */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Buscar por título o autor
                  </label>
                  <input
                    type="text"
                    placeholder="Ej: Cien Años de Soledad..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                  />
                </div>
                
                {/* Filtro por género */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Filtrar por género
                  </label>
                  <select
                    value={selectedGenre}
                    onChange={(e) => setSelectedGenre(e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                  >
                    <option value="">Todos los géneros</option>
                    {allGenres.map((genre) => (
                      <option key={genre} value={genre}>
                        {genre}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Grid de libros con portadas */}
            {error ? (
              <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-6 mb-6">
                <div className="flex">
                  <div className="flex-shrink-0">
                    <span className="text-yellow-600 text-xl">⚠️</span>
                  </div>
                  <div className="ml-3">
                    <h3 className="text-sm font-medium text-yellow-800">
                      Nota sobre la conexión
                    </h3>
                    <div className="mt-2 text-sm text-yellow-700">
                      <p>{error}</p>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <BookGrid 
                books={filteredBooks} 
                loading={loading} 
                user={user}
                onLoanRequest={handleRequestLoan}
                onImageChange={handleImageChange}
                canChangeImages={canChangeImages}
              />
            )}
          </>
        ) : (
          /* Pestaña de préstamos mejorada */
          <LoansSection 
            user={user}
            userLoans={userLoans}
            onRefresh={loadUserLoans}
          />
        )}
      </div>

      {/* Footer fijo */}
      <footer className="bg-gray-800 text-white py-8 mt-12">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <h3 className="text-lg font-semibold mb-4">Biblioteca Virtual</h3>
              <p className="text-gray-300 text-sm">
                Tu plataforma para el préstamo y gestión de libros en línea.
              </p>
            </div>
            <div>
              <h3 className="text-lg font-semibold mb-4">Enlaces Rápidos</h3>
              <ul className="space-y-2 text-sm text-gray-300">
                <li><a href="#" className="hover:text-white">Catálogo</a></li>
                <li><a href="#" className="hover:text-white">Mis Préstamos</a></li>
                <li><a href="#" className="hover:text-white">Ayuda</a></li>
              </ul>
            </div>
            <div>
              <h3 className="text-lg font-semibold mb-4">Contacto</h3>
              <p className="text-gray-300 text-sm">
                Email: biblioteca@ejemplo.com<br />
                Teléfono: (123) 456-7890
              </p>
            </div>
          </div>
          <div className="border-t border-gray-700 mt-8 pt-8 text-center text-sm text-gray-400">
            © 2024 Biblioteca Virtual. Todos los derechos reservados.
          </div>
        </div>
      </footer>
    </div>
  );
};

export default UserDashboard;
