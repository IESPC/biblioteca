const express = require('express');
const router = express.Router();
const multer = require('multer');
const { processBookCover } = require('../middlewares/imageProcessor');
const {
    getBooks,
    getBookById,
    createBook,
    updateBook,
    deleteBook,
    searchBooks,
    getBookAvailability,
    createBulkBooks
} = require('../controllers/bookController');

// Configurar multer para imágenes en memoria
const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 5 * 1024 * 1024, // 5MB máximo
    },
    fileFilter: (req, file, cb) => {
        // Aceptar solo imágenes
        if (file.mimetype.startsWith('image/')) {
            cb(null, true);
        } else {
            cb(new Error('Solo se permiten archivos de imagen'), false);
        }
    }
});

// Middleware de autenticación (comentado por ahora, se puede activar después)
// const { protect } = require('../middlewares/authMiddleware');

// @desc    Búsqueda avanzada de libros
// @route   GET /api/books/search
// @query   ?search=titulo&genre=ficcion&author=autor&publishedYear=2020&available=true&page=1&limit=20
// @access  Public
router.get('/search', searchBooks);

// @desc    Crear un nuevo libro (con imagen opcional)
// @route   POST /api/books
// @body    title, author, isbn, genre, publishedYear, location, initialCopies, (cover image file)
// @access  Private
router.post('/', upload.single('coverImage'), processBookCover, createBook);

// @desc    Crear múltiples libros (importación masiva)
// @route   POST /api/books/bulk
// @body    [{ title, author, isbn, genre, publishedYear, location, initialCopies }, ...]
// @access  Private
router.post('/bulk', createBulkBooks);

// @desc    Obtener disponibilidad específica de un libro
// @route   GET /api/books/:id/availability
// @access  Public
router.get('/:id/availability', getBookAvailability);

// @desc    Obtener todos los libros con información de disponibilidad
// @route   GET /api/books
// @query   ?page=1&limit=50&search=titulo&genre=ficcion&isActive=true
// @access  Public
router.get('/', getBooks);

// @desc    Obtener un libro por ID con detalles de copias
// @route   GET /api/books/:id
// @access  Public
router.get('/:id', getBookById);

// @desc    Actualizar un libro (con imagen opcional)
// @route   PUT /api/books/:id
// @body    title, author, isbn, genre, publishedYear, location, (cover image file)
// @access  Private
router.put('/:id', upload.single('coverImage'), processBookCover, updateBook);

// @desc    Desactivar un libro (soft delete)
// @route   DELETE /api/books/:id
// @access  Private
router.delete('/:id', deleteBook);

module.exports = router;