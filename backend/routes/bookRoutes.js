const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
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
const {
    bulkUploadBooks,
    getBooksStats
} = require('../controllers/bookBulkController');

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

// Configurar multer para archivos Excel
const uploadExcel = multer({
    storage: multer.diskStorage({
        destination: (req, file, cb) => {
            cb(null, path.join(__dirname, '../uploads'));
        },
        filename: (req, file, cb) => {
            const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
            cb(null, 'books-' + uniqueSuffix + path.extname(file.originalname));
        }
    }),
    limits: {
        fileSize: 10 * 1024 * 1024, // 10MB máximo
    },
    fileFilter: (req, file, cb) => {
        const allowedExtensions = ['.xlsx', '.xls', '.csv'];
        const ext = path.extname(file.originalname).toLowerCase();
        
        if (allowedExtensions.includes(ext)) {
            cb(null, true);
        } else {
            cb(new Error('Solo se permiten archivos Excel (.xlsx, .xls) o CSV'), false);
        }
    }
});

// Middleware de autenticación
const { protect, roleRequired } = require('../middlewares/authMiddleware');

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

// @desc    Carga masiva de libros desde Excel
// @route   POST /api/books/upload-excel
// @body    file (Excel o CSV)
// @access  Private
router.post('/upload-excel', protect, roleRequired(['admin','superadmin']), uploadExcel.single('file'), bulkUploadBooks);

// @desc    Obtener estadísticas de libros
// @route   GET /api/books/stats/summary
// @access  Private
router.get('/stats/summary', protect, roleRequired(['admin','superadmin']), getBooksStats);

module.exports = router;