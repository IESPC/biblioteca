const mongoose = require('mongoose');
require('dotenv').config();

const User = require('../models/user');

async function fixSuperAdminRole() {
    try {
        console.log('🔧 Conectando a MongoDB...');
        await mongoose.connect(process.env.MONGO_URI);
        console.log('✅ Conectado a MongoDB');

        // Buscar el usuario super.administrador
        const superAdmin = await User.findOne({ username: 'super.administrador' });
        
        if (!superAdmin) {
            console.log('❌ Usuario super.administrador no encontrado');
            process.exit(1);
        }

        console.log('📋 Usuario encontrado:', {
            id: superAdmin._id,
            username: superAdmin.username,
            role: superAdmin.role,
            roleType: typeof superAdmin.role,
            isActive: superAdmin.isActive
        });

        // Si el rol está undefined o null, asignarlo como superadmin
        if (!superAdmin.role) {
            console.log('🔧 Asignando rol "superadmin" al usuario...');
            superAdmin.role = 'superadmin';
            await superAdmin.save();
            console.log('✅ Rol actualizado exitosamente');
        } else {
            console.log('✅ El usuario ya tiene un rol asignado:', superAdmin.role);
        }

        // Verificar el usuario actualizado
        const updatedUser = await User.findById(superAdmin._id);
        console.log('📋 Usuario actualizado:', {
            id: updatedUser._id,
            username: updatedUser.username,
            role: updatedUser.role,
            roleType: typeof updatedUser.role,
            isActive: updatedUser.isActive
        });

        console.log('✅ Proceso completado');
        process.exit(0);
    } catch (error) {
        console.error('❌ Error:', error);
        process.exit(1);
    }
}

fixSuperAdminRole();
