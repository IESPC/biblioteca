// Script temporal para verificar datos de usuarios y personas
require('dotenv').config({ path: '../.env' });
const mongoose = require('mongoose');
const User = require('../models/user');
const Person = require('../models/person');

async function checkData() {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('✅ Conectado a MongoDB');

        // Obtener usuarios con sus datos de persona
        const users = await User.find({ isActive: true })
            .populate('personRef')
            .select('-password')
            .limit(5);

        console.log('\n📊 Verificando primeros 5 usuarios:');
        console.log('='.repeat(80));

        for (const user of users) {
            console.log(`\n👤 Usuario: ${user.username}`);
            console.log(`   ID: ${user._id}`);
            console.log(`   Rol: ${user.role}`);
            console.log(`   Tiene personRef: ${!!user.personRef}`);
            
            if (user.personRef) {
                console.log(`   📄 Person Data:`);
                console.log(`      - Doc: ${user.personRef.doc}`);
                console.log(`      - Nombre1: ${user.personRef.nombre1}`);
                console.log(`      - Apellido1: ${user.personRef.apellido1}`);
                console.log(`      - Tipo: ${user.personRef.tipoPersona}`);
                
                // Probar el método getDetailedInfo
                const detailedInfo = await user.personRef.getDetailedInfo();
                console.log(`   ✨ getDetailedInfo() devuelve:`);
                console.log(`      - nombre1: ${detailedInfo.nombre1}`);
                console.log(`      - apellido1: ${detailedInfo.apellido1}`);
                console.log(`      - doc: ${detailedInfo.doc}`);
            } else {
                console.log(`   ⚠️  NO TIENE PERSON ASOCIADA`);
            }
            console.log('-'.repeat(80));
        }

        // Verificar cuántos usuarios no tienen person
        const usersWithoutPerson = await User.countDocuments({ 
            isActive: true, 
            personRef: null 
        });

        console.log(`\n📈 Estadísticas:`);
        console.log(`   - Total usuarios activos: ${await User.countDocuments({ isActive: true })}`);
        console.log(`   - Usuarios SIN person: ${usersWithoutPerson}`);
        console.log(`   - Usuarios CON person: ${await User.countDocuments({ isActive: true, personRef: { $ne: null } })}`);

    } catch (error) {
        console.error('❌ Error:', error);
    } finally {
        await mongoose.disconnect();
        console.log('\n👋 Desconectado de MongoDB');
    }
}

checkData();
