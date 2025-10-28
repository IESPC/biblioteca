const mongoose = require('mongoose');
const path = require('path');
const fs = require('fs');
require('dotenv').config();

(async () => {
  try {
    const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/biblioteca';
    await mongoose.connect(mongoUri);
    const db = mongoose.connection.db;
    const books = db.collection('books');

    console.log('✅ Conectado a MongoDB');

    // Contar antes
    const before = await books.countDocuments();
    console.log(`📦 Libros antes: ${before}`);

    // Eliminar todos los documentos de libros
    const delRes = await books.deleteMany({});
    console.log(`🗑️  Libros eliminados: ${delRes.deletedCount}`);

    // Opcional: limpiar índices huérfanos o recrear los necesarios
    // Índices normales (no únicos) para búsquedas rápidas
    await books.createIndex({ isbn: 1 }).catch(() => {});
    await books.createIndex({ title: 1 }).catch(() => {});
    await books.createIndex({ author: 1 }).catch(() => {});
    await books.createIndex({ genre: 1 }).catch(() => {});
    await books.createIndex({ isActive: 1 }).catch(() => {});

    // Opcional: borrar portadas locales (comenta si no lo deseas)
    const coversDir = path.join(__dirname, '..', 'uploads', 'covers');
    if (fs.existsSync(coversDir)) {
      const files = fs.readdirSync(coversDir);
      let removed = 0;
      for (const f of files) {
        const full = path.join(coversDir, f);
        try {
          const stat = fs.statSync(full);
          if (stat.isFile()) {
            fs.unlinkSync(full);
            removed++;
          }
        } catch (e) {}
      }
      console.log(`🧹 Portadas eliminadas del directorio covers: ${removed}`);
    } else {
      console.log('ℹ️  Directorio de portadas no encontrado, se omite limpieza');
    }

    const after = await books.countDocuments();
    console.log(`✅ Libros después: ${after}`);
  } catch (err) {
    console.error('❌ Error purgando libros:', err);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
    console.log('👋 Desconectado de MongoDB');
  }
})();
