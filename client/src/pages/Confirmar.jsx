import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router';
import './Auth.css';

function Confirmar() {
    const { token } = useParams();
    const [mensaje, setMensaje] = useState("Confirmando cuenta...");
    const [error, setError] = useState("");

    useEffect(() => {
        const confirmarCuenta = async () => {
            try {
                const res = await fetch('/api/users/confirmar', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({ token })
                });

                const datos = await res.json();

                if (!res.ok) {
                    setError(datos.message || "El enlace no es válido o ha caducado");
                    setMensaje("");
                    return;
                }

                setMensaje(datos.message || "Cuenta confirmada");
            } catch {
                setError("Error de conexión con el servidor");
                setMensaje("");
            }
        };

        confirmarCuenta();
    }, [token]);

    return (
        <main className="auth">
            <h1 className="auth-titulo">Confirmar cuenta</h1>

            {mensaje && <p>{mensaje}</p>}
            {error && <p className="auth-error">{error}</p>}

            <p className='login'>
                <Link to="/login">Ir a Login</Link>
            </p>
        </main>
    );
}

export default Confirmar;