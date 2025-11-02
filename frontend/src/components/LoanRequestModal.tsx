import React from 'react';
import type { Book } from '../api/books';

interface LoanRequestModalProps {
  isOpen: boolean;
  onClose: () => void;
  book: Book | null;
  onSubmit: (bookId: string) => Promise<void>;
  loading?: boolean;
}

const LoanRequestModal: React.FC<LoanRequestModalProps> = ({ 
  isOpen, 
  onClose, 
  book, 
  onSubmit, 
  loading = false 
}) => {
  if (!isOpen || !book) return null;

  const handleSubmit = async () => {
    await onSubmit(book._id);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4">
        <div className="bg-gradient-to-r from-blue-500 to-indigo-600 p-6 rounded-t-lg">
          <h3 className="text-xl font-bold text-white">Solicitar Préstamo</h3>
        </div>
        
        <div className="p-6">
          <div className="flex items-start space-x-4 mb-4">
            {book.coverImage ? (
              <img 
                src={`http://localhost:5000${book.coverImage}`}
                alt={book.title}
                className="w-16 h-20 object-cover rounded"
              />
            ) : (
              <div className="w-16 h-20 bg-gray-200 rounded flex items-center justify-center">
                <span className="text-2xl">📚</span>
              </div>
            )}
            <div className="flex-1">
              <h4 className="font-semibold text-gray-900">{book.title}</h4>
              <p className="text-sm text-gray-600">{book.author}</p>
              <p className="text-sm text-gray-500 mt-1">Género: {book.genre}</p>
              {book.availability?.availableCopies > 0 ? (
                <p className="text-sm text-green-600 font-medium mt-2">
                  ✅ {book.availability.availableCopies} copias disponibles
                </p>
              ) : (
                <p className="text-sm text-red-600 font-medium mt-2">
                  ❌ No disponible
                </p>
              )}
            </div>
          </div>
          
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
            <p className="text-sm text-blue-800">
              <strong>Información del préstamo:</strong><br/>
              • Duración: 15 días<br/>
              • Renovable: Sí (si no hay reservas)<br/>
              • Máximo: 3 libros simultáneos
            </p>
          </div>
          
          <div className="flex justify-end space-x-3">
            <button
              onClick={onClose}
              disabled={loading}
              className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors disabled:opacity-50"
            >
              Cancelar
            </button>
            <button
              onClick={handleSubmit}
              disabled={loading || !book.availability?.availableCopies}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Solicitando...' : 'Confirmar Préstamo'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoanRequestModal;
