import React, { useState, useEffect } from 'react';

interface Book {
  _id: string;
  title: string;
  author: string;
  isbn: string;
  coverImage?: string;
  availability?: {
    availableCopies: number;
    totalCopies: number;
  };
}

interface Person {
  _id: string;
  name: string;
  idNumber: string;
  grado?: string;
  userId?: string;
  hasUser?: boolean;
  celular?: string;
  email?: string;
  direccion?: string;
  tipoPersona?: string;
}

interface CreateLoanModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

const CreateLoanModal: React.FC<CreateLoanModalProps> = ({ isOpen, onClose, onSuccess }) => {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  
  const [bookSearch, setBookSearch] = useState('');
  const [books, setBooks] = useState<Book[]>([]);
  const [selectedBook, setSelectedBook] = useState<Book | null>(null);
  const [loadingBooks, setLoadingBooks] = useState(false);
  
  const [personSearch, setPersonSearch] = useState('');
  const [persons, setPersons] = useState<Person[]>([]);
  const [selectedPerson, setSelectedPerson] = useState<Person | null>(null);
  const [loadingPersons, setLoadingPersons] = useState(false);
  
  const [dueDate, setDueDate] = useState('');
  const [notes, setNotes] = useState('');
  const [showPersonDetails, setShowPersonDetails] = useState(false);
  const [editingPerson, setEditingPerson] = useState<Person | null>(null);
  const [personContact, setPersonContact] = useState({ celular: '', email: '', direccion: '' });

  useEffect(() => {
    if (bookSearch.length >= 2) {
      searchBooks();
    } else {
      setBooks([]);
    }
  }, [bookSearch]);

  useEffect(() => {
    if (personSearch.length >= 2) {
      searchPersons();
    } else {
      setPersons([]);
    }
  }, [personSearch]);

  useEffect(() => {
    if (!dueDate) {
      const defaultDate = new Date();
      defaultDate.setDate(defaultDate.getDate() + 7);
      setDueDate(defaultDate.toISOString().split('T')[0]);
    }
  }, []);

  const searchBooks = async () => {
    setLoadingBooks(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:5000/api/books?search=${bookSearch}&isActive=true&limit=10`, {
        headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}) }
      });
      const data = await response.json();
      if (data.success) {
        const availableBooks = (data.data || []).filter((book: Book) => 
          book.availability && book.availability.availableCopies > 0
        );
        setBooks(availableBooks);
      }
    } catch (error) {
      console.error('Error buscando libros:', error);
    } finally {
      setLoadingBooks(false);
    }
  };

  const searchPersons = async () => {
    setLoadingPersons(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:5000/api/persons?search=${personSearch}&limit=10`, {
        headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}) }
      });
      const data = await response.json();
      if (data.success) {
        setPersons(data.data || []);
      }
    } catch (error) {
      console.error('Error buscando personas:', error);
    } finally {
      setLoadingPersons(false);
    }
  };

  const handleCreateLoan = async () => {
    if (!selectedBook || !selectedPerson) {
      alert('Debes seleccionar un libro y una persona');
      return;
    }

    if (!selectedPerson.userId) {
      alert('Esta persona no tiene un usuario asociado. Debe crear un usuario primero.');
      return;
    }

    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      
      const response = await fetch('http://localhost:5000/api/loans', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify({
          bookId: selectedBook._id,
          userId: selectedPerson.userId,
          copyNumber: 1,
          dueDate: new Date(dueDate).toISOString(),
          loanedBy: 'Administrador',
          notes
        })
      });

      const data = await response.json();
      
      if (data.success) {
        alert('✅ Préstamo creado exitosamente');
        onSuccess();
        handleClose();
      } else {
        alert('❌ Error: ' + data.message);
      }
    } catch (error) {
      console.error('Error creando préstamo:', error);
      alert('❌ Error al crear el préstamo');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setStep(1);
    setBookSearch('');
    setBooks([]);
    setSelectedBook(null);
    setPersonSearch('');
    setPersons([]);
    setSelectedPerson(null);
    setNotes('');
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="bg-blue-600 text-white px-6 py-4 rounded-t-lg flex justify-between items-center sticky top-0">
          <h3 className="text-xl font-bold">📖 Nuevo Préstamo</h3>
          <button onClick={handleClose} className="text-white hover:text-gray-200">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="p-6">
          {step === 1 && (
            <div className="space-y-4">
              <h4 className="text-lg font-semibold">1️⃣ Selecciona el Libro</h4>
              <div className="relative">
                <input
                  type="text"
                  placeholder="Buscar por título, autor o ISBN..."
                  value={bookSearch}
                  onChange={(e) => setBookSearch(e.target.value)}
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                />
                {loadingBooks && (
                  <div className="absolute right-3 top-3">
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-600"></div>
                  </div>
                )}
              </div>

              {books.length > 0 && (
                <div className="border rounded-lg max-h-96 overflow-y-auto">
                  {books.map((book) => (
                    <div
                      key={book._id}
                      onClick={() => {
                        setSelectedBook(book);
                        setStep(2);
                      }}
                      className="p-4 hover:bg-blue-50 cursor-pointer border-b last:border-b-0 flex gap-3"
                    >
                      {book.coverImage ? (
                        <img src={`http://localhost:5000${book.coverImage}`} alt={book.title} className="w-12 h-16 object-cover rounded" />
                      ) : (
                        <div className="w-12 h-16 bg-gray-200 rounded flex items-center justify-center">
                          <span className="text-2xl">📚</span>
                        </div>
                      )}
                      <div className="flex-1">
                        <p className="font-semibold">{book.title}</p>
                        <p className="text-sm text-gray-600">{book.author}</p>
                        <p className="text-xs text-gray-500">ISBN: {book.isbn}</p>
                        <p className="text-xs text-green-600 mt-1">
                          ✅ {book.availability?.availableCopies} disponibles de {book.availability?.totalCopies}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {bookSearch.length >= 2 && books.length === 0 && !loadingBooks && (
                <p className="text-center text-gray-500 py-4">No se encontraron libros disponibles</p>
              )}
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <button onClick={() => setStep(1)} className="text-blue-600 hover:text-blue-800 flex items-center gap-1">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
                Cambiar libro
              </button>

              <div className="p-4 bg-blue-50 rounded-lg">
                <p className="text-sm text-gray-600">Libro seleccionado:</p>
                <p className="font-semibold">{selectedBook?.title}</p>
              </div>

              <h4 className="text-lg font-semibold">2️⃣ Selecciona la Persona</h4>
              <div className="relative">
                <input
                  type="text"
                  placeholder="Buscar por nombre o ID..."
                  value={personSearch}
                  onChange={(e) => setPersonSearch(e.target.value)}
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                />
                {loadingPersons && (
                  <div className="absolute right-3 top-3">
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-600"></div>
                  </div>
                )}
              </div>

              {persons.length > 0 && (
                <div className="border rounded-lg max-h-96 overflow-y-auto">
                  {persons.map((person) => (
                    <div
                      key={person._id}
                      className="p-4 border-b last:border-b-0"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div 
                          onClick={() => {
                            if (!person.userId) {
                              setEditingPerson(person);
                              setPersonContact({ 
                                celular: person.celular || '', 
                                email: person.email || '', 
                                direccion: person.direccion || '' 
                              });
                              setShowPersonDetails(true);
                            } else {
                              setSelectedPerson(person);
                              setPersonContact({ 
                                celular: person.celular || '', 
                                email: person.email || '', 
                                direccion: person.direccion || '' 
                              });
                              setStep(3);
                            }
                          }}
                          className="flex-1 hover:bg-blue-50 cursor-pointer rounded p-2"
                        >
                          <p className="font-semibold">{person.name || 'Sin nombre'}</p>
                          <p className="text-sm text-gray-600">ID: {person.idNumber}</p>
                          {person.grado && <p className="text-xs text-gray-500">Grado: {person.grado}</p>}
                          {person.celular && <p className="text-xs text-gray-500">📱 {person.celular}</p>}
                          {person.email && <p className="text-xs text-gray-500">✉️ {person.email}</p>}
                        </div>
                        <div className="flex flex-col gap-1">
                          {!person.userId ? (
                            <span className="text-xs bg-red-100 text-red-700 px-2 py-1 rounded">⚠️ Sin usuario</span>
                          ) : (
                            <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded">✅ Con usuario</span>
                          )}
                          <button
                            onClick={() => {
                              setEditingPerson(person);
                              setPersonContact({ 
                                celular: person.celular || '', 
                                email: person.email || '', 
                                direccion: person.direccion || '' 
                              });
                              setShowPersonDetails(true);
                            }}
                            className="text-xs text-blue-600 hover:text-blue-800 px-2 py-1 border border-blue-300 rounded"
                          >
                            Ver/Editar
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {personSearch.length >= 2 && persons.length === 0 && !loadingPersons && (
                <p className="text-center text-gray-500 py-4">No se encontraron personas</p>
              )}
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <button onClick={() => setStep(2)} className="text-blue-600 hover:text-blue-800 flex items-center gap-1">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
                Cambiar persona
              </button>

              <div className="space-y-3">
                <div className="p-4 bg-blue-50 rounded-lg">
                  <p className="text-sm text-gray-600">Libro:</p>
                  <p className="font-semibold">{selectedBook?.title}</p>
                </div>

                <div className="p-4 bg-green-50 rounded-lg">
                  <p className="text-sm text-gray-600">Persona:</p>
                  <p className="font-semibold">{selectedPerson?.name}</p>
                  <p className="text-xs text-gray-600">ID: {selectedPerson?.idNumber}</p>
                </div>
              </div>

              <h4 className="text-lg font-semibold">3️⃣ Confirmar Detalles</h4>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Fecha de Devolución
                </label>
                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  min={new Date().toISOString().split('T')[0]}
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Notas (opcional)
                </label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={3}
                  placeholder="Agregar observaciones..."
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="flex gap-3 mt-6">
                <button
                  onClick={handleClose}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleCreateLoan}
                  disabled={loading}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? 'Creando...' : '✅ Crear Préstamo'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Modal de Detalles de Persona */}
      {showPersonDetails && editingPerson && (
        <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-[60] p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-lg w-full max-h-[90vh] overflow-y-auto">
            <div className="bg-purple-600 text-white px-6 py-4 rounded-t-lg flex justify-between items-center sticky top-0">
              <h3 className="text-xl font-bold">👤 Detalles de Persona</h3>
              <button onClick={() => setShowPersonDetails(false)} className="text-white hover:text-gray-200">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div className="bg-gray-50 p-4 rounded-lg">
                <p className="text-sm text-gray-600">Nombre Completo:</p>
                <p className="font-semibold text-lg">{editingPerson.name}</p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="bg-gray-50 p-3 rounded">
                  <p className="text-xs text-gray-600">ID:</p>
                  <p className="font-semibold">{editingPerson.idNumber}</p>
                </div>
                {editingPerson.grado && (
                  <div className="bg-gray-50 p-3 rounded">
                    <p className="text-xs text-gray-600">Grado:</p>
                    <p className="font-semibold">{editingPerson.grado}</p>
                  </div>
                )}
              </div>

              {!editingPerson.userId && (
                <div className="bg-red-50 border-l-4 border-red-500 p-4">
                  <p className="text-sm font-semibold text-red-800 mb-2">⚠️ Esta persona NO tiene usuario asociado</p>
                  <p className="text-xs text-red-700 mb-3">Debe crear un usuario antes de poder hacer un préstamo</p>
                  <button
                    onClick={async () => {
                      if (confirm(`¿Crear usuario para ${editingPerson.name}?`)) {
                        try {
                          const token = localStorage.getItem('token');
                          const response = await fetch(`http://localhost:5000/api/auth/create-user-from-person/${editingPerson._id}`, {
                            method: 'POST',
                            headers: {
                              'Content-Type': 'application/json',
                              ...(token ? { Authorization: `Bearer ${token}` } : {})
                            }
                          });
                          const data = await response.json();
                          if (data.success) {
                            alert(`✅ Usuario creado exitosamente!\nUsername: ${data.data.user.username}\nContraseña: ${data.data.tempPassword || 'Cambiar123'}`);
                            setShowPersonDetails(false);
                            searchPersons(); // Recargar personas
                          } else {
                            alert('❌ Error: ' + data.message);
                          }
                        } catch (error) {
                          alert('❌ Error al crear usuario');
                        }
                      }
                    }}
                    className="w-full px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
                  >
                    ➕ Crear Usuario Ahora
                  </button>
                </div>
              )}

              <hr />

              <h4 className="font-semibold text-gray-800">Actualizar Datos de Contacto</h4>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">📱 Celular</label>
                <input
                  type="tel"
                  value={personContact.celular}
                  onChange={(e) => setPersonContact({...personContact, celular: e.target.value})}
                  placeholder="Ej: 3001234567"
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">✉️ Email</label>
                <input
                  type="email"
                  value={personContact.email}
                  onChange={(e) => setPersonContact({...personContact, email: e.target.value})}
                  placeholder="Ej: correo@ejemplo.com"
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">🏠 Dirección</label>
                <input
                  type="text"
                  value={personContact.direccion}
                  onChange={(e) => setPersonContact({...personContact, direccion: e.target.value})}
                  placeholder="Ej: Calle 123 # 45-67"
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500"
                />
              </div>

              <div className="flex gap-3 mt-6">
                <button
                  onClick={() => setShowPersonDetails(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  Cancelar
                </button>
                <button
                  onClick={async () => {
                    try {
                      const token = localStorage.getItem('token');
                      const response = await fetch(`http://localhost:5000/api/persons/${editingPerson._id}`, {
                        method: 'PUT',
                        headers: {
                          'Content-Type': 'application/json',
                          ...(token ? { Authorization: `Bearer ${token}` } : {})
                        },
                        body: JSON.stringify(personContact)
                      });
                      const data = await response.json();
                      if (data.success) {
                        alert('✅ Datos actualizados exitosamente');
                        
                        // Si tiene usuario, continuar al paso 3
                        if (editingPerson.userId) {
                          setSelectedPerson({...editingPerson, ...personContact});
                          setShowPersonDetails(false);
                          setStep(3);
                        } else {
                          setShowPersonDetails(false);
                          searchPersons(); // Recargar personas
                        }
                      } else {
                        alert('❌ Error: ' + data.message);
                      }
                    } catch (error) {
                      alert('❌ Error al actualizar datos');
                    }
                  }}
                  className="flex-1 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700"
                >
                  💾 Guardar Cambios
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CreateLoanModal;
