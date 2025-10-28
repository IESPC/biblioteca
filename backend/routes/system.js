const express = require('express');
const router = express.Router();
const systemController = require('../controllers/systemController');
const { protect, superAdminOnly } = require('../middlewares/authMiddleware');

// Todas las rutas requieren autenticación y ser superadmin
router.use(protect);
router.use(superAdminOnly);

// Backup
router.get('/backup', systemController.createBackup);

// Logs
router.get('/logs', systemController.getLogs);
router.get('/logs/stats', systemController.getLogStats);

// Configuración
router.get('/config', systemController.getConfig);
router.put('/config', systemController.updateConfig);

module.exports = router;
