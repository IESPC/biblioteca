const mongoose = require('mongoose');
require('dotenv').config();

// Conectar a MongoDB
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/biblioteca')
    .then(async () => {
        console.log('✅ Conectado a MongoDB');
        
        const db = mongoose.connection.db;
        const booksCollection = db.collection('books');
        
        try {
            // Listar índices existentes
            console.log('\n📋 Índices existentes en la colección "books":');
            const indexes = await booksCollection.indexes();
            indexes.forEach((index, i) => {
                console.log(`${i + 1}. ${index.name}:`, JSON.stringify(index.key), 
                    index.unique ? '🔒 ÚNICO' : '🔓 Normal');
            });
            
            // Eliminar el índice único de title_1 si existe
            try {
                await booksCollection.dropIndex('title_1');
                console.log('\n✅ Índice único "title_1" eliminado correctamente');
            } catch (err) {
                if (err.code === 27) {
                    console.log('\nℹ️  El índice "title_1" no existe (ya fue eliminado)');
                } else {
                    throw err;
                }
            }
            
            // Crear índice normal (no único) para búsquedas rápidas
            await booksCollection.createIndex({ title: 1 }, { unique: false });
            console.log('✅ Índice normal "title_1" creado para búsquedas');
            
            // Verificar que ISBN siga siendo único
            const isbnIndex = indexes.find(idx => idx.key.isbn);
            if (isbnIndex && isbnIndex.unique) {
                console.log('✅ El índice de ISBN es único (correcto)');
            } else {
                console.log('⚠️  Creando índice único para ISBN...');
                await booksCollection.createIndex({ isbn: 1 }, { unique: true });
                console.log('✅ Índice único de ISBN creado');
            }
            
            // Mostrar índices finales
            console.log('\n📋 Índices finales en la colección "books":');
            const finalIndexes = await booksCollection.indexes();
            finalIndexes.forEach((index, i) => {
                console.log(`${i + 1}. ${index.name}:`, JSON.stringify(index.key), 
                    index.unique ? '🔒 ÚNICO' : '🔓 Normal');
            });
            
            console.log('\n🎉 Migración completada exitosamente');
            console.log('✅ Ahora puedes tener libros con el mismo título para diferentes grados');
            
        } catch (error) {
            console.error('❌ Error durante la migración:', error);
        } finally {
            await mongoose.disconnect();
            console.log('\n👋 Desconectado de MongoDB');
            process.exit(0);
        }
    })
    .catch(err => {
        console.error('❌ Error al conectar a MongoDB:', err);
        process.exit(1);
    });
