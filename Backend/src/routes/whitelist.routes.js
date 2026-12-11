// Backend/src/routes/whitelist.routes.js

import express from 'express';
import { 
    getAllWhitelistedUsers,
    addWhitelistedUser,
    removeWhitelistedUser,
    toggleWhitelistUserStatus
} from '../services/whitelist.service.js';
import { protect, authorizeRoles } from '../middleware/authMiddleware.js';

const router = express.Router();

// SEGURIDAD: la whitelist otorga rol 1 (SysAdmin) en el registro, por lo que
// estas rutas deben quedar reservadas a SysAdmins. Antes solo exigían token
// (cualquier usuario autenticado podía dar de alta/baja emails → escalada
// de privilegios). El frontend no consume estas rutas.
router.get('/', protect, authorizeRoles(1), async (req, res) => {
    try {
        const users = await getAllWhitelistedUsers();
        res.status(200).json(users);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

router.post('/add', protect, authorizeRoles(1), async (req, res) => {
    try {
        const { email, notas } = req.body;
        const user = await addWhitelistedUser(email, notas);
        res.status(201).json(user);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

router.delete('/:id', protect, authorizeRoles(1), async (req, res) => {
    try {
        const { id } = req.params;
        const result = await removeWhitelistedUser(id);
        res.status(200).json(result);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

router.put('/:id/toggle', protect, authorizeRoles(1), async (req, res) => {
    try {
        const { id } = req.params;
        const { activo } = req.body;
        const user = await toggleWhitelistUserStatus(id, activo);
        res.status(200).json(user);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

export default router;
