import React, { useEffect } from 'react';
import type { Book } from '../api/books';

interface BookTableProps {
  books: Book[];
  loading: boolean;
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
}

const BookTable: React.FC<BookTableProps> = ({ books, loading, onEdit, onDelete }) => {
  // Log para debug de imágenes
  useEffect(() => {
    console.log('📊 === DEBUG DE LIBROS ===');
    console.log('📚 Total libros:', books.length);
    books.forEach((book, index) => {
      console.log(`� Libro ${index + 1}:`, {
        title: book.title,
        coverImage: book.coverImage,
        hasImage: !!book.coverImage,
        fullUrl: book.coverImage ? `http://localhost:5000${book.coverImage}` : 'No image'
      });
    });
  }, [books]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        <span className="ml-2 text-gray-600">Cargando libros...</span>
      </div>
    );
  }

  return (
    <div className="bg-white shadow-lg rounded-lg overflow-hidden">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-16">Portada</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Título</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Autor</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider min-w-32">ISBN</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Área</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Disponibilidad</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Estado</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Ubicación</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-24">Acciones</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {books.length === 0 ? (
              <tr>
                <td colSpan={9} className="px-4 py-8 text-center text-gray-400">
                  <div className="flex flex-col items-center">
                    <svg className="w-12 h-12 text-gray-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                    </svg>
                    <p className="text-lg font-medium text-gray-400 mb-1">No hay libros registrados</p>
                    <p className="text-sm text-gray-400">Comienza agregando tu primer libro</p>
                  </div>
                </td>
              </tr>
            ) : (
              books.map((book) => (
                <tr key={book._id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3">
                    <div className="w-12 h-16 bg-gray-100 rounded flex items-center justify-center overflow-hidden">
                      {book.coverImage ? (
                        <img 
                          src={`http://localhost:5000${book.coverImage}`}
                          alt={`Portada de ${book.title}`}
                          className="w-full h-full object-cover"
                          onLoad={() => {
                            console.log('✅ Imagen cargada correctamente:', book.title);
                          }}
                          onError={(e) => {
                            console.log('❌ Error cargando imagen:', book.title);
                            console.log('📸 URL de imagen:', `http://localhost:5000${book.coverImage}`);
                            console.log('🔗 coverImage raw:', book.coverImage);
                            const target = e.target as HTMLImageElement;
                            target.style.display = 'none';
                            const svgElement = target.parentElement?.querySelector('svg');
                            if (svgElement) {
                              svgElement.classList.remove('hidden');
                            }
                          }}
                        />
                      ) : (
                        <span className="text-xs text-gray-400">Sin imagen</span>
                      )}
                      <svg 
                        className={`w-6 h-6 text-gray-400 ${book.coverImage ? 'hidden' : ''}`} 
                        fill="none" 
                        stroke="currentColor" 
                        viewBox="0 0 24 24"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                      </svg>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="max-w-xs">
                      <p className="text-sm font-medium text-gray-900 truncate" title={book.title}>{book.title}</p>
                      {book.publishedYear && (
                        <p className="text-xs text-gray-500">Año: {book.publishedYear}</p>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="max-w-xs">
                      <p className="text-sm text-gray-900 truncate" title={book.author}>{book.author}</p>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <p className="text-xs text-gray-900 font-mono whitespace-nowrap">{book.isbn}</p>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1 max-w-xs">
                      {book.genre && Array.isArray(book.genre) && book.genre.length > 0 ? (
                        book.genre.slice(0, 2).map((g, index) => (
                          <span 
                            key={index}
                            className="inline-block px-2 py-1 text-xs bg-blue-100 text-blue-800 rounded"
                          >
                            {g}
                          </span>
                        ))
                      ) : (
                        <span className="text-xs text-gray-400 italic">Sin área</span>
                      )}
                      {book.genre && book.genre.length > 2 && (
                        <span className="text-xs text-gray-400">+{book.genre.length - 2}</span>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="text-center">
                      {book.availability ? (
                        <div>
                          <div className={`text-sm font-medium ${
                            book.availability.isAvailable ? 'text-green-700' : 'text-red-700'
                          }`}>
                            {book.availability.availableCopies}/{book.availability.totalCopies}
                          </div>
                          <div className="text-xs text-gray-500">
                            {book.availability.isAvailable ? 'Disponible' : 'No disponible'}
                          </div>
                        </div>
                      ) : (
                        <span className="text-xs text-gray-400">Sin datos</span>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                      book.estadoLibro === 'Bueno' ? 'bg-blue-100 text-blue-800' :
                      book.estadoLibro === 'Regular' ? 'bg-yellow-100 text-yellow-800' :
                      book.estadoLibro === 'Malo' ? 'bg-red-100 text-red-800' :
                      'bg-gray-100 text-gray-800'
                    }`}>
                      {book.estadoLibro || 'Bueno'}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="max-w-xs">
                      <p className="text-sm text-gray-900 truncate" title={book.location}>{book.location || 'No especificada'}</p>
                      {book.grado && (
                        <p className="text-xs text-gray-500">Grado: {book.grado}</p>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => onEdit(book._id)}
                        className="text-blue-600 hover:text-blue-800 transition-colors p-1 rounded hover:bg-blue-50"
                        title="Editar libro"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                        </svg>
                      </button>
                      <button
                        onClick={() => onDelete(book._id)}
                        className="text-red-600 hover:text-red-800 transition-colors p-1 rounded hover:bg-red-50"
                        title="Eliminar libro"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default BookTable;