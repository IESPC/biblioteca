const { initializePermissionSystem } = require('./utils/initializePermissions');

console.log('🔧 Iniciando sistema de permisos...');

initializePermissionSystem()
    .then(() => {
        console.log('✅ Sistema inicializado correctamente');
        process.exit(0);
    })
    .catch((err) => {
        console.error('❌ Error:', err);
        process.exit(1);
    });
