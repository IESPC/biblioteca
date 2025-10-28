const mongoose = require('mongoose');

// Usar mongoose.models para acceder a modelos ya registrados
// Esto evita el error "Cannot overwrite model"
const User = mongoose.models.User || require('../models/User');
const Person = mongoose.models.Person || require('../models/Person');
const Log = mongoose.models.Log || require('../models/Log');
const Loan = mongoose.models.Loan || require('../models/Loan');
const Config = mongoose.models.Config || require('../models/Config');

// Crear backup de la base de datos
exports.createBackup = async (req, res) => {
    try {
        const userId = req.user.id;
        const user = await User.findById(userId);

        // Obtener todas las colecciones principales
        const [users, persons, logs, loans] = await Promise.all([
            User.find().populate('personRef').lean(),
            Person.find().lean(),
            Log.find().sort({ createdAt: -1 }).limit(10000).lean(), // Últimos 10000 logs
            Loan.find().populate('userId bookId').lean()
        ]);

        const backup = {
            metadata: {
                fecha: new Date().toISOString(),
                version: '1.0',
                generadoPor: user.username,
                totalRegistros: {
                    usuarios: users.length,
                    personas: persons.length,
                    logs: logs.length,
                    prestamos: loans.length
                }
            },
            data: {
                users,
                persons,
                logs,
                loans
            }
        };

        // Registrar en logs
        await Log.crear({
            tipo: 'INFO',
            categoria: 'BACKUP',
            accion: 'BACKUP_CREATED',
            descripcion: `Backup de base de datos creado por ${user.username}`,
            usuario: userId,
            usuarioNombre: user.username,
            ip: req.ip,
            datos: {
                totalRegistros: backup.metadata.totalRegistros
            }
        });

        res.json({
            success: true,
            backup
        });
    } catch (error) {
        console.error('Error al crear backup:', error);
        res.status(500).json({
            success: false,
            message: 'Error al crear backup de la base de datos',
            error: error.message
        });
    }
};

// Obtener logs del sistema
exports.getLogs = async (req, res) => {
    try {
        const {
            tipo,
            categoria,
            limite = 100,
            pagina = 1,
            buscar
        } = req.query;

        const query = {};
        
        if (tipo && tipo !== 'all') query.tipo = tipo;
        if (categoria && categoria !== 'all') query.categoria = categoria;
        if (buscar) {
            query.$or = [
                { accion: { $regex: buscar, $options: 'i' } },
                { descripcion: { $regex: buscar, $options: 'i' } },
                { usuarioNombre: { $regex: buscar, $options: 'i' } }
            ];
        }

        const skip = (parseInt(pagina) - 1) * parseInt(limite);

        const [logs, total] = await Promise.all([
            Log.find(query)
                .populate('usuario', 'username')
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(parseInt(limite))
                .lean(),
            Log.countDocuments(query)
        ]);

        res.json({
            success: true,
            logs,
            pagination: {
                total,
                pagina: parseInt(pagina),
                limite: parseInt(limite),
                totalPaginas: Math.ceil(total / parseInt(limite))
            }
        });
    } catch (error) {
        console.error('Error al obtener logs:', error);
        res.status(500).json({
            success: false,
            message: 'Error al obtener logs del sistema',
            error: error.message
        });
    }
};

// Obtener estadísticas de logs
exports.getLogStats = async (req, res) => {
    try {
        const [
            totalLogs,
            logsPorTipo,
            logsPorCategoria,
            logsRecientes
        ] = await Promise.all([
            Log.countDocuments(),
            Log.aggregate([
                { $group: { _id: '$tipo', count: { $sum: 1 } } },
                { $sort: { count: -1 } }
            ]),
            Log.aggregate([
                { $group: { _id: '$categoria', count: { $sum: 1 } } },
                { $sort: { count: -1 } }
            ]),
            Log.find()
                .sort({ createdAt: -1 })
                .limit(10)
                .populate('usuario', 'username')
                .lean()
        ]);

        res.json({
            success: true,
            stats: {
                total: totalLogs,
                porTipo: logsPorTipo,
                porCategoria: logsPorCategoria,
                recientes: logsRecientes
            }
        });
    } catch (error) {
        console.error('Error al obtener estadísticas de logs:', error);
        res.status(500).json({
            success: false,
            message: 'Error al obtener estadísticas',
            error: error.message
        });
    }
};

