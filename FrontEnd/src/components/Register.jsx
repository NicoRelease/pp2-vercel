import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import HeaderNoLink from './HeaderNoLink';
import '../App.css';
import CryptoJS from 'crypto-js';

const CLIENT_SECRET_KEY = import.meta.env.VITE_CLIENT_SECRET_KEY;

const encryptTransport = (text) => {
    try {
        if (!text) return '';
        const encryptedText = CryptoJS.AES.encrypt(text, CLIENT_SECRET_KEY).toString();
        return encryptedText || '';
    } catch (error) {
        console.error('❌ Error en encryptTransport:', error.message);
        return '';
    }
};

export default function Register() {
    const navigate = useNavigate();
    const API_BASE_URL = import.meta.env.VITE_API_URL;

    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [rol_id, setRolId] = useState(3);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleRegister = async (e) => {
        e.preventDefault();
        if (!username || !email || !password) {
            setError('Todos los campos son obligatorios.');
            return;
        }
        setLoading(true);
        setError('');
    
        try {
           
            
            const response = await fetch(`${API_BASE_URL}/register`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    username,
                    encryptedEmail: encryptTransport(email),
                    encryptedPassword: encryptTransport(password),
                    rol_id
                }),
            });
            
            const data = await response.json();
            
            
            if (!response.ok) {
                setError(data.error || 'Error en el registro.');
                setLoading(false);
                return;
            }

            localStorage.setItem('authToken', data.token);
            localStorage.setItem('user', JSON.stringify(data.user));
            localStorage.setItem('userId', JSON.stringify(data.user.id));
            // BUG FIX: data.user.id es numérico (INTEGER en la DB); llamar .trim()
            // lanzaba TypeError y caía en "Error de conexión" en todo registro exitoso.
            const userid = data.user.id;
            const UserId = userid != null ? Number(String(userid).replace(/"/g, '')) : null;
            if (UserId !== null && !Number.isNaN(UserId)) localStorage.setItem('UserId', UserId);

            // ✅ SEGURIDAD: Marcar entrada válida para navegación interna posterior
            // BUG FIX: ProtectedRoute lee la clave 'validSession'; con 'validEntry'
            // cualquier refresco forzaba logout + DirectAccessError.
            sessionStorage.setItem('validSession', 'true');
            alert('¡Registro exitoso!');
            
            // Redirección por Rol con estado de navegación interna
            if (data.user.rol_id === 1) {
                navigate('/admin-dashboard', { replace: true, state: { isInternalNav: true } });
            } else if (data.user.rol_id === 2) {
                navigate('/group-admin', { replace: true, state: { isInternalNav: true } });
            } else if (data.user.estado === false) {
                navigate('/waiting-room', { replace: true, state: { isInternalNav: true } });
            } else {
                navigate('/gestor-estudio', { replace: true, state: { isInternalNav: true } });
            }
        } catch (err) {
            console.error('Error en el registro:', err);
            setError('Error de conexión. Por favor, inténtelo nuevamente.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="Tarjeta-Principal">
            <HeaderNoLink />
            <div className="Form-Container">
                <form onSubmit={handleRegister}>
                    {error && <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-xl mb-4 text-sm">{error}</div>}
                    
                    <div className="Usuario">
                        <label className="block text-gray-700 font-medium mb-2">Nombre completo:</label>
                        <div className="InputCorreo"><input type="text" value={username} onChange={(e) => setUsername(e.target.value)}  /></div>
                    </div>

                    <div className="Usuario">
                        <label className="block text-gray-700 font-medium mb-2">Correo:</label>
                        <div className="InputCorreo"><input type="email" value={email} onChange={(e) => setEmail(e.target.value)}  /></div>
                    </div>

                    <div className="Clave">
                        <label className="block text-gray-700 font-medium mb-2">Contraseña:</label>
                        <div className="Password"><input type="password" value={password} onChange={(e) => setPassword(e.target.value)} /></div>
                    </div>
                    
                    <div className="Usuario mt-4 p-4 bg-blue-50 rounded-xl border border-blue-200">
                        <label className="block text-blue-800 font-bold mb-2">Selecciona tu función:</label>
                        <div className="InputCorreo">
                            <select value={rol_id} onChange={(e) => setRolId(e.target.value)} className="w-full bg-transparent outline-none">
                                <option value={3}>Usuario Regular (Participante)</option>
                                <option value={2}>Group Admin (Creador de Instancias)</option>
                                <option value={1}>System Admin (Administrador del Sistema)</option>
                            </select>
                        </div>
                    </div>

                    <button type="submit" className="RegisterButton">
                        {loading ? 'Procesando...' : ('Registrar Cuenta')}
                    </button>
                </form>
            </div>
        </div>
    );
}