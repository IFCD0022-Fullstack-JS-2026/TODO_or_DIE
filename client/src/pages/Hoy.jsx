import { useEffect, useState } from "react";
import { useAuth } from '../context/useAuth';
import TarjetaTarea from '../components/TarjetaTarea';
import './Inicio.css';
import './Perfil.css';

function Hoy() {
    const { token } = useAuth();
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState(null);
    const [tareas, setTareas] = useState([]);

    useEffect(() => {
        const CargarHoy = async () => {
            try {
                const res = await fetch('/api/tasks/hoy', {
                    method: "GET",
                    headers: {
                        "Content-Type": "application/json",
                        'Authorization': `Bearer ${token}`
                    }
                });

                const datos = await res.json();

                if (!res.ok) throw new Error(datos.message);
                setTareas(datos.data ?? []);
            } catch (err) {
                setError(err.message);
            } finally {
                setCargando(false);
            }
        };

        CargarHoy();
    }, [token]);

    const eliminarTarea = async (id) => {
        try {
            const res = await fetch(`/api/tasks/${id}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` }
            });

            const data = await res.json();
            if (res.ok) {
                setTareas((prev) => prev.filter((tarea) => tarea.id !== id));
                alert(data.message);
            } else {
                alert(data.message || 'Error al eliminar la tarea');
            }
        } catch (err) {
            console.error('Error al eliminar la tarea:', err);
            alert('No se pudo conectar con el servidor');
        }
    };

    const cambiarEstado = async (id, nuevoEstado) => {
        try {
            const tarea = tareas.find((t) => t.id === id);
            if (!tarea || Boolean(tarea.completada) === nuevoEstado) return;

            const res = await fetch(`/api/tasks/${id}/completada`, {
                method: 'PATCH',
                headers: { Authorization: `Bearer ${token}` }
            });

            const datos = await res.json();

            if (res.ok) {
                setTareas((prev) => prev.map((t) => (t.id === id ? datos.data : t)));
            } else {
                alert(datos.message || 'Error al actualizar la tarea');
            }
        } catch (err) {
            console.error('Error al cambiar el estado:', err);
            alert('No se pudo conectar con el servidor');
        }
    };

    if (cargando) return <p>Cargando...</p>;
    if (error) return <p className="perfil-error">{error}</p>;

    return (
        <main className="inicio">
            <h1 className="inicio-titulo">Para hoy</h1>

            {tareas.length === 0 ? (
                <p className="inicio-vacio">No tienes tareas para hoy</p>
            ) : (
                ['alta', 'media', 'baja'].map((prioridad) => {
                    const tareasFiltradas = tareas.filter(
                        (t) => (t.prioridad ?? '').toLowerCase() === prioridad
                    );
                    if (tareasFiltradas.length === 0) return null;
                    return (
                        <section key={prioridad} className="inicio-grupo">
                            <h2 className="inicio-grupo-titulo">
                                Prioridad {prioridad.charAt(0).toUpperCase() + prioridad.slice(1)}
                            </h2>
                            <div className="inicio-cards">
                                {tareasFiltradas.map((tarea) => (
                                    <TarjetaTarea
                                        key={tarea.id}
                                        tarea={tarea}
                                        onCambiarEstado={cambiarEstado}
                                        onBorrar={eliminarTarea}
                                    />
                                ))}
                            </div>
                        </section>
                    );
                })
            )}
        </main>
    );
}

export default Hoy;