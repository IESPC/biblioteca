// Utilidad para debugging de autenticación

export const debugAuth = () => {
    console.log('🔍 ========== DEBUG AUTH ==========');
    
    const token = localStorage.getItem('token');
    const userStr = localStorage.getItem('user');
    const personStr = localStorage.getItem('person');
    
    console.log('🔑 Token:', token ? `${token.substring(0, 20)}...` : 'No token');
    
    if (userStr) {
        try {
            const user = JSON.parse(userStr);
            console.log('👤 Usuario en localStorage:', {
                id: user.id,
                username: user.username,
                role: user.role,
                roleType: typeof user.role,
                isActive: user.isActive
            });
        } catch (e) {
            console.error('❌ Error parsing user:', e);
        }
    } else {
        console.log('❌ No hay usuario en localStorage');
    }
    
    if (personStr) {
        try {
            const person = JSON.parse(personStr);
            console.log('👥 Persona en localStorage:', {
                doc: person.doc,
                nombre: person.nombre1 || person.nombre,
                tipo: person.tipo
            });
        } catch (e) {
            console.error('❌ Error parsing person:', e);
        }
    }
    
    console.log('🔍 ============================');
};

// Ejecutar automáticamente cuando se importa
if (typeof window !== 'undefined') {
    (window as any).debugAuth = debugAuth;
    console.log('✅ debugAuth() disponible en consola del navegador');
}
