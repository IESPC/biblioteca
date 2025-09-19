import React from 'react';

export interface Book {
  id: string;
  title: string;
  author: string;
  isbn: string;
  genre: string;
  publishedYear: number;
  stock: number;
  location: string;
  description: string;
  available: boolean;
  coverImage: string;
}

const BookCard: React.FC<{ book: Book }> = ({ book }) => {
  const isAvailable = book.stock > 0;
  const statusClasses = isAvailable
    ? 'bg-green-600 text-white'
    : 'bg-red-500 text-white';

  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden transition-transform transform hover:scale-105">
      <div className="w-full h-64 bg-gray-100 flex items-center justify-center">
        <img
          className="max-w-full max-h-full object-contain"
          src={book.coverImage || 'https://placehold.co/192x270/E5E7EB/1F2937?text=Libro'}
          alt={book.title}
        />
      </div>
      <div className="p-4">
        <h3 className="text-xl font-bold text-gray-800">{book.title}</h3>
        <p className="text-sm text-gray-600 mt-1">Autor: {book.author}</p>
        <p className="text-sm text-gray-600">ISBN: {book.isbn}</p>
        <div className="mt-4">
          <span className={`px-3 py-1 text-sm rounded-full font-semibold ${statusClasses}`}>
            {isAvailable ? 'Disponible' : 'Prestado'}
          </span>
        </div>
      </div>
    </div>
  );
};

export default BookCard;
