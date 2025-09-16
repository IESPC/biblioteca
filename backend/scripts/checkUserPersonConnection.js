const mongoose = require('mongoose');
require('dotenv').config();

const User = require('../models/user');
const Person = require('../models/person');

const checkConnections = async () => {
    try {
        // Conectar a la base de datos
        await mongoose.connect(process.env.MONGO_URI);
        console.log('📦 Conectado a MongoDB');

        // Obtener todos los usuarios activos
        const users = await User.find({ isActive: true }).populate('personRef');
        console.log('\n👥 Usuarios encontrados:');
        users.forEach(user => {
            console.log(`  - Usuario: ${user.username}`);
            console.log(`    Rol: ${user.role}${user.isMasterSuperAdmin ? ' (MasterSuperAdmin)' : ''}`);
            console.log(`    PersonRef: ${user.personRef?._id || 'No encontrada'}`);
            if (user.personRef) {
                console.log(`    Persona: ${user.personRef.nombre1} ${user.personRef.apellido1}`);
            }
            console.log('');
        });

        // Obtener todas las personas activas
        const persons = await Person.find({ isActive: true });
        console.log('\n👤 Personas encontradas:');
        for (const person of persons) {
            const detailedInfo = await person.getDetailedInfo();
            console.log(`  - ${detailedInfo.nombre1} ${detailedInfo.apellido1}`);
            console.log(`    ID: ${detailedInfo._id}`);
            console.log(`    Tiene usuario: ${detailedInfo.hasUser ? 'Sí' : 'No'}`);
            if (detailedInfo.hasUser && detailedInfo.userInfo) {
                console.log(`    Usuario: ${detailedInfo.userInfo.nombreUsuario}`);
                console.log(`    Rol: ${detailedInfo.userInfo.rol}`);
            }
            console.log('');
        }

        process.exit(0);
    } catch (error) {
        console.error('❌ Error:', error.message);
        process.exit(1);
    }
};

checkConnections();
