import { useEffect, useState } from 'react';
import { useAuth } from '../context/useAuth.js';
import { Link } from 'react-router';
import { formatearFecha } from '../utils/fecha';
import TarjetaTarea from '../components/TarjetaTarea';
import './Inicio.css';

function Inicio() {
    const { token, usuario } = useAuth();
    const [tareasAPI, setTareasAPI] = useState([]);
    const [error, setError] = useState(null);

    const [textoBusqueda, setTextoBusqueda] = useState('');
    const [categoriaSeleccionada, setCategoriaSeleccionada] = useState('');
    const [filtros, setFiltros] = useState({ buscar: '', categoria: '' });

    const [categorias, setCategorias] = useState([]);
    const [vencidas, setVencidas] = useState([]);

    useEffect(() => {
        const cargarVencidas = async () => {
            try {
                const res = await fetch('/api/tasks/vencidas', {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                });
                const datos = await res.json();
                if (res.ok) {
                    setVencidas(datos.data ?? []);
                }
            } catch (err) {
                console.error('Error al cargar tareas vencidas:', err);
            }
        }
        if (token) cargarVencidas();
    }, [token]);

    useEffect(() => {
        const cargarCategorias = async () => {
            try {
                const res = await fetch('/api/tasks/categorias', {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                });
                const datos = await res.json();
                if (res.ok) {
                    setCategorias(datos.data ?? []);
                }
            } catch (err) {
                console.error('Error al cargar categorías:', err);
            }
        }
        if (token) cargarCategorias();
    }, [token]);

    useEffect(() => {
        const cargarTareas = async () => {
            try {
                const params = [];
                if (filtros.buscar.trim() !== '') {
                    params.push(`buscar=${encodeURIComponent(filtros.buscar.trim())}`);
                }
                if (filtros.categoria !== '') {
                    params.push(`categoria=${encodeURIComponent(filtros.categoria)}`);
                }

                const query = params.length > 0 ? `?${params.join('&')}` : '';
                const res = await fetch(`/api/tasks${query}`, {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                });
                const datos = await res.json();
                if (!res.ok) throw new Error(datos.message);
                setError(null);
                setTareasAPI(datos.data ?? []);
            } catch (err) {
                setError(err.message);
            }
        };
        cargarTareas();
    }, [token, filtros]);

    if (error) return <p className="inicio-error">No se han podido cargar las tareas: {error}</p>;

    const eliminarTarea = async (id) => {
        try {
            const res = await fetch(`/api/tasks/${id}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            const data = await res.json();
            if (res.ok) {
                setVencidas((prev) => prev.filter((tarea) => tarea.id !== id));
                setTareasAPI((prev) => prev.filter((tarea) => tarea.id !== id));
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
            const tarea = tareasAPI.find((t) => t.id === id);

            if (!tarea || Boolean(tarea.completada) === nuevoEstado) return;

            const res = await fetch(`/api/tasks/${id}/completada`, {
                method: 'PATCH',
                headers: { Authorization: `Bearer ${token}` }
            });

            const datos = await res.json();
            if (res.ok) {
                if (nuevoEstado) {
                    setVencidas((prev) => prev.filter((t) => t.id !== id));
                } else {
                    const resVencidas = await fetch('/api/tasks/vencidas', {
                        headers: { Authorization: `Bearer ${token}` }
                    });
                    const datosVencidas = await resVencidas.json();
                    if (resVencidas.ok) {
                        setVencidas(datosVencidas.data ?? []);
                    }
                }
                setTareasAPI((prev) =>
                    prev.map((t) => (t.id === id ? datos.data : t))
                );
            } else {
                alert(datos.message || 'Error al actualizar la tarea');
            }
        } catch (err) {
            console.error('Error al cambiar el estado:', err);
            alert('No se pudo conectar con el servidor');
        }
    };

    const handleBuscar = (e) => {
        e.preventDefault();
        setFiltros({
            buscar: textoBusqueda,
            categoria: categoriaSeleccionada
        });
    };

    const handleLimpiar = () => {
        setTextoBusqueda('');
        setCategoriaSeleccionada('');
        setFiltros({ buscar: '', categoria: '' });
    };

    return (
        <main className="inicio">
            <div className="inicio-cabecera">
                <p className="inicio-saludo">Hola, {usuario?.nombre ?? ''}</p>
                <Link to="/tareas/nueva" className="inicio-crear-btn">
                    <span className="inicio-crear-icono" aria-hidden="true">➕</span>
                    <span>Crear tarea</span>
                </Link>
            </div>

            {vencidas.length > 0 && (
                <div className='inicio-vencidas'>
                    <p>Tienes {vencidas.length} tareas vencidas</p>
                    <ul>
                        {vencidas.map((t) => (
                            <li key={t.id}>
                                {t.titulo} - {formatearFecha(t.fecha_hora)}
                            </li>
                        ))}
                    </ul>
                </div>
            )}

            <h1 className="inicio-titulo">Lista de tareas</h1>

            <form className="inicio-filtro-form" onSubmit={handleBuscar}>
                <div className="inicio-filtro-campo">
                    <label htmlFor="inicio-buscar" className="inicio-filtro-label">
                        Buscar
                    </label>
                    <input
                        id="inicio-buscar"
                        type="text"
                        className="inicio-filtro-input"
                        value={textoBusqueda}
                        onChange={(e) => setTextoBusqueda(e.target.value)}
                        placeholder="Buscar tareas..."
                    />
                </div>

                <div className="inicio-filtro-campo">
                    <label htmlFor="inicio-categoria" className="inicio-filtro-label">
                        Categoría
                    </label>
                    <select
                        id="inicio-categoria"
                        className="inicio-filtro-select"
                        value={categoriaSeleccionada}
                        onChange={(e) => setCategoriaSeleccionada(e.target.value)}
                    >
                        <option value="">Todas las categorías</option>
                        {categorias.map((cat) => (
                            <option key={cat} value={cat}>{cat}</option>
                        ))}
                    </select>
                </div>

                <button type="submit" className="inicio-filtro-btn">
                    Buscar
                </button>

                <button
                    type="button"
                    className="inicio-filtro-btn-limpiar"
                    onClick={handleLimpiar}
                >
                    Limpiar
                </button>
            </form>

            {tareasAPI.length === 0 ? (
                <p className="inicio-vacio">No hay tareas que coincidan</p>
            ) : (
                ['alta', 'media', 'baja'].map((prioridad) => {
                    const tareasFiltradas = tareasAPI.filter(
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

export default Inicio;