import React, { useState } from 'react';
import type { Dispatch, SetStateAction } from 'react';
import Navbar from '../components/Navbar';
import BookTable from '../components/BookTable';
import CreateBookModal from '../components/CreateBookModal';
import EditBookModal from '../components/EditBookModal';
import { useBooks } from '../hooks/useBooks';
import type { User, Person } from '../api/auth';
import type { Book } from '../api/books';

interface BooksAdminPageProps {
  user: User | null;
  person: Person | null;
  setUser: Dispatch<SetStateAction<User | null>>;
  setPerson: Dispatch<SetStateAction<Person | null>>;
}

const BooksAdminPage: React.FC<BooksAdminPageProps> = ({ user, person, setUser, setPerson }) => {
  // Hook para obtener libros de la API (sin parámetros para evitar loops)
  const { books, loading, error, refetch, searchBooks } = useBooks();
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedBook, setSelectedBook] = useState<Book | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      await searchBooks(searchTerm.trim());
    } else {
      await refetch();
    }
  };

  const handleBookCreated = async () => {
    await refetch(); // Recargar libros después de crear uno nuevo
  };

  const handleBookUpdated = async () => {
    await refetch(); // Recargar libros después de actualizar uno
  };

  const handleEdit = (id: string) => {
    const book = books.find(b => b._id === id);
    if (book) {
      setSelectedBook(book);
      setIsEditModalOpen(true);
    }
  };

  const handleCloseEditModal = () => {
    setIsEditModalOpen(false);
    setSelectedBook(null);
  };

  const handleDelete = (id: string) => {
    console.log('Eliminar libro:', id);
    // TODO: Implementar eliminación
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar user={user} person={person} setUser={setUser} setPerson={setPerson} />
      <div className="max-w-7xl mx-auto py-8 px-4">
        <h1 className="text-3xl font-bold mb-6 text-gray-800">Gestión de Libros</h1>
        
        {error && (
          <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-md">
            <div className="flex items-center">
              <svg className="w-5 h-5 text-red-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span className="text-red-700 text-sm">{error}</span>
            </div>
          </div>
        )}
        
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6 gap-4">
            <form onSubmit={handleSearch} className="w-full md:w-1/2">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Buscar por título, autor, ISBN..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full px-4 py-2 pr-10 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
                <button
                  type="submit"
                  className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </button>
              </div>
            </form>
            <div className="flex gap-2">
              <button
                className="bg-green-600 hover:bg-green-700 text-white font-semibold px-6 py-2 rounded-lg transition-colors flex items-center space-x-2"
                onClick={() => setIsCreateModalOpen(true)}
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                </svg>
                <span>Nuevo Libro</span>
              </button>
              <button className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-6 py-2 rounded-lg transition-colors flex items-center space-x-2">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                </svg>
                <span>Carga Masiva</span>
              </button>
            </div>
          </div>
          
          <BookTable 
            books={books} 
            loading={loading}
            onEdit={handleEdit}
            onDelete={handleDelete}
          />
          
          {/* TODO: Agregar paginación aquí */}
        </div>
        
        <CreateBookModal 
          isOpen={isCreateModalOpen} 
          onClose={() => setIsCreateModalOpen(false)}
          onBookCreated={handleBookCreated}
        />
        
        <EditBookModal 
          isOpen={isEditModalOpen} 
          onClose={handleCloseEditModal}
          book={selectedBook}
          onBookUpdated={handleBookUpdated}
        />
      </div>
    </div>
  );
};

export default BooksAdminPage;
