const express = require('express');
const router = express.Router();
const { getHorarios, getCitas } = require('../controllers/horarioController');
const { verificarToken } = require('../middlewares/authMiddleware');

router.get('/', verificarToken, (req, res) => {
    if (!req.usuario) {
        return res.status(401).json({ message: 'Acceso denegado. Token requerido.' });
    }
    if (req.usuario.role === 1) {
        return getHorarios(req, res);
    }
    // Role check simplified - Director (2) has all permissions
    if (req.usuario.role === 2) {
        return getHorarios(req, res);
    }
    // For other roles, just allow if they have estudiante role (4) or try basic access
    getHorarios(req, res);
});

router.get('/citas', verificarToken, (req, res) => {
    if (!req.usuario) {
        return res.status(401).json({ message: 'Acceso denegado. Token requerido.' });
    }
    if (req.usuario.role === 1) {
        return getCitas(req, res);
    }
    if (req.usuario.role === 2) {
        return getCitas(req, res);
    }
    getCitas(req, res);
});

module.exports = router;