// Obtener configuración global del sistema
exports.getConfig = async (req, res) => {
    try {
        // Obtener configuraciones desde la base de datos o usar valores por defecto
        const config = {
            sistema: {
                nombre: await Config.obtenerOCrear('sistema.nombre', 'Sistema de Biblioteca', 'Nombre del sistema', 'string'),
                version: '1.0.0', // Esto no se debe editar
                mantenimiento: await Config.obtenerOCrear('sistema.mantenimiento', false, 'Modo mantenimiento', 'boolean')
            },
            prestamos: {
                diasMaximo: await Config.obtenerOCrear('prestamos.diasMaximo', 15, 'Días máximo de préstamo', 'number'),
                multaDiaria: await Config.obtenerOCrear('prestamos.multaDiaria', 1000, 'Multa diaria por día de atraso', 'number'),
                maximoPorUsuario: await Config.obtenerOCrear('prestamos.maximoPorUsuario', 3, 'Máximo de préstamos simultáneos', 'number')
            },
            usuarios: {
                cambiarPasswordPrimeraVez: await Config.obtenerOCrear('usuarios.cambiarPasswordPrimeraVez', true, 'Obligar cambio de contraseña', 'boolean'),
                intentosMaximos: await Config.obtenerOCrear('usuarios.intentosMaximos', 5, 'Intentos máximos de login', 'number'),
                duracionSesion: await Config.obtenerOCrear('usuarios.duracionSesion', 24, 'Duración de sesión en horas', 'number')
            },
            personas: {
                itemsPorPagina: await Config.obtenerOCrear('personas.itemsPorPagina', 30, 'Items por página', 'number'),
                permitirDuplicados: await Config.obtenerOCrear('personas.permitirDuplicados', false, 'Permitir documentos duplicados', 'boolean')
            },
            email: {
                notificaciones: await Config.obtenerOCrear('email.notificaciones', true, 'Enviar notificaciones por email', 'boolean'),
                recordatorios: await Config.obtenerOCrear('email.recordatorios', true, 'Enviar recordatorios de préstamos', 'boolean')
            }
        };

        res.json({
            success: true,
            config
        });
    } catch (error) {
        console.error('Error al obtener configuración:', error);
        res.status(500).json({
            success: false,
            message: 'Error al obtener configuración',
            error: error.message
        });
    }
};

// Actualizar configuración global
exports.updateConfig = async (req, res) => {
    try {
        const userId = req.user.id;
        const user = await User.findById(userId);
        const { seccion, datos } = req.body;

        // Actualizar cada configuración en la base de datos
        const promesas = [];
        for (const [campo, valor] of Object.entries(datos)) {
            const clave = `${seccion}.${campo}`;
            promesas.push(Config.actualizar(clave, valor, userId));
        }

        await Promise.all(promesas);
        
        // Registrar en logs
        await Log.crear({
            tipo: 'INFO',
            categoria: 'CONFIG',
            accion: 'CONFIG_UPDATED',
            descripcion: `Configuración actualizada: ${seccion} por ${user.username}`,
            usuario: userId,
            usuarioNombre: user.username,
            ip: req.ip,
            datos: { seccion, cambios: datos }
        });

        res.json({
            success: true,
            message: 'Configuración actualizada correctamente'
        });
    } catch (error) {
        console.error('Error al actualizar configuración:', error);
        res.status(500).json({
            success: false,
            message: 'Error al actualizar configuración',
            error: error.message
        });
    }
};
