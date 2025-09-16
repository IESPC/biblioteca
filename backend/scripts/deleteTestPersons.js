const mongoose = require('mongoose');
require('dotenv').config();

async function deleteTestPersonsWithoutUsers() {
  try {
    const mongoUri = process.env.MONGO_URI || process.env.MONGODB_URI || 'mongodb://localhost:27017/biblioteca';
    console.log('Conectando a:', mongoUri);
    await mongoose.connect(mongoUri);
    
    const Person = require('../models/person');
    const User = require('../models/user');
    
    console.log('=== ELIMINANDO PERSONAS DE PRUEBA SIN USUARIOS ===\n');
    
    // Los documentos específicos que queremos eliminar (los que NO tienen usuarios)
    const testDocsToDelete = ['123456789', '987654321', '111222333', '555666777'];
    
    for (const doc of testDocsToDelete) {
      // Buscar la persona
      const person = await Person.findOne({ doc: doc });
      
      if (person) {
        // Verificar si tiene usuario asociado
        const user = await User.findOne({ personRef: person._id });
        
        if (!user) {
          // No tiene usuario, proceder a eliminar
          console.log(`🗑️  Eliminando: ${person.getNombreCompleto()} (Doc: ${doc})`);
          await Person.findByIdAndDelete(person._id);
          console.log(`   ✅ Eliminado exitosamente`);
        } else {
          console.log(`⚠️  SALTANDO: ${person.getNombreCompleto()} (Doc: ${doc}) - TIENE USUARIO`);
        }
      } else {
        console.log(`❌ No encontrado: Documento ${doc}`);
      }
      console.log('   ---');
    }
    
    // Verificar resultados
    console.log('\n=== VERIFICACIÓN POST-ELIMINACIÓN ===');
    const remainingTestPersons = await Person.find({
      $or: [
        { nombre1: { $regex: 'Super', $options: 'i' } },
        { nombre1: { $regex: 'Admin', $options: 'i' } },
        { nombre1: { $regex: 'Test', $options: 'i' } }
      ]
    });
    
    console.log(`📊 Personas de prueba restantes: ${remainingTestPersons.length}`);
    remainingTestPersons.forEach(person => {
      console.log(`   • ${person.getNombreCompleto()} (Doc: ${person.doc})`);
    });
    
    // Estadísticas finales
    const totalPersons = await Person.countDocuments();
    console.log(`\n✅ Total personas en base de datos: ${totalPersons}`);
    
    mongoose.disconnect();
    console.log('\n🎉 Limpieza completada!');
    
  } catch (error) {
    console.error('Error:', error);
    mongoose.disconnect();
  }
}

deleteTestPersonsWithoutUsers();
