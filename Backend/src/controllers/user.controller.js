import db from '../models/index.js';

// Obtener los usuarios de un grupo (para dropdowns)
// BUG FIX: la versión anterior usaba `req.user` (objeto completo) como group_id,
// nunca llamaba a res.json() (la petición quedaba colgada para siempre) y, de
// haber respondido, devolvía los modelos User completos con hash de contraseña.
export const getGroupUserInfo = async (req, res) => {
    try {
        const { group_id } = req.params;
        if (!group_id) {
            return res.status(400).json({ message: 'ID de grupo no proporcionado' });
        }

        const users = await db.User.findAll({
            where: { group_id },
            attributes: ['id', 'username', 'email', 'rol_id', 'group_id', 'estado']
        });

        res.status(200).json(users);
    } catch (error) {
        console.error('[getGroupUserInfo] Error:', error.message);
        res.status(500).json({ message: 'Error al obtener datos de usuarios pertenecientes al grupo' });
    }
};