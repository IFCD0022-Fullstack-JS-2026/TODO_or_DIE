import { useEffect, useState } from "react";
import { Link } from 'react-router';
import { useAuth } from '../context/useAuth';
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
                const res = await fetch('http://192.168.100.104:3000/api/tasks/hoy', {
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
            const res = await fetch(`http://localhost:3000/api/tasks/${id}`, {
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

            const res = await fetch(`http://localhost:3000/api/tasks/${id}/completada`, {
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

    const renderTarjeta = (tarea) => (
        <article
            key={tarea.id}
            className={`inicio-card ${tarea.completada ? 'inicio-card-hecha' : ''}`}
        >
            <div>
                <h3 className="inicio-card-titulo">{tarea.titulo}</h3>
                <p className="inicio-desc">{tarea.descripcion}</p>
            </div>

            <div className="inicio-propiedad">
                <span className="inicio-fecha">{tarea.fecha_hora}</span>
                <span className={`inicio-prioridad inicio-prioridad-${tarea.prioridad}`}>
                    {tarea.prioridad}
                </span>
                <span className="inicio-cat">{tarea.categoria}</span>
            </div>

            <div className="inicio-botones">
                <select
                    className={`inicio-estado ${tarea.completada ? 'inicio-estado-hecha' : 'inicio-estado-pendiente'}`}
                    value={tarea.completada ? 'hecha' : 'pendiente'}
                    onChange={(e) => cambiarEstado(tarea.id, e.target.value === 'hecha')}
                    aria-label="Estado de la tarea"
                >
                    <option value="pendiente">Pendiente</option>
                    <option value="hecha">Hecha</option>
                </select>

                <div className="inicio-acciones">
                    <Link to={`/tareas/${tarea.id}/editar`} className="inicio-editar">
                        Editar
                    </Link>
                    <button className="inicio-borrar" onClick={() => eliminarTarea(tarea.id)}>
                        Borrar
                    </button>
                </div>
            </div>
        </article>
    );

    if (cargando) return <p>Cargando...</p>;
    if (error) return <p className="perfil-error">{error}</p>;

    return (
        <main className="inicio">
            <h1 className="inicio-titulo">Para hoy</h1>

            {tareas.length === 0 ? (
                <p className="inicio-vacio">No tienes tareas para hoy</p>
            ) : (
                <>
                    <section className="inicio-grupo">
                        <h2 className="inicio-grupo-titulo">Prioridad Alta</h2>
                        <div className="inicio-cards">
                            {tareas
                                .filter((t) => (t.prioridad ?? '').toLowerCase() === 'alta')
                                .map(renderTarjeta)}
                        </div>
                    </section>

                    <section className="inicio-grupo">
                        <h2 className="inicio-grupo-titulo">Prioridad Media</h2>
                        <div className="inicio-cards">
                            {tareas
                                .filter((t) => (t.prioridad ?? '').toLowerCase() === 'media')
                                .map(renderTarjeta)}
                        </div>
                    </section>

                    <section className="inicio-grupo">
                        <h2 className="inicio-grupo-titulo">Prioridad Baja</h2>
                        <div className="inicio-cards">
                            {tareas
                                .filter((t) => (t.prioridad ?? '').toLowerCase() === 'baja')
                                .map(renderTarjeta)}
                        </div>
                    </section>
                </>
            )}
        </main>
    );
}

export default Hoy;