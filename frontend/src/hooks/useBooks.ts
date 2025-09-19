import { useState, useEffect } from 'react';
import { booksApi } from '../api/books';
import type { Book } from '../api/books';

interface UseBooksResult {
  books: Book[];
  loading: boolean;
  error: string | null;
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  } | null;
  refetch: () => Promise<void>;
  searchBooks: (searchTerm: string) => Promise<void>;
}

export function useBooks(): UseBooksResult {
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pagination, setPagination] = useState<{
    page: number;
    limit: number;
    total: number;
    pages: number;
  } | null>(null);

  const fetchBooks = async (searchTerm?: string) => {
    setLoading(true);
    setError(null);
    
    try {
      console.log('📚 Obteniendo libros...', searchTerm ? `con búsqueda: ${searchTerm}` : '');
      
      const response = await booksApi.getAll({
        page: 1,
        limit: 20,
        isActive: true,
        ...(searchTerm && { search: searchTerm }),
      });

      console.log('✅ Respuesta de libros:', response);

      if (response.success) {
        setBooks(response.data || []);
        setPagination(response.pagination || null);
      } else {
        setError('Error al obtener los libros');
      }
    } catch (err) {
      console.error('❌ Error al obtener libros:', err);
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('Error al obtener los libros');
      }
    } finally {
      setLoading(false);
    }
  };

  const refetch = async () => {
    await fetchBooks();
  };

  const searchBooks = async (searchTerm: string) => {
    await fetchBooks(searchTerm);
  };

  // Cargar libros solo una vez al montar el componente
  useEffect(() => {
    fetchBooks();
  }, []); // Array vacío - solo se ejecuta una vez

  return {
    books,
    loading,
    error,
    pagination,
    refetch,
    searchBooks,
  };
}