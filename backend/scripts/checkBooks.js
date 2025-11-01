const mongoose = require('mongoose');
require('dotenv').config();

async function checkCreatedBooks() {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/biblioteca');
    const Book = mongoose.model('Book', require('../models/book.js'));
    
    console.log('📚 REVISANDO LIBROS CREADOS EN LA BASE DE DATOS');
    console.log('='.repeat(60));
    
    // Buscar el ISBN específico que mencionas
    const isbnBuscar = '0301-0381-020-20';
    const librosEncontrados = await Book.find({ isbn: isbnBuscar });
    
    console.log('🔍 BUSCANDO ISBN:', isbnBuscar);
    console.log('Libros encontrados en BD:', librosEncontrados.length);
    console.log();
    
    if (librosEncontrados.length > 0) {
      librosEncontrados.forEach((libro, index) => {
        console.log('Libro', index + 1, ':');
        console.log('  _id:', libro._id);
        console.log('  Título:', libro.title);
        console.log('  Autor:', libro.author);
        console.log('  ISBN:', libro.isbn);
        console.log('  Grado:', libro.grado || 'Sin grado');
        console.log('  Activo:', libro.isActive);
        console.log('  Creado:', libro.createdAt);
        console.log();
      });
    }
    
    // Contar total de libros
    const totalLibros = await Book.countDocuments({ isActive: true });
    console.log('📊 ESTADÍSTICAS GENERALES:');
    console.log('Total de libros activos:', totalLibros);
    
    // Analizar duplicados generales
    const duplicados = await Book.aggregate([
      { $match: { isActive: true } },
      { $group: { _id: '$isbn', count: { $sum: 1 }, libros: { $push: '$$ROOT' } } },
      { $match: { count: { $gt: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 10 }
    ]);
    
    console.log();
    console.log('🔍 ANÁLISIS DE DUPLICADOS EN LA BASE DE DATOS:');
    console.log('ISBNs duplicados encontrados:', duplicados.length);
    
    duplicados.forEach(dup => {
      console.log('ISBN', dup._id, ':', dup.count, 'veces');
      dup.libros.forEach(libro => {
        console.log('  - Título:', libro.title, '| Grado:', libro.grado || 'Sin grado', '| _id:', libro._id.toString().substring(0, 8) + '...');
      });
      console.log();
    });
    
    await mongoose.disconnect();
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    if (error.message.includes('Schema hasn\'t been registered')) {
      console.log('Intentando cargar el modelo directamente...');
      try {
        const Book = require('../models/book.js');
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/biblioteca');
        
        // Buscar el ISBN específico
        const librosEncontrados = await Book.find({ isbn: '0301-0381-020-20' });
        console.log('🔍 ISBN 0301-0381-020-20:', librosEncontrados.length, 'libros encontrados');
        
        const totalLibros = await Book.countDocuments({ isActive: true });
        console.log('📊 Total de libros activos:', totalLibros);
        
        await mongoose.disconnect();
      } catch (err2) {
        console.error('❌ Error también:', err2.message);
      }
    }
  }
}

checkCreatedBooks();
