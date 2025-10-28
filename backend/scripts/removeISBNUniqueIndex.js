const mongoose = require('mongoose');
require('dotenv').config();

(async () => {
    try {
        const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/biblioteca';
        await mongoose.connect(mongoUri);
        const db = mongoose.connection.db;
        const booksCollection = db.collection('books');

        console.log('✅ Conectado a MongoDB');

        // Listar índices existentes
        console.log('\n📋 Índices existentes en la colección "books":');
        const indexes = await booksCollection.indexes();
        indexes.forEach((index, i) => {
            console.log(`${i + 1}. ${index.name}:`, JSON.stringify(index.key), 
                index.unique ? '🔒 ÚNICO' : '🔓 Normal');
        });

        // Eliminar el índice único de isbn_1 si existe
        try {
            await booksCollection.dropIndex('isbn_1');
            console.log('\n✅ Índice único "isbn_1" eliminado correctamente');
        } catch (err) {
            if (err.code === 27) {
                console.log('\nℹ️  El índice "isbn_1" no existe (ya fue eliminado)');
            } else {
                throw err;
            }
        }

        // Crear índice normal (no único) para búsquedas rápidas por ISBN
        await booksCollection.createIndex({ isbn: 1 }, { unique: false });
        console.log('✅ Índice normal "isbn_1" creado para búsquedas');

        // Mostrar índices finales
        console.log('\n📋 Índices finales en la colección "books":');
        const finalIndexes = await booksCollection.indexes();
        finalIndexes.forEach((index, i) => {
            console.log(`${i + 1}. ${index.name}:`, JSON.stringify(index.key), 
                index.unique ? '🔒 ÚNICO' : '🔓 Normal');
        });

        console.log('\n🎉 Migración completada exitosamente');
        console.log('✅ Ahora puedes tener múltiples copias del mismo libro con el MISMO ISBN');
        console.log('✅ Cada copia se diferencia por su _id único en MongoDB');

    } catch (error) {
        console.error('❌ Error durante la migración:', error);
        process.exitCode = 1;
    } finally {
        await mongoose.disconnect();
        console.log('\n👋 Desconectado de MongoDB');
    }
})();
